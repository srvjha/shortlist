import { APIError } from "dodopayments/core/error";
import { randomUUID } from "node:crypto";
import { and, desc, eq, gt, inArray, isNotNull, isNull, ne, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { payments, subscriptions, users } from "../../db/schema/index.js";
import { AppError, ConflictError, ForbiddenError, NotFoundError } from "../../lib/errors.js";
import { captureError, track } from "../../lib/analytics.js";
import { sendEmail } from "../../lib/email.js";
import { logger } from "../../lib/logger.js";
import { env } from "../../config/env.js";
import { runsSince } from "../usage/quotas.js";
import { APP, CURRENCY, dodo, launchOffer, type PaidPlan, prices, startCheckout } from "./dodo.js";

type Plan = (typeof users.$inferSelect)["plan"];

// The user's plan is derived from their active subscriptions, never set directly.
export async function recomputePlan(userId: string, executor: Pick<typeof db, "select" | "update"> = db) {
  const active = await executor
    .select({ plan: subscriptions.plan })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, userId),
        inArray(subscriptions.status, ["active", "cancelled", "past_due"]),
        gt(subscriptions.currentPeriodEnd, new Date()),
      ),
    );
  const has = (plan: Plan) => active.some((s) => s.plan === plan);
  const plan: Plan = has("lifetime") ? "lifetime" : has("pro") ? "pro" : active.length > 0 ? "season_pass" : "free";
  await executor.update(users).set({ plan }).where(eq(users.id, userId));
  return plan;
}

// A plan given for free, by an admin or a promo code; it runs for `months` from now.
export async function grantPlan(
  userId: string,
  plan: "season_pass" | "pro" | "lifetime",
  months: number,
  executor: Pick<typeof db, "insert"> = db,
) {
  const start = new Date();
  const end = new Date(start);
  end.setMonth(end.getMonth() + months);
  const [subscription] = await executor
    .insert(subscriptions)
    .values({ userId, plan, status: "active", currentPeriodStart: start, currentPeriodEnd: end })
    .returning({ id: subscriptions.id });
  return subscription!;
}

// Guest accounts are deleted after 7 days, and a plan bought or redeemed on one would go with it.
export async function assertNotGuest(userId: string, executor: Pick<typeof db, "select"> = db) {
  const [user] = await executor.select({ isAnonymous: users.isAnonymous }).from(users).where(eq(users.id, userId));
  if (user?.isAnonymous)
    throw new ForbiddenError("Create an account first, so your plan isn't deleted with this guest account");
}

export function pricing() {
  const offer = launchOffer();
  return {
    currency: CURRENCY,
    ...prices,
    offer: offer && {
      percent: offer.percent,
      months: offer.months,
      endsAt: offer.endsAt,
      pro: offer.pro,
      lifetime: offer.lifetime,
    },
  };
}

