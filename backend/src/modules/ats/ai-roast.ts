import { generateObject } from "ai";
import { z } from "zod";
import { env } from "../../config/env.js";
import { createModel, defaultModels } from "../../lib/ai/models.js";
import type { atsReport, roastHeat } from "./ats.schemas.js";

const voices = {
  soft: "Be a supportive editor. Give each flaw a gentle, playful nudge. No swearing or sarcasm.",
  harsh:
    "Be a brutally direct recruiter. Name what the writing fails to prove in a clipped, dry put-down. No cushioning or profanity.",
  funny: "Do clean stand-up. Use absurd visual comparisons, personification and surprise endings. Vary the setups.",
  ultra:
    "The reader opted into a savage roast. Rip into the writing with short, vicious punchlines. Use well-timed profanity like 'bullshit' or 'what the hell' where it lands. No polite filler.",
};

export async function writeRoast(report: z.infer<typeof atsReport>, heat: z.infer<typeof roastHeat>) {
  // Only server-defined checks go to OpenAI. Details and fixes can contain resume text.
  const issues = report.categories
    .flatMap((c) => c.checks)
    .filter((c) => c.status !== "pass" && c.id !== "gaps")
    .sort((a, b) => a.status.localeCompare(b.status))
    .slice(0, 6)
    .map(({ id, label }) => ({ id, label }));
  if (!env.OPENAI_API_KEY || !issues.length) return;
  try {
    const { object } = await generateObject({
      model: createModel("openai", env.OPENAI_API_KEY, defaultModels.openai.fast),
      system: `Write one English CV roast per flagged check in order, under 22 words each. ${voices[heat]}
Write exclusively in the third person about the document. Never use second-person pronouns or address the reader. Never attack the applicant, identity, background or employment history. No slurs, threats, emoji, markdown or advice. Fixes are supplied separately. Stick to each check's topic. Never invent details, quotes, numbers or hiring outcomes.`,
      prompt: JSON.stringify(issues),
      schema: z.object({ lines: z.array(z.string()) }),
      providerOptions: { openai: { store: false, strictJsonSchema: true, reasoningEffort: "none" } },
      maxRetries: 0,
      maxOutputTokens: 500,
      abortSignal: AbortSignal.timeout(6000),
    });
    if (object.lines.length !== issues.length) return;
    const jokes: Record<string, string> = {};
    issues.forEach(({ id }, i) => {
      const line = object.lines[i]?.trim();
      if (
        line &&
        line.length <= 180 &&
        !/\byou(r|rs|rself)?\b/i.test(line) &&
        !/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(line)
      )
        jokes[id] = line;
    });
    return { heat, jokes };
  } catch {
    // The client has a complete local roast when generation is unavailable.
    return;
  }
}
