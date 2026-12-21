import { createHash } from "node:crypto";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import {
  activity,
  aiRuns,
  jobs,
  letters,
  payments,
  reports,
  resumes,
  resumeVersions,
  shareLinks,
  users,
} from "../../db/schema/index.js";
import { generateStructured } from "../../lib/ai/generate.js";
import { NotFoundError } from "../../lib/errors.js";
import { event, foldEvents, journeyFacts, journeyStatus, type JourneyEvent } from "./journey.js";
import { lastActiveOf, outer, planPaidOf } from "./user-columns.js";

const user = outer("users", "id");
const date = (query: ReturnType<typeof sql>) =>
  sql<Date | null>`(${query})`.mapWith((value: string) => new Date(value));

// What journeyStatus needs, as columns of a select from users.
export const journeySignals = {
  paying: planPaidOf,
  lastActiveAt: sql<Date | null>`${lastActiveOf}`.mapWith((value: string) => new Date(value)),
  lastDownloadAt: date(
    sql`select max(${activity.createdAt}) from ${activity} where ${activity.userId} = ${user} and ${activity.kind} = 'downloaded'`,
  ),
  lastBlockedAt: date(sql`select greatest(
    (select max(${activity.createdAt}) from ${activity} where ${activity.userId} = ${user} and ${activity.kind} in ('download_blocked', 'request_failed')),
    (select max(${aiRuns.createdAt}) from ${aiRuns} where ${aiRuns.userId} = ${user} and ${aiRuns.status} = 'failed' and ${aiRuns.step} <> 'ats_match'),
    (select max(${reports.createdAt}) from ${reports} where ${reports.userId} = ${user}))`),
  lastSaveBlockedAt: date(
    sql`select max(${activity.createdAt}) from ${activity} where ${activity.userId} = ${user} and ${activity.kind} = 'save_blocked'`,
  ),
  lastSavedAt: date(
    sql`select max(${resumeVersions.createdAt}) from ${resumeVersions} join ${resumes} on ${resumes.id} = ${resumeVersions.resumeId} where ${resumes.userId} = ${user}`,
  ),
};

// Steps the user asked for. The rest run behind them: a tailoring also plans and verifies.
const aiSteps: Partial<Record<(typeof aiRuns.$inferSelect)["step"], string>> = {
  import: "Imported a resume",
  rewrite: "Tailored a resume to a job",
  inline_edit: "Edited a line with AI",
  chat_edit: "Edited with AI chat",
  fix_compile: "Fixed LaTeX with AI",
  draft: "Had AI write a resume",
  ats_review: "Ran an AI resume review",
  project_link: "Added a project from a link",
  cover_letter: "Wrote a cover letter with AI",
};

const activityText = (row: typeof activity.$inferSelect): JourneyEvent => {
  switch (row.kind) {
    case "downloaded":
      return event(row.createdAt, `Downloaded ${row.detail}`, "good");
    case "save_blocked":
      return event(row.createdAt, `Couldn't save their edits (${row.detail})`, "bad");
    case "download_blocked":
      return event(row.createdAt, `Download blocked because their edits couldn't be saved (${row.detail})`, "bad");
    case "limit_hit":
      return event(row.createdAt, `Hit a plan limit (${row.route})`);
    case "request_failed":
      return event(row.createdAt, `Got an error (${row.detail}, ${row.route})`, "bad");
  }
};

// ponytail: the newest rows of each kind, which covers every user so far. Page by date if someone outgrows it.
const ROWS = 300;
const SAVES = 3000;
const SHOWN = 100;

