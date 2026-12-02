import { describe, expect, it, vi } from "vitest";

vi.mock("../src/db/index.js", () => ({ db: {} }));
vi.mock("../src/lib/analytics.js", () => ({ track: vi.fn() }));
vi.mock("../src/modules/usage/quotas.js", () => ({ assertAiQuota: vi.fn(), assertResumeQuota: vi.fn() }));
const generateStructured = vi.hoisted(() => vi.fn());
vi.mock("../src/lib/ai/generate.js", () => ({ generateStructured }));

const { createImport } = await import("../src/modules/imports/imports.service.js");

const extraction = (documentType: string) => ({
  data: {
    documentType,
    basics: { name: "Neha Kulkarni", headline: null, email: null, phone: null, location: null, links: [] },
    sections: [
      {
        type: "summary",
        title: "Summary",
        text: "I am writing to apply for the marketing intern role.",
        entries: [],
        groups: [],
        links: [],
      },
    ],
  },
  runId: "00000000-0000-4000-8000-000000000000",
});

const letter = "Dear Hiring Manager,\nI am writing to apply for the marketing intern role at your company.";

describe("import document type", () => {
  it("flags a cover letter and returns its text, so the client can warn and offer to write a resume", async () => {
    generateStructured.mockResolvedValueOnce(extraction("cover_letter"));
    const result = await createImport("user_1", { text: letter });
    expect(result.documentType).toBe("cover_letter");
    expect(result.sourceText).toBe(letter);
    expect(result.content.basics.name).toBe("Neha Kulkarni");
  });

  it("returns a resume as before, without its text", async () => {
    generateStructured.mockResolvedValueOnce(extraction("resume"));
    const result = await createImport("user_1", { text: letter });
    expect(result.documentType).toBe("resume");
    expect(result).not.toHaveProperty("sourceText");
  });
});
