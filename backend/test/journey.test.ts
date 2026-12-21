import { describe, expect, it } from "vitest";
import { failureOf } from "../src/modules/activity/activity.service.js";
import { event, foldEvents, journeyFacts, journeyStatus, type JourneySignals } from "../src/modules/admin/journey.js";

const now = new Date("2026-12-21T18:00:00Z");
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000);
const DAY = 24 * 60;
const status = (signals: Partial<JourneySignals>) =>
  journeyStatus(
    {
      paying: false,
      lastDownloadAt: null,
      lastBlockedAt: null,
      lastSaveBlockedAt: null,
      lastSavedAt: null,
      lastActiveAt: ago(1),
      ...signals,
    },
    now,
  );

describe("journeyStatus", () => {
  it("calls someone stuck 30 minutes after a problem with no download since", () => {
    expect(status({ lastBlockedAt: ago(31) })).toBe("stuck");
    expect(status({ lastBlockedAt: ago(29) })).toBe("exploring");
    expect(status({ lastBlockedAt: ago(60), lastDownloadAt: ago(90) })).toBe("stuck");
    expect(status({ lastBlockedAt: ago(60), lastDownloadAt: ago(57) })).toBe("activated");
  });

  it("puts a stuck paying user before paying, and forgets a problem after 30 days", () => {
    expect(status({ lastBlockedAt: ago(60), paying: true })).toBe("stuck");
    expect(status({ lastBlockedAt: ago(31 * DAY), paying: true })).toBe("paying");
  });

  it("ignores a blocked save once a later save worked", () => {
    expect(status({ lastSaveBlockedAt: ago(60), lastSavedAt: ago(70) })).toBe("stuck");
    expect(status({ lastSaveBlockedAt: ago(60), lastSavedAt: ago(50) })).toBe("exploring");
  });

  it("tells quiet, activated and exploring apart", () => {
    expect(status({ lastActiveAt: ago(15 * DAY), lastDownloadAt: ago(16 * DAY) })).toBe("quiet");
    expect(status({ lastActiveAt: null })).toBe("quiet");
    expect(status({ lastDownloadAt: ago(DAY) })).toBe("activated");
    expect(status({})).toBe("exploring");
  });
});

describe("foldEvents", () => {
  it("folds a sitting of saves into one step and keeps what happened in between", () => {
    const steps = foldEvents([
      event(ago(10), "Downloaded a resume PDF", "good"),
      event(ago(60), "Edited a resume"),
      event(ago(50), "Edited a resume"),
      event(ago(30), "Edited a resume"),
      event(ago(5), "Edited a resume"),
      event(ago(300), "Edited a resume"),
    ]);
    expect(steps.map((step) => [step.text, step.count])).toEqual([
      ["Edited a resume", 1],
      ["Edited a resume", 3],
      ["Downloaded a resume PDF", 1],
      ["Edited a resume", 1],
    ]);
    expect(steps[1]!.until).toEqual(ago(30));
  });

  it("never folds two reports, whose words differ", () => {
    const report = (minutes: number, words: string) => event(ago(minutes), "Sent a problem report", "bad", words);
    expect(foldEvents([report(5, "one"), report(4, "two")])).toHaveLength(2);
  });
});

describe("journeyFacts", () => {
  it("gives the AI durations and gaps, and never the user's own words", () => {
    const facts = journeyFacts(
      "stuck",
      foldEvents([
        event(ago(3 * DAY), "Signed up"),
        event(ago(90), "Edited a resume"),
        event(ago(65), "Edited a resume"),
        event(ago(60), "Sent a problem report", "bad", "my private words"),
      ]),
    );
    expect(facts).toContain("Status: stuck");
    expect(facts).toContain("Edited a resume 2 times over 25 minutes (3 days later)");
    expect(facts).toContain("Sent a problem report");
    expect(facts).not.toContain("private");
  });
});

describe("failureOf", () => {
  it("records errors and plan limits, and leaves out noise", () => {
    expect(failureOf("POST /v1/imports", 422, "PDF_UNREADABLE")?.kind).toBe("request_failed");
    expect(failureOf("GET /v1/resumes", 500, "HTTP_500")?.kind).toBe("request_failed");
    expect(failureOf("POST /v1/previews", 503, "COMPILER_BUSY")?.kind).toBe("request_failed");
    expect(failureOf("POST /v1/resumes", 402, "QUOTA_EXCEEDED")?.kind).toBe("limit_hit");
    expect(failureOf("POST /v1/previews", 422, "COMPILE_FAILED")).toBeNull();
    expect(failureOf("GET /v1/resumes/:resumeId", 404, "NOT_FOUND")).toBeNull();
    expect(failureOf("POST /v1/resumes/:resumeId/versions", 409, "VERSION_CONFLICT")).toBeNull();
    expect(failureOf("POST /v1/imports", 502, "AI_FAILED")).toBeNull();
  });
});
