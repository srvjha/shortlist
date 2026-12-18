import { expect, it, vi } from "vitest";
import { writeRoast } from "../src/modules/ats/ai-roast.js";

const generateObject = vi.hoisted(() => vi.fn());
vi.mock("ai", () => ({ generateObject }));
vi.mock("../src/config/env.js", () => ({ env: { OPENAI_API_KEY: "test" } }));
vi.mock("../src/lib/ai/models.js", () => ({ createModel: () => ({}) }));

it("reviews masked CV text without requiring failed checks and rejects invented quotes", async () => {
  const burn = {
    section: "Experience",
    quote: "Migrated 312 services",
    joke: "Pura sheher shift kar diya?",
    fix: "Time bhi likho.",
  };
  generateObject.mockResolvedValueOnce({
    object: { label: "Test", verdict: "Strong \u2014 too strong", burns: [burn, { ...burn, quote: "Invented" }] },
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
  expect(roast.verdict).toBe("Strong, too strong");
  expect(roast.burns).toEqual([burn]);
  generateObject.mockRejectedValueOnce(new Error("offline"));
  await expect(writeRoast("Migrated 312 services", "soft")).rejects.toMatchObject({ code: "ROAST_UNAVAILABLE" });
});
