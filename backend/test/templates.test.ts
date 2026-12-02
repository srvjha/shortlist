import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createTectonic } from "../src/lib/latex/tectonic.js";
import { extractTextItems } from "../src/modules/ats/parser/extract.js";
import { resumeContentSchema } from "../src/schemas/resume-content.js";
import { templates } from "../src/templates/index.js";
import { sampleResume } from "../src/templates/sample.js";
import { leadsWithEducation } from "../src/templates/shared-business.js";

const hasTectonic = (() => {
  try {
    execFileSync("tectonic", ["--version"]);
    return true;
  } catch {
    return false;
  }
})();

const compile = createTectonic({ bin: "tectonic", onlyCached: false, timeoutMs: 120_000, concurrency: 2 });
const bare = resumeContentSchema.parse({ basics: { name: "Only Name" }, sections: [] });
const nameless = resumeContentSchema.parse({ basics: { name: "", headline: "Data Analyst" }, sections: [] });

describe.skipIf(!hasTectonic)("templates compile", () => {
  for (const template of templates) {
    it(`${template.id} with full content`, async () => {
      const result = await compile(template.render(sampleResume));
      expect(result.ok, JSON.stringify(result)).toBe(true);
    });

    it(`${template.id} with a summary section`, async () => {
      const text = "Analyst with **5 years** in M&A and 20% growth, focused on #fintech.";
      const withSummary = {
        ...sampleResume,
        sections: [
          { id: "summary", title: "Summary", hidden: false, type: "summary" as const, text },
          ...sampleResume.sections,
        ],
      };
      const tex = template.render(withSummary);
      expect(tex).toContain("5 years");
      const result = await compile(tex);
      expect(result.ok, JSON.stringify(result)).toBe(true);
    });

    it(`${template.id} with no name yet`, async () => {
      const result = await compile(template.render(nameless));
      expect(result.ok, JSON.stringify(result)).toBe(true);
    });

    it(`${template.id} with only a name`, async () => {
      const result = await compile(template.render(bare));
      expect(result.ok, JSON.stringify(result)).toBe(true);
    });

    it(`${template.id} with a skills section added but not filled in`, async () => {
      const empty = resumeContentSchema.parse({
        basics: { name: "Only Name" },
        sections: [
          { id: "s", title: "Technical Skills", type: "skills", groups: [{ id: "g", name: "Languages", items: [] }] },
        ],
      });
      const result = await compile(template.render(empty));
      expect(result.ok, JSON.stringify(result)).toBe(true);
    });

    it(`${template.id} with links as icon and name, and as link only`, async () => {
      for (const links of ["icon-and-name", "link"] as const) {
        const result = await compile(template.render(sampleResume, { spacing: "normal", links }));
        expect(result.ok, JSON.stringify(result)).toBe(true);
      }
    });

    it(`${template.id} with every spacing preset and font size`, async () => {
      for (const layout of [
        { spacing: "compact", fontSize: 10 },
        { spacing: "relaxed", fontSize: 12 },
      ] as const) {
        const result = await compile(template.render(sampleResume, layout));
        expect(result.ok, JSON.stringify(result)).toBe(true);
      }
    });
  }
});

describe("templates hide content", () => {
  it("omits hidden bullets, entries and sections", () => {
    const content = structuredClone(sampleResume);
    const experience = content.sections.find((s) => s.type === "experience");
    if (experience?.type !== "experience") throw new Error("fixture changed");
    experience.entries[0]!.bullets[0]!.hidden = true;
    const skills = content.sections.find((s) => s.type === "skills")!;
    skills.hidden = true;

    for (const template of templates) {
      const texSource = template.render(content);
      expect(texSource).not.toContain("payouts API");
      expect(texSource).not.toContain("Technical Skills");
    }
  });
});

describe("project heading", () => {
  const yugati = (dated: boolean) =>
    resumeContentSchema.parse({
      basics: { name: "A" },
      sections: [
        {
          id: "p",
          type: "projects",
          title: "Projects",
          entries: [
            {
              id: "e",
              name: "Yugati",
              technologies: ["OpenAI Agents SDK", "GPT-4.1", "Next.js", "TypeScript", "Redis"],
              links: [
                { label: "Live", url: "https://yugati.in" },
                { label: "GitHub", url: "https://github.com/srvjha/yugati" },
              ],
              ...(dated && { start: "2025-01", end: "2025-04" }),
            },
          ],
        },
      ],
    });
  const jake = templates.find((t) => t.id === "jake")!;

  it("keeps a 79-character stack on the heading line when no date needs the room", () => {
    expect(jake.render(yugati(false))).toContain(String.raw`$|$ \emph{OpenAI Agents SDK`);
  });

  it("moves the same stack under the heading when a date sits on the right", () => {
    expect(jake.render(yugati(true))).not.toContain(String.raw`$|$ \emph{OpenAI Agents SDK`);
  });
});

