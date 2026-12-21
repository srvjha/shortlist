import { sql } from "drizzle-orm";
import { payments, sessions, subscriptions } from "../../db/schema/index.js";

// Drizzle leaves columns unqualified in a select without joins, so inside a correlated subquery a bare
// "id" binds to the inner table. The outer row's column is always named in full.
export const outer = (table: string, column: string) => sql.raw(`"${table}"."${column}"`);

// A user's plans that are running now, as recomputePlan sees them. Paid means a captured payment; the rest are
// free passes from an admin or a promo code.
const runningPlans = sql`${subscriptions.userId} = ${outer("users", "id")} and ${subscriptions.status} in ('active', 'cancelled', 'past_due') and ${subscriptions.currentPeriodEnd} > now()`;
const paidFor = sql`exists (select 1 from ${payments} where ${payments.subscriptionId} = ${subscriptions.id} and ${payments.status} = 'captured')`;
export const planEndsOf = sql<Date | null>`(select max(${subscriptions.currentPeriodEnd}) from ${subscriptions} where ${runningPlans})`;
export const planPaidOf = sql<boolean>`exists (select 1 from ${subscriptions} where ${runningPlans} and ${paidFor})`;

export const lastActiveOf = sql<Date | null>`(select max(${sessions.updatedAt}) from ${sessions} where ${sessions.userId} = ${outer("users", "id")})`;