export async function getJourney(userId: string) {
  const [account] = await db
    .select({ createdAt: users.createdAt, ...journeySignals })
    .from(users)
    .where(eq(users.id, userId));
  if (!account) throw new NotFoundError("User");

  const [created, saves, runs, added, written, shared, paid, reported, recorded] = await Promise.all([
    db.select({ at: resumes.createdAt }).from(resumes).where(eq(resumes.userId, userId)),
    db
      .select({ at: resumeVersions.createdAt })
      .from(resumeVersions)
      .innerJoin(resumes, eq(resumes.id, resumeVersions.resumeId))
      .where(and(eq(resumes.userId, userId), eq(resumeVersions.kind, "manual")))
      .orderBy(desc(resumeVersions.createdAt))
      .limit(SAVES),
    db
      .select({ at: aiRuns.createdAt, step: aiRuns.step, status: aiRuns.status })
      .from(aiRuns)
      .where(and(eq(aiRuns.userId, userId), ne(aiRuns.status, "pending")))
      .orderBy(desc(aiRuns.createdAt))
      .limit(ROWS),
    db.select({ at: jobs.createdAt }).from(jobs).where(eq(jobs.userId, userId)),
    db.select({ at: letters.createdAt, kind: letters.kind }).from(letters).where(eq(letters.userId, userId)),
    db.select({ at: shareLinks.createdAt }).from(shareLinks).where(eq(shareLinks.userId, userId)),
    db
      .select({ at: payments.createdAt, status: payments.status })
      .from(payments)
      .where(and(eq(payments.userId, userId), ne(payments.status, "created"))),
    db
      .select({ at: reports.createdAt, description: reports.description, error: reports.errorMessage })
      .from(reports)
      .where(eq(reports.userId, userId)),
    db.select().from(activity).where(eq(activity.userId, userId)).orderBy(desc(activity.createdAt)).limit(ROWS),
  ]);

  const events = foldEvents([
    event(account.createdAt, "Signed up"),
    ...created.map((row) => event(row.at, "Created a resume")),
    ...saves.map((row) => event(row.at, "Edited a resume")),
    ...runs.flatMap((row) => {
      const text = aiSteps[row.step];
      if (!text) return [];
      return row.status === "failed" ? event(row.at, `AI failed (${row.step})`, "bad") : event(row.at, text);
    }),
    ...added.map((row) => event(row.at, "Added a job")),
    ...written.map((row) => event(row.at, `Saved a ${row.kind} letter`)),
    ...shared.map((row) => event(row.at, "Created a share link")),
    ...paid.map((row) => event(row.at, `Payment ${row.status}`, row.status === "captured" ? "good" : "bad")),
    ...reported.map((row) =>
      event(
        row.at,
        "Sent a problem report",
        "bad",
        [row.description, row.error].filter(Boolean).join("\n\nError shown: "),
      ),
    ),
    ...recorded.map(activityText),
  ]);
  return { status: journeyStatus(account), events: events.slice(-SHOWN), hidden: Math.max(0, events.length - SHOWN) };
}

export const journeySummary = z.object({
  headline: z.string().describe("At most 6 words, e.g. 'Got stuck, then recovered'"),
  summary: z.string().describe("2 or 3 short sentences on what they did and where it went well or wrong"),
  nextStep: z
    .string()
    .nullable()
    .describe(
      "One thing the founder can do: write to the user about something specific, or look into an error. Null if nothing is needed",
    ),
});

const system = `You tell the founder of a resume builder what one user did, from a list of recorded steps.
- Use only the steps given. Never guess why the user did something, how they felt, or what is in their resume.
- Use numbers, durations and gaps exactly as written. Never work out new ones.
- Lead with what matters most: whether they got their resume out (a download or a share link), and what stopped them if not.
- Turn codes and routes into plain words, e.g. skill_too_long is "one skill was too long".
- Status is worked out by fixed rules. Agree with it.
- The founder can't edit the user's resume, so the next step is never to fix it for them.
- Plain, short English. Say "they". No em dashes, no praise, no filler.`;

// ponytail: one process's memory, so a restart writes a summary again for a fraction of a cent. Move it to a table
// if the API is ever scaled out.
const summaries = new Map<string, { facts: string; data: z.infer<typeof journeySummary> }>();
const SUMMARIES = 500;

export async function getJourneySummary(userId: string) {
  const { status, events } = await getJourney(userId);
  const prompt = journeyFacts(status, events.slice(-60));
  const facts = createHash("sha256").update(prompt).digest("hex");
  const known = summaries.get(userId);
  if (known?.facts === facts) return known.data;

  const { data } = await generateStructured({
    // Nobody's run: on the user it would use their AI key and show in their AI history.
    userId: null,
    step: "journey_summary",
    tier: "fast",
    schema: journeySummary,
    system,
    prompt,
    timeoutMs: 30_000,
  });
  if (summaries.size >= SUMMARIES) summaries.delete(summaries.keys().next().value!);
  summaries.set(userId, { facts, data });
  return data;
}
