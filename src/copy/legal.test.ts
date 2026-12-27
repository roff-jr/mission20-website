import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { company } from "@/config/company";
import { emailAcknowledgment, emailNotice } from "./consultancy";
import { counsel, legalCopy } from "./legal";
import { authorizePage, financialNote } from "./portal";

const text = (doc: keyof typeof legalCopy) => legalCopy[doc].map((s) => [s.heading, ...s.body].join("\n")).join("\n");
const headings = (doc: keyof typeof legalCopy) => legalCopy[doc].map((s) => s.heading);
const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("legal pages", () => {
  it("fill every blank from the company facts, so a missing one shows as missing", () => {
    const tokens = Object.values(legalCopy)
      .flat()
      .flatMap((s) => s.body)
      .flatMap((p) => [...p.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
    expect(tokens.filter((t) => !(t in company))).toEqual([]);
  });

  it("say who the company is and how it is paid", () => {
    expect(text("disclosures")).toMatch(/\{legalName\}[\s\S]*\{address\}/);
    expect(text("disclosures")).toContain("{compensationModel}");
    expect(text("disclosures")).toContain("{licenseInformation}");
  });

  it("keep financial information apart from investment advice", () => {
    expect(text("disclosures")).toMatch(/does not give investment, tax or accounting advice/);
    expect(financialNote).toMatch(/don't give investment advice/);
  });

  it("cover protection, Do Not Track, emails and backups in the privacy notice", () => {
    expect(headings("privacy")).toContain("How we protect it");
    expect(text("privacy")).toMatch(/Do Not Track/);
    expect(text("privacy")).toContain("{contactRetention}");
    expect(text("privacy")).toContain("{backupRetention}");
  });

  it("tell applicants that staff can open a new case before it is assigned", () => {
    expect(text("privacy")).toMatch(/nobody has taken yet/);
  });

  it("have the sections the lawyer asked for in the terms, with the lawyer's own parts left blank", () => {
    for (const h of [
      "Availability",
      "Our content",
      "Liability",
      "Governing law and disputes",
      "Your rights as a consumer",
    ])
      expect(headings("terms")).toContain(h);
    expect(text("terms")).toContain("{liabilityTerms}");
    expect(text("terms")).toContain("{governingLawTerms}");
  });

  it("don't pass an agreement off as legal authority", () => {
    expect(text("terms")).toMatch(/not a power of attorney/);
    expect(authorizePage.limits.join(" ")).toMatch(/isn't a power of attorney/);
  });

  it("stay unapproved until a lawyer approves them", () => {
    expect(counsel).toEqual({ approvedBy: null, date: null });
  });
});

describe("email buttons", () => {
  it("say what an email isn't, beside the button and in the email itself", () => {
    for (const line of [emailNotice, emailAcknowledgment]) {
      expect(line).toMatch(/official military application/);
      expect(line).toMatch(/attorney-client relationship/);
    }
    for (const file of [
      "src/app/(site)/page.tsx",
      "src/app/(site)/contact/page.tsx",
      "src/components/layout/SiteFooter.tsx",
    ]) {
      expect(source(file), file).toContain("{emailNotice}");
      expect(source(file), file).toContain("inquiryHref(");
    }
  });
});
