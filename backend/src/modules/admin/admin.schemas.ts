import { z } from "zod";
import { analyticsQuery } from "../analytics/analytics.schemas.js";
import { usageResponse } from "../usage/usage.routes.js";
import { journeyStatuses } from "./journey.js";

export const adminRangeQuery = analyticsQuery;

const plan = z.enum(["free", "season_pass", "pro", "lifetime"]);
const heldPlan = z.enum(["season_pass", "pro", "lifetime"]);
const int = z.number().int();
const labelled = z.array(z.object({ label: z.string(), count: int }));

export const adminOverviewResponse = z.object({
  days: int,
  totals: z.object({
    users: int,
    guests: int,
    newUsers: int,
    previousNewUsers: int,
    activeUsers: int,
    previousActiveUsers: int,
    // On a plan backed by a captured payment, and on a free pass from an admin or a promo code.
    payingUsers: int,
    freePassUsers: int,
    suspendedUsers: int,
    resumes: int,
    resumesCreated: int,
    previousResumesCreated: int,
    aiRuns: int,
    previousAiRuns: int,
    aiFailed: int,
    aiCostUsdMicros: int,
    previousAiCostUsdMicros: int,
    revenueCents: int,
    previousRevenueCents: int,
    shareViews: int,
    previousShareViews: int,
  }),
  byDay: z.array(z.object({ day: z.string(), signups: int, resumes: int, aiRuns: int, views: int })),
  plans: labelled,
  providers: labelled,
  funnel: z.object({ signedUp: int, createdResume: int, usedAi: int, shared: int, paid: int }),
  recentSignups: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      email: z.string(),
      image: z.string().nullable(),
      plan,
      createdAt: z.date(),
      providers: z.array(z.string()),
    }),
  ),
  runningPlans: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      email: z.string(),
      plan,
      planEndsAt: z.date().nullable(),
      planPaid: z.boolean(),
    }),
  ),
});

