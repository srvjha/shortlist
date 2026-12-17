import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { compileTex } from "../src/lib/latex/compile.js";
import { emptyResumeContent } from "../src/schemas/resume-content.js";
import { templates } from "../src/templates/index.js";

// A new blank resume opens on an empty preview; it must still make a PDF in every template.
describe("empty resume", () => {
  const hasTectonic = spawnSync("tectonic", ["--version"]).status === 0;
  it.skipIf(!hasTectonic).each(templates.map((template) => template.id))(
    "compiles with the %s template",
    async (id) => {
      const template = templates.find((t) => t.id === id)!;
      const result = await compileTex(template.render(emptyResumeContent));
      expect(result.ok ? "ok" : result.errors).toBe("ok");
    },
    60_000,
  );
});