export async function createCheckout(userId: string, plan: PaidPlan) {
  await assertNotGuest(userId);
  const current = await db
    .select({ plan: subscriptions.plan })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, userId),
        inArray(subscriptions.status, ["active", "cancelled", "past_due"]),
        gt(subscriptions.currentPeriodEnd, new Date()),
      ),
    );
  if (current.some((s) => s.plan === "lifetime")) throw new ConflictError("You already have the Pro plan");
  if (plan === "pro" && current.some((s) => s.plan === "pro")) {
    throw new ConflictError("You already have an active Basic plan");
  }
  const offer = launchOffer();
  track(userId, "checkout_started", { plan, provider: "dodo", offer: Boolean(offer) });

  const [user] = await db.select({ email: users.email, name: users.name }).from(users).where(eq(users.id, userId));
  const checkoutId = randomUUID();
  const start = (discountCode?: string) =>
    startCheckout({ checkoutId, userId, email: user!.email, name: user!.name, plan, discountCode });
  let discounted = Boolean(offer);
  // An expired or used-up offer code at Dodo must not stop every checkout; the buyer then sees the list price there.
  const session = await start(offer?.code).catch((err: unknown) => {
    if (!offer || !(err instanceof APIError) || ![400, 404, 422].includes(err.status ?? 0)) throw err;
    const code = err.error && typeof err.error === "object" && "code" in err.error ? err.error.code : null;
    if (
      typeof code !== "string" ||
      !/^(?:invalid_discount_code|discount_(?:code_)?(?:invalid|expired|not_found|usage_limit_exceeded))$/i.test(code)
    )
      throw err;
    logger.error({ err, plan }, "Checkout with the launch offer code failed; retried without it");
    captureError(err, { user_id: userId, plan, offer_code: offer.code });
    discounted = false;
    return start();
  });
  // The paid webhook replaces this with what Dodo actually charged.
  const amount = offer && discounted ? offer[plan] : prices[plan];
  // Written after the session exists, but before the buyer can reach its page and pay.
  await db.transaction(async (tx) => {
    await tx.insert(subscriptions).values({ id: checkoutId, userId, plan, status: "created", provider: "dodo" });
    await tx.insert(payments).values({
      userId,
      subscriptionId: checkoutId,
      provider: "dodo",
      providerCheckoutId: session.sessionId,
      amount,
      currency: CURRENCY,
    });
  });
  return { checkoutId, url: session.url, plan, amount, currency: CURRENCY };
}

export async function getSubscription(userId: string) {
  const [user] = await db.select({ plan: users.plan }).from(users).where(eq(users.id, userId));
  const [subscription] = await db
    .select({
      id: subscriptions.id,
      plan: subscriptions.plan,
      status: subscriptions.status,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      cancelledAt: subscriptions.cancelledAt,
      // Only a plan billed by a provider subscription renews; passes and given plans run out, and Pro never ends.
      renews: sql<boolean>`${subscriptions.providerSubscriptionId} is not null`,
    })
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), inArray(subscriptions.status, ["active", "cancelled", "past_due"])))
    .orderBy(desc(subscriptions.currentPeriodEnd))
    .limit(1);
  return { plan: user!.plan, subscription: subscription ?? null };
}

// Cancels Basic at the end of the current billing period. A Season Pass runs out, and Pro has nothing to cancel.
export async function cancelSubscription(userId: string) {
  const [subscription] = await db
    .select()
    .from(subscriptions)
    // An admin-granted or one-time Basic row has no provider subscription, so skip it to find the one that bills.
    .where(
      and(
        eq(subscriptions.userId, userId),
        eq(subscriptions.plan, "pro"),
        inArray(subscriptions.status, ["active", "past_due"]),
        eq(subscriptions.provider, "dodo"),
        isNotNull(subscriptions.providerSubscriptionId),
      ),
    )
    .limit(1);
  if (!subscription?.providerSubscriptionId) throw new NotFoundError("Active Basic subscription");
  await dodo().subscriptions.update(subscription.providerSubscriptionId, { cancel_at_next_billing_date: true });
  await db
    .update(subscriptions)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(eq(subscriptions.id, subscription.id));
  return getSubscription(userId);
}

export const REFUND_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
// A refund is for trying the plan and not liking it, not for using it fully and getting the money back.
export const REFUND_USE_LIMIT = 3;

// A refund done by hand or still waiting on Dodo (refundedAt set, status still captured) counts as the one refund too.
async function whyNotRefundable(userId: string, since: Date, paymentId: string) {
  const [earlier] = await db
    .select({ id: payments.id })
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        ne(payments.id, paymentId),
        or(eq(payments.status, "refunded"), isNotNull(payments.refundedAt)),
      ),
    )
    .limit(1);
  if (earlier) return "Each account can get one refund, and yours has already had one.";
  const [tailored, written] = await Promise.all([
    runsSince(userId, "tailor", since),
    runsSince(userId, "draft", since),
  ]);
  return tailored > REFUND_USE_LIMIT || written > REFUND_USE_LIMIT
    ? `Refunds are for trying the plan: you've made ${tailored} tailored and ${written} AI-written resumes since paying, and the limit is ${REFUND_USE_LIMIT} of each.`
    : null;
}

