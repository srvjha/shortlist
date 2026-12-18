import { expect, it, vi } from "vitest";
import { writeRoast } from "../src/modules/ats/ai-roast.js";

const generateObject = vi.hoisted(() => vi.fn());
vi.mock("ai", () => ({ generateObject }));
vi.mock("../src/config/env.js", () => ({ env: { OPENAI_API_KEY: "test" } }));
vi.mock("../src/lib/ai/models.js", () => ({ createModel: () => ({}) }));

it("reviews masked CV text without requiring failed checks and returns a single paragraph", async () => {
  generateObject.mockResolvedValueOnce({
    object: {
      label: "Migration ka Raja",
      verdict: "Strong hai \u2014 too strong",
      paragraph: "312 services?\n\nPura sheher shift kar diya?",
    },
  });
  const roast = await writeRoast("test@example.org\nExperience\nMigrated 312\nservices", "funny", "Hinglish", [
    "experience",
  ]);
  expect(generateObject).toHaveBeenCalledWith(
    expect.objectContaining({
      prompt: "[email 1]\nExperience\nMigrated 312\nservices",
      system: expect.stringContaining("Roman Hindi"),
    }),
  );
  expect(generateObject.mock.calls[0][0].system).toContain("checklist: experience");
  expect(roast.verdict).toBe("Strong hai, too strong");
  expect(roast.paragraph).toBe("312 services? Pura sheher shift kar diya?");
  generateObject.mockRejectedValueOnce(new Error("offline"));
  await expect(writeRoast("Migrated 312 services", "soft")).rejects.toMatchObject({ code: "ROAST_UNAVAILABLE" });
});

it("retries an English Ultra Roast when Hinglish is selected and never returns the wrong language", async () => {
  const good = { label: "Skills ka Circus", verdict: "Ye CV hai?", paragraph: "Projects mein kya hua?" };
  const wrong = { object: { ...good, paragraph: "This CV reads like a shopping list." } };
  generateObject.mockResolvedValueOnce(wrong).mockResolvedValueOnce({ object: good });
  await expect(writeRoast("Skills and projects", "ultra", "Hinglish")).resolves.toEqual(good);
  generateObject.mockResolvedValueOnce(wrong).mockResolvedValueOnce(wrong);
  await expect(writeRoast("Skills and projects", "ultra", "Hinglish")).rejects.toMatchObject({
    code: "ROAST_UNAVAILABLE",
  });
  generateObject.mockResolvedValueOnce(wrong);
  await expect(writeRoast("Skills and projects", "ultra", "English")).resolves.toEqual(wrong.object);
});

it("allows project metrics in the detail paragraph only", async () => {
  const overall = {
    label: "Spreadsheet Theatre",
    verdict: "The whole CV reads like a spreadsheet.",
    paragraph: "Queue Lens claims 18 teams.",
  };
  generateObject.mockResolvedValueOnce({ object: overall });
  await writeRoast(overall.paragraph, "ultra", "English");
  const { schema } = generateObject.mock.lastCall![0];
  expect(schema.safeParse(overall).success).toBe(true);
  expect(schema.safeParse({ ...overall, verdict: overall.paragraph }).success).toBe(false);
  expect(schema.safeParse({ ...overall, label: "18 Teams" }).success).toBe(false);
});
