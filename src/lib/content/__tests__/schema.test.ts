import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "../frontmatter";
import { BenefitTopicSchema, GlossaryTermSchema, ResourceSchema } from "../schema";
import { benefitInput, resourceInput, source } from "./fixtures";

const issues = (result: { success: boolean; error?: { issues: Array<{ message: string }> } }) =>
  result.success ? [] : result.error!.issues.map((i) => i.message);

describe("benefit topic schema", () => {
  it("accepts a valid draft", () => {
    expect(BenefitTopicSchema.safeParse(benefitInput()).success).toBe(true);
  });

  it("requires sources, a publication date and a review date once published", () => {
    const result = BenefitTopicSchema.safeParse(benefitInput({ status: "published" }));
    expect(issues(result)).toEqual(
      expect.arrayContaining([
        "Published entries need a first publication date",
        "Published entries need a next review date",
        "Published entries need at least one source",
      ]),
    );
  });

  it("requires version to match the latest history entry", () => {
    const result = BenefitTopicSchema.safeParse(benefitInput({ version: 2 }));
    expect(issues(result).join(" ")).toMatch(/must equal the latest version/);
  });

  it("rejects unknown jurisdictions and retirement systems", () => {
    expect(
      BenefitTopicSchema.safeParse(benefitInput({ applicability: { jurisdiction: "uk", retirementSystems: "all" } }))
        .success,
    ).toBe(false);
    expect(
      BenefitTopicSchema.safeParse(
        benefitInput({ applicability: { jurisdiction: "us-federal", retirementSystems: ["made-up"] } }),
      ).success,
    ).toBe(false);
  });

  it("rejects effective dates in the wrong order", () => {
    const result = BenefitTopicSchema.safeParse(
      benefitInput({
        applicability: {
          jurisdiction: "us-federal",
          retirementSystems: "all",
          effectiveFrom: "2027-01-01",
          effectiveTo: "2026-01-01",
        },
      }),
    );
    expect(result.success).toBe(false);
  });

  it("only accepts https sources with an accessed date", () => {
    expect(
      BenefitTopicSchema.safeParse(benefitInput({ sources: [{ ...source, url: "http://example.com" }] })).success,
    ).toBe(false);
    expect(BenefitTopicSchema.safeParse(benefitInput({ sources: [{ ...source, accessed: undefined }] })).success).toBe(
      false,
    );
  });

  it("rejects unknown fields, so typos don't silently disappear", () => {
    expect(BenefitTopicSchema.safeParse(benefitInput({ nextReveiw: "2027-01-01" })).success).toBe(false);
  });

  it("requires superseded entries to name a replacement", () => {
    expect(BenefitTopicSchema.safeParse(benefitInput({ status: "superseded" })).success).toBe(false);
  });
});

describe("resource schema", () => {
  it("requires the code prefix to match the category", () => {
    expect(ResourceSchema.safeParse(resourceInput()).success).toBe(true);
    const result = ResourceSchema.safeParse(resourceInput({ code: "FP-01" }));
    expect(issues(result).join(" ")).toMatch(/must start with RB-/);
  });
});

describe("content templates", () => {
  const root = join(process.cwd(), "content");
  it.each([
    ["benefits", BenefitTopicSchema],
    ["resources", ResourceSchema],
    ["glossary", GlossaryTermSchema],
  ] as const)("%s/_template.mdx is a valid draft", (dir, schema) => {
    const { data } = parseFrontmatter(readFileSync(join(root, dir, "_template.mdx"), "utf8"));
    const result = schema.safeParse(data);
    expect(issues(result)).toEqual([]);
  });
});