const refundable = (userId: string, now: Date) =>
  and(
    eq(payments.userId, userId),
    eq(payments.provider, "dodo"),
    eq(payments.status, "captured"),
    isNull(payments.refundedAt),
    isNotNull(payments.providerPaymentId),
    gt(payments.capturedAt, new Date(now.getTime() - REFUND_WINDOW_MS)),
  );

const STATUS_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

async function refundStatus(userId: string, now: Date) {
  const [row] = await db
    .select({ amount: payments.amount, requestedAt: payments.refundedAt, status: payments.status })
    .from(payments)
    .where(and(eq(payments.userId, userId), gt(payments.refundedAt, new Date(now.getTime() - STATUS_DAYS_MS))))
    .orderBy(desc(payments.refundedAt))
    .limit(1);
  if (!row?.requestedAt) return null;
  return {
    amount: row.amount,
    currency: CURRENCY,
    requestedAt: row.requestedAt,
    state: row.status === "refunded" ? ("refunded" as const) : ("pending" as const),
  };
}

export async function getRefundQuote(userId: string, now = new Date()) {
  const status = await refundStatus(userId, now);
  const [row] = await db
    .select({ id: payments.id, amount: payments.amount, capturedAt: payments.capturedAt, plan: subscriptions.plan })
    .from(payments)
    .leftJoin(subscriptions, eq(subscriptions.id, payments.subscriptionId))
    .where(refundable(userId, now))
    .orderBy(desc(payments.capturedAt))
    .limit(1);
  if (!row) return { quote: null, reason: null, status };
  const reason = await whyNotRefundable(userId, row.capturedAt!, row.id);
  if (reason) return { quote: null, reason, status };
  return {
    quote: {
      paymentId: row.id,
      plan: row.plan,
      currency: CURRENCY,
      refund: row.amount,
      refundableUntil: new Date(row.capturedAt!.getTime() + REFUND_WINDOW_MS),
    },
    reason: null,
    status,
  };
}

// Leaves updated_at alone: the admin revenue view dates a captured payment by it.
const keepUpdatedAt = sql`${payments.updatedAt}`;

// Dodo pays refunds from the Dodo balance, and a new payment only joins it after a hold of a few days.
const lowBalance = (error: unknown) =>
  error instanceof Error && "status" in error && error.status === 409 && /insufficient funds/i.test(error.message);

// The claim stays, so the request is on record and can't be made twice. The plan keeps running, already cancelled at
// Dodo, until an admin refunds the payment in the Dodo dashboard; the refund webhook then ends it.
async function refundByHand(
  userId: string,
  row: typeof payments.$inferSelect,
  subscriptionId?: string | null,
): Promise<never> {
  const details = {
    paymentId: row.id,
    providerPaymentId: row.providerPaymentId,
    subscriptionId: subscriptionId ?? null,
  };
  logger.error(details, "Refund needs doing by hand: Dodo balance too low");
  captureError(new Error("Refund needs doing by hand"), { ...details, user_id: userId });
  sendEmail({
    to: env.ADMIN_EMAILS,
    subject: "Refund to do by hand: Dodo balance too low",
    text: [
      "Dodo refused a self-serve refund because the balance was too low. The subscription is already cancelled.",
      "Refund this payment in the Dodo dashboard (Transactions > Payments) within 4 to 5 working days.",
      "",
      `Dodo payment: ${row.providerPaymentId}`,
      `Amount before tax: $${(row.amount / 100).toFixed(2)}`,
      `User: ${env.FRONTEND_URL}/admin/users/${userId}`,
    ].join("\n"),
  }).catch((err: unknown) => logger.error({ err, ...details }, "Could not email the refund alert"));
  track(userId, "refund_delayed", { amount_usd: row.amount / 100 });
  throw new AppError(
    503,
    "REFUND_DELAYED",
    "We couldn't send your refund automatically, but your request is saved. We'll refund you within 4 to 5 working days, and your bank may take a few more days to show it.",
  );
}

