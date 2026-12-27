import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stringify } from "yaml";
import { describe, expect, it } from "vitest";
import { loadCollection, loadReviewers } from "../load";
import { benefitInput } from "./fixtures";

function fixtureRoot(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "m20-content-"));
  for (const [path, text] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, text);
  }
  return root;
}

const mdx = (data: Record<string, unknown>, body = "Body.") => `---\n${stringify(data)}---\n${body}\n`;

describe("loadCollection", () => {
  it("loads valid entries and skips templates and READMEs", () => {
    const root = fixtureRoot({
      "benefits/example-topic.mdx": mdx(benefitInput()),
      "benefits/_template.mdx": "not even front matter",
      "benefits/README.md": "# notes",
    });
    const { entries, errors } = loadCollection("benefits", root);
    expect(errors).toEqual([]);
    expect(entries.map((e) => e.data.id)).toEqual(["example-topic"]);
    expect(entries[0].body.trim()).toBe("Body.");
  });

  it("requires the id to match the file name", () => {
    const root = fixtureRoot({ "benefits/other-name.mdx": mdx(benefitInput()) });
    expect(loadCollection("benefits", root).errors[0].issues[0]).toMatch(/must match the file name/);
  });

  it("reports schema problems with the field path", () => {
    const root = fixtureRoot({ "benefits/example-topic.mdx": mdx(benefitInput({ category: "pets" })) });
    expect(loadCollection("benefits", root).errors[0].issues.join(" ")).toMatch(/^category:/);
  });

  it("reports files without front matter", () => {
    const root = fixtureRoot({ "benefits/broken.mdx": "# no front matter" });
    expect(loadCollection("benefits", root).errors[0].issues[0]).toMatch(/Missing front matter/);
  });

  it("keeps dates as strings", () => {
    const root = fixtureRoot({ "benefits/example-topic.mdx": mdx(benefitInput()) });
    expect(typeof loadCollection("benefits", root).entries[0].data.history[0].date).toBe("string");
  });
});

describe("loadReviewers", () => {
  it("reads the real registry, which holds only the lawyer MISSION 20 supplied", () => {
    const { reviewers, errors } = loadReviewers();
    expect(errors).toEqual([]);
    expect(reviewers.map((r) => [r.id, r.roles, r.publicDisplay])).toEqual([["reviewer-legal-01", ["legal"], false]]);
  });

  it("rejects duplicate reviewer ids", () => {
    const r = {
      id: "a",
      name: "A B",
      roles: ["benefits"],
      credentials: "x y",
      verifiedBy: "c d",
      verifiedOn: "2026-11-01",
    };
    const root = fixtureRoot({ "reviewers.yaml": stringify({ reviewers: [r, r] }) });
    expect(loadReviewers(root).errors[0].issues[0]).toMatch(/Duplicate reviewer ids/);
  });
});
