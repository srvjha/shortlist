import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("../src/db/index.js", () => ({ db: {} }));
const { FREE_PDF_DOWNLOADS, planLimits } = await import("../src/modules/usage/quotas.js");

// The plan cards in the frontend are written by hand; this fails when a limit here changes and the copy doesn't.
const copy = readFileSync(new URL("../../frontend/src/lib/plans.ts", import.meta.url), "utf8");

describe("plan copy matches the limits", () => {
  it.each([
    `'${planLimits.free.resumes} resume, with every template'`,
    `'${planLimits.free.tailor} resume tailored to a job description'`,
    `'${planLimits.free.edit} AI edit'`,
    `'${planLimits.free.draft} resume written by AI from your notes'`,
    `'${FREE_PDF_DOWNLOADS} PDF downloads'`,
    `'${planLimits.pro.tailor} resumes tailored to a job description each month'`,
    `'${planLimits.pro.draft} resumes a month written by AI from your notes'`,
    `'${planLimits.lifetime.tailor} tailored resumes and ${planLimits.lifetime.draft} AI-written resumes each month'`,
  ])("%s", (line) => {
    expect(copy).toContain(line);
  });
});
