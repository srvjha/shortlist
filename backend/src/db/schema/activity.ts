import { index, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth.js";
import { createdAt } from "./columns.js";

export const activityKind = pgEnum("activity_kind", [
  "downloaded",
  "save_blocked", // edits the browser refused to send, for 20 seconds or more
  "download_blocked", // a download stopped because the latest edits couldn't be saved
  "request_failed",
  "limit_hit",
]);

// What a signed-in user got done or got stopped by, for the journey on the admin user page. Codes only, never
// anything they typed.
export const activity = pgTable(
  "activity",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: activityKind().notNull(),
    // What was downloaded, or a code for what went wrong.
    detail: text().notNull(),
    // The route pattern of a failed request, e.g. "POST /v1/imports".
    route: text(),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.userId, t.createdAt)],
);