export async function requestRefund(userId: string, paymentId: string, now = new Date()) {
  // Claimed before the provider is called, so a double click or a second tab gets a conflict, not a second refund.
  const [row] = await db
    .update(payments)
    .set({ refundedAt: now, updatedAt: keepUpdatedAt })
    .where(and(eq(payments.id, paymentId), refundable(userId, now)))
    .returning();
  if (!row) throw new ConflictError("Refunds are available once per payment, within 7 days of paying");
  const reason = await whyNotRefundable(userId, row.capturedAt!, row.id);
  const release = () =>
    db.update(payments).set({ refundedAt: null, updatedAt: keepUpdatedAt }).where(eq(payments.id, row.id));

  if (reason) {
    await release();
    throw new ConflictError(reason);
  }

  const [subscription] = row.subscriptionId
    ? await db.select().from(subscriptions).where(eq(subscriptions.id, row.subscriptionId))
    : [];
  const note = `Self-serve refund ${row.id}`;
  const remoteId = row.providerPaymentId!;
  let sent = false;
  let refundId: string;
  try {
    const payment = await dodo().payments.retrieve(remoteId);
    const alreadyRefunded = payment.refunds.some((refund) => refund.status !== "failed");
    if (payment.status !== "succeeded" || alreadyRefunded) {
      throw new ConflictError("This payment has already been refunded");
    }
    // A recurring Basic is cancelled first: refunding and then failing to cancel would leave it charging every month.
    if (subscription?.providerSubscriptionId && !subscription.cancelledAt) {
      await dodo().subscriptions.update(subscription.providerSubscriptionId, { status: "cancelled" });
      subscription.cancelledAt = now;
      await db.update(subscriptions).set({ cancelledAt: now }).where(eq(subscriptions.id, subscription.id));
    }
    sent = true;
    // No items: Dodo refunds everything charged, tax included, in whatever currency the buyer paid.
    const refund = await dodo().refunds.create({ payment_id: remoteId, reason: note, metadata: { app: APP } });
    refundId = refund.refund_id;
  } catch (error) {
    // A refund call that timed out may still have gone through, so Dodo is asked for this refund (by its reason)
    // before the claim is released; otherwise the plan would keep running on money already returned.
    const ours = sent
      ? await dodo()
          .payments.retrieve(remoteId)
          .then((payment) => payment.refunds.find((refund) => refund.reason === note && refund.status !== "failed"))
          .catch(() => undefined)
      : undefined;
    if (!ours && lowBalance(error)) return refundByHand(userId, row, subscription?.providerSubscriptionId);
    if (!ours) {
      await release();
      // Basic is already cancelled at Dodo by now, so the user must know it won't renew even though no money moved.
      if (sent && subscription?.providerSubscriptionId)
        throw new AppError(
          502,
          "REFUND_FAILED",
          "Your plan is cancelled and won't renew, but the refund couldn't be sent. Try again in a moment.",
        );
      throw error;
    }
    refundId = ours.refund_id;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({ status: "refunded", refundedAmount: row.amount, providerRefundId: refundId })
      .where(eq(payments.id, row.id));
    if (subscription) {
      await tx
        .update(subscriptions)
        .set({ status: "expired", currentPeriodEnd: now, cancelledAt: subscription.cancelledAt ?? now })
        .where(eq(subscriptions.id, subscription.id));
    }
    await recomputePlan(userId, tx);
  });
  track(userId, "refund_requested", { amount_usd: row.amount / 100 });
  return { paymentId: row.id, refund: row.amount, currency: CURRENCY, providerRefundId: refundId };
}
