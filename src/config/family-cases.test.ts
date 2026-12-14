import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  branches,
  caseCategories,
  caseLimits,
  caseStatuses,
  consentLabels,
  consentNeeded,
  deletionDue,
  documentRejectReasons,
  relationships,
} from "./family-cases";

const migration = readFileSync(join(process.cwd(), "supabase/migrations/0002_family_cases.sql"), "utf8");

/** Every migration, in the order they run. */
const migrations = readdirSync(join(process.cwd(), "supabase/migrations"))
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(join(process.cwd(), "supabase/migrations", f), "utf8"))
  .join("\n");

/**
 * The quoted values allowed in a family_cases column: the column's own check
 * in 0002, unless a later migration replaced the family_cases_<column>_check
 * constraint (0005 did for consent).
 */
function allowed(column: string): string[] {
  const original = migration.match(
    new RegExp(`\\n  ${column} text not null[^\\n]*check \\(${column} in\\s*\\(([^)]*)\\)`, "m"),
  );
  const replaced = [
    ...migrations.matchAll(new RegExp(`family_cases_${column}_check\\s+check \\(${column} in\\s*\\(([^)]*)\\)`, "g")),
  ].at(-1);
  const list = replaced ?? original;
  if (!list) throw new Error(`no check list for ${column}`);
  return [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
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

  it("records every consent change the app can show in the history", () => {
    const events = [...migrations.matchAll(/consent is null or consent in \(([^)]*)\)/g)].at(-1);
    expect(events).toBeDefined();
    const recorded = [...events![1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
    expect(recorded).toEqual(
      Object.keys(consentLabels)
        .filter((k) => k !== "not-needed")
        .sort(),
    );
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

describe("closed requests are deleted on the promised schedule", () => {
  // The latest schedule for the job wins: cron.schedule with the same name replaces it.
  const job = [
    ...migrations.matchAll(/cron\.schedule\(\s*'family-case-retention',\s*'(\d+) \* \* \* \*',\s*\$\$([^$]*)\$\$/g),
  ].at(-1);

  it("runs the purge every hour with a window that leaves the file sweep time inside the promise", () => {
    expect(job).toBeDefined();
    const hours = job![2].match(/purge_closed_family_cases\(interval '(\d+) hours'\)/);
    expect(hours).not.toBeNull();
    // A case closed just after a purge waits one more hour at most, and the
    // hourly sweep that deletes its stored files can take one hour after that.
    expect(Number(hours![1]) + 2).toBeLessThanOrEqual(caseLimits.closedRetentionHours);
  });

  it("keeps the short record for the period the privacy notice gives", async () => {
    const { company } = await import("./company");
    const days = job![2].match(/purge_family_case_records\(interval '(\d+) days'\)/);
    expect(days).not.toBeNull();
    expect(Number(days![1])).toBe(caseLimits.closedRecordDays);
    expect(company.familyRecordRetention).toBe(`${caseLimits.closedRecordDays} days`);
  });

  it("states the same period to families, staff and the privacy notice", async () => {
    const { company } = await import("./company");
    const days = caseLimits.closedRetentionHours / 24;
    const closed = caseStatuses.find((s) => s.slug === "case-closed");
    expect(closed?.family).toContain(`within ${days} days`);
    expect(company.familyCaseRetention).toBe(`up to ${days} days`);
  });

  it("gives the latest deletion time for a closed request", () => {
    expect(deletionDue("2026-12-14T10:00:00.000Z")).toBe("2026-12-17T10:00:00.000Z");
  });
});

describe("document limits match the database", () => {
  it("repeats the limits begin_family_document enforces", () => {
    expect(migrations).toMatch(new RegExp(`status <> 'rejected'\\) >= ${caseLimits.documentsPerCase}\\b`));
    expect(migrations).toMatch(new RegExp(`interval '1 day'\\) >= ${caseLimits.documentUploadsPerDay}\\b`));
    expect(migrations).toContain(`p_bytes > ${caseLimits.documentBytes}`);
    expect(migrations).toContain(`char_length(label) between 1 and ${caseLimits.documentLabelMax}`);
  });

  it("lists the same reasons a document can be refused", () => {
    const list = migrations.match(/reject_reason in\s*\(([^)]*)\)/);
    expect(list).not.toBeNull();
    const reasons = [...list![1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(reasons.sort()).toEqual([...documentRejectReasons].sort());
  });
});
