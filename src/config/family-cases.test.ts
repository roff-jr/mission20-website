import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  branches,
  caseCategories,
  caseLimits,
  caseStatuses,
  consentLabels,
  consentNeeded,
  relationships,
} from "./family-cases";

const migration = readFileSync(join(process.cwd(), "supabase/migrations/0002_family_cases.sql"), "utf8");

/** The quoted values in the `check (<column> in (...))` list for a column. */
function allowed(column: string): string[] {
  const match = migration.match(
    new RegExp(`\\n  ${column} text not null[^\\n]*check \\(${column} in\\s*\\(([^)]*)\\)`, "m"),
  );
  if (!match) throw new Error(`no check list for ${column}`);
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

describe("family case vocabulary matches the database", () => {
  it.each([
    ["status", caseStatuses.map((s) => s.slug)],
    ["category", caseCategories.map((c) => c.slug)],
    ["relationship", relationships.map((r) => r.slug)],
    ["branch", branches.map((b) => b.slug)],
    ["consent", Object.keys(consentLabels)],
  ])("%s", (column, values) => {
    expect([...values].sort()).toEqual(allowed(column).sort());
  });

  it("gates the same statuses on consent as staff_set_family_case_status", () => {
    const gate = migration.match(/if p_status in \(([^)]*)\)\s*and v_case\.consent not in/);
    expect(gate).not.toBeNull();
    const gated = [...gate![1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
    expect(
      caseStatuses
        .filter((s) => s.needsConsent)
        .map((s) => s.slug)
        .sort(),
    ).toEqual(gated);
  });

  it("asks for consent only for someone else's retirement or separation", () => {
    expect(consentNeeded("spouse", "early-retirement")).toBe(true);
    expect(consentNeeded("parent", "separation-transition")).toBe(true);
    expect(consentNeeded("self", "early-retirement")).toBe(false);
    expect(consentNeeded("spouse", "emergency-leave")).toBe(false);
    expect(consentNeeded("spouse", "documents")).toBe(false);
  });

  it("repeats the database's limits", () => {
    expect(migration).toContain(`between 1 and ${caseLimits.nameMax}`);
    expect(migration).toContain(`between ${caseLimits.summaryMin} and ${caseLimits.summaryMax}`);
    expect(migration).toContain(`interval '${caseLimits.consentDays} days'`);
    expect(migration).toMatch(new RegExp(`>= ${caseLimits.casesPerDay}\\b`));
    expect(migration).toMatch(new RegExp(`>= ${caseLimits.openCases}\\b`));
    expect(migration).toMatch(new RegExp(`>= ${caseLimits.messagesPerDay}\\b`));
  });

  it("labels every status as MISSION 20's own, in sentence case", () => {
    for (const s of caseStatuses) {
      expect(s.label[0]).toBe(s.label[0].toUpperCase());
      expect(s.label.slice(1)).toBe(s.label.slice(1).toLowerCase());
      expect(s.family).not.toMatch(/approv|guarantee|will be granted/i);
    }
  });
});
