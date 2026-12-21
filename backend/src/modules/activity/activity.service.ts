import type { NextFunction, Request, Response } from "express";
import { db } from "../../db/index.js";
import { activity } from "../../db/schema/index.js";
import { logger } from "../../lib/logger.js";
import { routePattern } from "../../middleware/request-metrics.js";

type Entry = Omit<typeof activity.$inferInsert, "id" | "createdAt">;

// Never holds up or fails the request it describes.
export async function recordActivity(entry: Entry) {
  try {
    await db.insert(activity).values(entry);
  } catch (err) {
    logger.error({ err, kind: entry.kind }, "Could not record activity");
  }
}

// A failed response worth showing in a user's journey, or null. Failed AI calls are already in ai_runs, and a live
// preview fails on every half-typed LaTeX line.
export function failureOf(
  route: string,
  status: number,
  code: string,
): Pick<Entry, "kind" | "detail" | "route"> | null {
  if (status === 402) return { kind: "limit_hit", detail: code, route };
  if (code === "AI_FAILED" || code === "AI_KEY_FAILED" || route.includes("/v1/admin/")) return null;
  const rejected = [400, 413, 415, 422].includes(status) && !route.endsWith(" /v1/previews");
  return status >= 500 || rejected ? { kind: "request_failed", detail: code, route } : null;
}

export function recordFailures(req: Request, res: Response, next: NextFunction) {
  res.on("finish", () => {
    if (!req.user || res.statusCode < 400) return;
    const failure = failureOf(
      `${req.method} ${routePattern(req)}`,
      res.statusCode,
      (res.locals.errorCode as string | undefined) ?? `HTTP_${res.statusCode}`,
    );
    if (failure) void recordActivity({ userId: req.user.id, ...failure });
  });
  next();
}