describe("contact link styles", () => {
  const withLinks = structuredClone(sampleResume);
  withLinks.basics.links = [{ label: "GitHub", url: "https://github.com/srvjha" }];

  it("shows the icon and the link's name instead of its address, and keeps the email readable", () => {
    for (const template of templates) {
      const texSource = template.render(withLinks, { spacing: "normal", links: "icon-and-name" });
      expect(texSource).toContain("\\href{https://github.com/srvjha}");
      expect(texSource).toContain("\\faGithub");
      expect(texSource).toContain("\\underline{GitHub}");
      expect(texSource).not.toContain("\\underline{github.com/srvjha}");
      expect(texSource).toContain(withLinks.basics.email!);
    }
  });

  it("drops every contact icon in link mode", () => {
    for (const template of templates) {
      const texSource = template.render(withLinks, { spacing: "normal", links: "link" });
      for (const icon of ["\\faGithub", "\\faEnvelope", "\\faPhone"]) expect(texSource).not.toContain(icon);
      expect(texSource).toContain("github.com/srvjha");
    }
  });
});

// sha256 of each template's sample render before layouts existed. The default layout must not change a byte;
// if the sample or a template changes on purpose, update the hash.
const beforeLayouts: Record<string, string> = {
  developer: "5790e9ec0c36799cb853033b0ab5005ee427eb7d4ed25de197e8f5669b490e64",
  jake: "b52e05d0bb127bbcc1b05dd511fbd3a128a7f7a0e879c950c8d3a4bad9cd2fae",
  modern: "e70999720fc07832922dc19130b4301029cf64e2a2f538bccf2ef8dab11bcdd7",
  sb2nov: "1a6d325e1b8e0ee9c105ca90d832ca5313206abe53911e95ff8a946bc0d6d122",
  "ml-research": "db24c8aa6c1cab8e6ddcb5407174fcd8755950bc33b0afadde644f37dc5368fd",
  "data-analyst": "c5cdc0c760b3e9e9f9c06d1cd59510122fe90a10892eb16a77bfa8d0718563bf",
  "product-manager": "45e6409a5b1d2719a72a27e0d3e0e468b361974fd9ce358c997ec68d97ebab03",
  designer: "42c9c1a3afed772f9969d516ef7f31536801058ab0db09231bae249144524e1c",
  campus: "f4056d6ca2b566fb4889f6ea157f689652c44d9100dccee06d3e8694236235a3",
  banking: "4a4550945edfd4ebc749668f3008349776a893b76d6c77ad6f31296f1d6c18a6",
  finance: "2ebbf4863078bdb069b611e0d97014b9b8f9787ecbca4989de133ce7b2da2c53",
  consulting: "139ab193cba6387b20cc23ac43d74e1985a6c5f87daeb72780dd0dab8c0fa4a4",
  marketing: "03dad8cbf72d413709fd2d4970cca2e18cac3d86dfd66dcf331b4a5204253620",
  executive: "053e9bedc80f2d66d4561d69f4858a1fbffbc5f614c9d339700ff261469a41a7",
};

describe.skipIf(!hasTectonic)("long header", () => {
  // A company's details imported as a resume once ran off the page: a long name and a full street address.
  for (const id of ["campus", "sb2nov"]) {
    it(`${id} keeps a long address on the page`, async () => {
      const content = structuredClone(sampleResume);
      content.basics.name = "NARENDRA SWITCHGEAR - CONTROL";
      content.basics.location = "PLOT NO 6 SILVASSA INDL ESTATE AMLI DADRA AND NAGAR HAVELI 396230";
      const result = await compile(templates.find((t) => t.id === id)!.render(content));
      if (!result.ok) throw new Error(JSON.stringify(result.errors));
      const { items, pageWidth } = await extractTextItems(new Uint8Array(result.pdf));
      expect(Math.max(...items.map((i) => i.x + i.width))).toBeLessThan(pageWidth - 20);
      expect(items.map((i) => i.text).join(" ")).toContain("396230");
    });
  }
});

describe("default layout", () => {
  const sha = (texSource: string) => createHash("sha256").update(texSource).digest("hex");
  for (const template of templates) {
    it(`${template.id} renders exactly as before`, () => {
      expect(sha(template.render(sampleResume))).toBe(beforeLayouts[template.id]);
      expect(sha(template.render(sampleResume, { spacing: "normal" }))).toBe(beforeLayouts[template.id]);
    });
  }

  it("changes the font size and spacing when asked", () => {
    const texSource = templates[0]!.render(sampleResume, { spacing: "compact", fontSize: 12 });
    expect(texSource).toMatch(/^\\documentclass\[letterpaper,12pt\]/);
    expect(texSource).toContain("\\linespread{0.95}");
  });
});

describe("leadsWithEducation", () => {
  it("puts education first early in a career", () => {
    expect(leadsWithEducation(sampleResume.sections)).toBe(true);
    expect(leadsWithEducation([])).toBe(true);
  });

  it("puts experience first after two roles since graduating", () => {
    const sections = sampleResume.sections.map((section) => {
      if (section.type === "education")
        return { ...section, entries: section.entries.map((e) => ({ ...e, start: "2017-07", end: "2021-05" })) };
      if (section.type === "experience") {
        const [first] = section.entries;
        return {
          ...section,
          entries: [
            { ...first!, start: "2021-07" },
            { ...first!, id: `${first!.id}-2`, start: "2023-01" },
          ],
        };
      }
      return section;
    });
    expect(leadsWithEducation(sections)).toBe(false);
  });
});
