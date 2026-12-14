import { describe, expect, it } from "vitest";
import type { BeginError } from "@/app/(account)/portal/documents-actions";
import { caseLimits, documentRejectReasons } from "@/config/family-cases";
import { documentsCopy } from "./portal";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function") return strings((value as (...a: string[]) => unknown)("X", "Y"));
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("document copy", () => {
  it("explains every reason a document can be refused", () => {
    for (const reason of documentRejectReasons) {
      expect(documentsCopy.reasons[reason], reason).toMatch(/\.$/);
    }
  });

  it("has a message for every way adding a document can fail", () => {
    // A missing code is a type error here, so npm run typecheck catches it too.
    const errors: Record<BeginError, string> = documentsCopy.errors;
    for (const message of Object.values(errors)) expect(message.length).toBeGreaterThan(0);
  });

  it("states the limits the database enforces", () => {
    expect(documentsCopy.counter(2)).toBe(`2 of ${caseLimits.documentsPerCase}`);
    expect(documentsCopy.fileHelp).toContain(`${caseLimits.documentBytes / 1024 / 1024} MB`);
  });

  it("uses no em dashes", () => {
    for (const s of strings(documentsCopy)) expect(s).not.toContain("—");
  });
});