export const adminUsersQuery = z.object({
  q: z.string().trim().max(100).optional(),
  plan: plan.optional(),
  status: z.enum(["active", "suspended", "guest"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminUserListResponse = z.object({
  users: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      email: z.string(),
      image: z.string().nullable(),
      username: z.string(),
      plan,
      isAnonymous: z.boolean(),
      suspendedAt: z.date().nullable(),
      createdAt: z.date(),
      lastActiveAt: z.date().nullable(),
      // When the running plan ends, and whether it was paid for; null and false on Free.
      planEndsAt: z.date().nullable(),
      planPaid: z.boolean(),
      providers: z.array(z.string()),
      resumes: int,
      aiRuns: int,
      journey: z.enum(journeyStatuses),
    }),
  ),
  page: int,
  pageSize: int,
  total: int,
});

export const adminUserExportQuery = adminUsersQuery.omit({ page: true });

export const adminUserExportResponse = z.array(
  z.object({
    name: z.string(),
    email: z.string(),
    plan,
    createdAt: z.date(),
    lastActiveAt: z.date().nullable(),
    resumes: int,
    jobs: int,
    tailored: int,
  }),
);

export const adminUserParams = z.object({ userId: z.uuid() });
export const adminSubscriptionParams = adminUserParams.extend({ subscriptionId: z.uuid() });

export const adminUserResponse = z.object({
  user: z.object({
    id: z.uuid(),
    name: z.string(),
    email: z.string(),
    emailVerified: z.boolean(),
    image: z.string().nullable(),
    username: z.string(),
    plan,
    isAnonymous: z.boolean(),
    suspendedAt: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
  }),
  accounts: z.array(z.object({ providerId: z.string(), createdAt: z.date() })),
  resumes: z.array(
    z.object({
      id: z.uuid(),
      title: z.string(),
      mode: z.enum(["structured", "code"]),
      templateId: z.string().nullable(),
      createdAt: z.date(),
      updatedAt: z.date(),
      archivedAt: z.date().nullable(),
      deletedAt: z.date().nullable(),
      versions: int,
    }),
  ),
  ai: z.object({
    runs: int,
    byokRuns: int,
    costUsdMicros: int,
    lastRunAt: z.date().nullable(),
    bySteps: z.array(
      z.object({ step: z.string(), runs: int, failed: int, lastError: z.string().nullable(), costUsdMicros: int }),
    ),
  }),
  usage: usageResponse,
  subscriptions: z.array(
    z.object({
      id: z.uuid(),
      plan: heldPlan,
      status: z.enum(["created", "active", "past_due", "cancelled", "expired"]),
      currentPeriodStart: z.date().nullable(),
      currentPeriodEnd: z.date().nullable(),
      providerSubscriptionId: z.string().nullable(),
      complimentary: z.boolean(),
      createdAt: z.date(),
    }),
  ),
  payments: z.array(
    z.object({
      id: z.uuid(),
      // In the currency's minor unit (cents; paise on older rows).
      amount: int,
      currency: z.string(),
      status: z.enum(["created", "captured", "failed", "refunded"]),
      method: z.string().nullable(),
      provider: z.enum(["razorpay", "polar", "dodo"]),
      providerPaymentId: z.string().nullable(),
      createdAt: z.date(),
    }),
  ),
  sessions: z.array(
    z.object({
      id: z.uuid(),
      createdAt: z.date(),
      updatedAt: z.date(),
      expiresAt: z.date(),
      userAgent: z.string().nullable(),
    }),
  ),
  shareLinks: int,
  shareViews: int,
  jobs: int,
});

export const adminUserJourneyResponse = z.object({
  status: z.enum(journeyStatuses),
  events: z.array(
    z.object({
      at: z.date(),
      until: z.date(),
      count: int,
      tone: z.enum(["good", "bad", "neutral"]),
      text: z.string(),
      note: z.string().nullable(),
    }),
  ),
  // Older steps left out of the list.
  hidden: int,
});

export const updateAdminUserBody = z.object({ suspended: z.boolean() });

export const createAdminSubscriptionBody = z.object({
  plan: z.enum(["season_pass", "pro"]),
  months: z.number().int().min(1).max(24),
});

export const adminAiResponse = z.object({
  days: int,
  totals: z.object({
    runs: int,
    failed: int,
    byok: int,
    costUsdMicros: int,
    inputTokens: int,
    cachedInputTokens: int,
    outputTokens: int,
    users: int,
  }),
  bySteps: z.array(z.object({ step: z.string(), runs: int, failed: int, costUsdMicros: int, p50Ms: int, p95Ms: int })),
  byModels: z.array(z.object({ model: z.string(), runs: int, costUsdMicros: int, tokens: int })),
  byDay: z.array(z.object({ day: z.string(), runs: int, costUsdMicros: int })),
  failures: z.array(
    z.object({
      id: z.uuid(),
      createdAt: z.date(),
      step: z.string(),
      model: z.string(),
      error: z.string().nullable(),
      userId: z.uuid(),
      email: z.string(),
    }),
  ),
  topUsers: z.array(z.object({ userId: z.uuid(), email: z.string(), name: z.string(), runs: int, costUsdMicros: int })),
  // Answers to "Did this help?" after applying a suggestion, newest first.
  feedback: z.array(
    z.object({
      id: z.uuid(),
      at: z.date(),
      step: z.string(),
      helpful: z.boolean(),
      comment: z.string().nullable(),
      contactOk: z.boolean(),
      userId: z.uuid(),
      email: z.string(),
    }),
  ),
  health: z.object({
    lastSuccessAt: z.date().nullable(),
    failedSince: z.date().nullable(),
    failedRuns: int,
    failedUsers: int,
    lastError: z.string().nullable(),
  }),
});

export const adminRevenueResponse = z.object({
  days: int,
  totals: z.object({
    // In US cents.
    revenue: int,
    previousRevenue: int,
    allTimeRevenue: int,
    payers: int,
    checkouts: int,
    checkoutsPaid: int,
  }),
  byDay: z.array(z.object({ day: z.string(), revenue: int })),
  activeSubscriptions: z.array(z.object({ plan: heldPlan, active: int })),
  statuses: labelled,
  payments: z.array(
    z.object({
      id: z.uuid(),
      createdAt: z.date(),
      // In the currency's minor unit (cents; paise on older rows).
      amount: int,
      currency: z.string(),
      status: z.enum(["created", "captured", "failed", "refunded"]),
      method: z.string().nullable(),
      provider: z.enum(["razorpay", "polar", "dodo"]),
      providerPaymentId: z.string().nullable(),
      plan: heldPlan.nullable(),
      userId: z.uuid(),
      email: z.string(),
    }),
  ),
  paymentsConfigured: z.boolean(),
});

export const adminContentQuery = adminRangeQuery.pick({ days: true });

export const adminContentResponse = z.object({
  days: int,
  resumes: z.object({ total: int, live: int, archived: int, deleted: int, structured: int, code: int, tailored: int }),
  byTemplate: labelled,
  versionKinds: labelled,
  sharing: z.object({ links: int, listed: int, protected: int, plain: int, views: int }),
  topLinks: z.array(
    z.object({
      id: z.uuid(),
      slug: z.string(),
      username: z.string(),
      resumeTitle: z.string(),
      views: int,
      totalViews: int,
    }),
  ),
  customTemplates: int,
  jobs: int,
  jobsFromUrl: int,
  uploads: z.object({ files: int, bytes: int, pdf: int, tex: int, text: int }),
});

const trafficData = z.object({
  totals: z.object({ pageviews: int, visitors: int, sessions: int, previousPageviews: int, previousVisitors: int }),
  byDay: z.array(z.object({ day: z.string(), views: int, visitors: int })),
  pages: labelled,
  referrers: labelled,
  // Visitors who arrived on a tagged link, by source and campaign, and how many of them signed up.
  campaigns: z.array(z.object({ source: z.string(), campaign: z.string(), visitors: int, signups: int })),
  countries: labelled,
  devices: labelled,
  browsers: labelled,
  events: z.array(z.object({ event: z.string(), count: int, people: int })),
  // Compile time excludes cache hits; the lookup is the R2 round trip every compile starts with.
  compiles: z.object({
    requests: int,
    cacheHitRate: z.number(),
    compileP50Ms: int,
    compileP95Ms: int,
    lookupP50Ms: int,
    // What users wait in the editor, edit to PDF on screen; 0 until browsers report it.
    seenP50Ms: int,
    seenP95Ms: int,
  }),
  recordings: z.array(
    z.object({
      id: z.string(),
      distinctId: z.string(),
      startedAt: z.date(),
      durationSeconds: int,
      clicks: int,
      startUrl: z.string().nullable(),
      url: z.string(),
    }),
  ),
});

export const adminTrafficResponse = z.object({
  configured: z.boolean(),
  dashboardUrl: z.string(),
  error: z.string().nullable(),
  data: trafficData.nullable(),
});

const apiRequest = z.object({
  at: z.date(),
  method: z.string(),
  route: z.string(),
  status: int,
  durationMs: int,
  aiMs: int.nullable(),
  compileMs: int.nullable(),
  userId: z.string().nullable(),
  email: z.string().nullable(),
});

// From PostHog: api_request events (request-metrics.ts) and $exception events (captureError).
const apiData = z.object({
  slowMs: int,
  totals: z.object({
    requests: int,
    serverErrors: int,
    clientErrors: int,
    p50Ms: int,
    p95Ms: int,
    previousRequests: int,
    previousServerErrors: int,
    previousP95Ms: int,
  }),
  byDay: z.array(z.object({ day: z.string(), requests: int, serverErrors: int, p95Ms: int })),
  routes: z.array(
    z.object({
      route: z.string(),
      requests: int,
      p50Ms: int,
      p95Ms: int,
      maxMs: int,
      serverErrors: int,
      clientErrors: int,
      avgMs: int,
      avgAiMs: int,
      avgCompileMs: int,
    }),
  ),
  recent: z.object({ all: z.array(apiRequest), errors: z.array(apiRequest), slow: z.array(apiRequest) }),
  errors: z.array(
    z.object({
      message: z.string(),
      count: int,
      users: int,
      where: z.string(),
      firstAt: z.date(),
      lastAt: z.date(),
      url: z.string(),
    }),
  ),
});

export const adminApiResponse = z.object({
  configured: z.boolean(),
  dashboardUrl: z.string(),
  error: z.string().nullable(),
  data: apiData.nullable(),
});

export const adminSystemResponse = z.object({
  api: z.object({
    nodeVersion: z.string(),
    uptimeSeconds: int,
    rssBytes: int,
    heapUsedBytes: int,
    environment: z.string(),
  }),
  database: z.object({
    version: z.string(),
    sizeBytes: int,
    latencyMs: int,
    connections: z.array(z.object({ state: z.string(), count: int })),
    tables: z.array(z.object({ name: z.string(), rows: int, sizeBytes: int })),
  }),
  compiler: z.object({ mode: z.enum(["in-process", "service"]), ok: z.boolean(), latencyMs: int.nullable() }),
  backup: z.object({ key: z.string(), sizeBytes: int, modifiedAt: z.date() }).nullable(),
  lastWebhookAt: z.date().nullable(),
  integrations: z.array(z.object({ name: z.string(), configured: z.boolean() })),
});
