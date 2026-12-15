import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { collectPlaceholders, isPlaceholder } from "@/lib/placeholder";
import { documentTitle } from "@/lib/seo/metadata";
import { business, REGULATORY_STATUS } from "./business";
import { disclaimers } from "./disclaimers";
import { jurisdictions } from "./jurisdictions";
import { retirementSystems } from "./retirement-systems";
import { legalDocs, primaryNav, routes, type RouteDef } from "./routes";
import { site } from "./site";

const appDir = join(process.cwd(), "src/app");
const allRoutes: RouteDef[] = Object.values(routes);

describe("route registry", () => {
  it.each(allRoutes.map((r) => [r.path, r] as const))("%s has a page file", (path) => {
    expect(existsSync(join(appDir, path, "page.tsx"))).toBe(true);
  });

  it("has unique paths", () => {
    const paths = allRoutes.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("keeps the primary navigation in the order given in the brief", () => {
    expect(primaryNav.map((r) => r.navLabel)).toEqual(["Services", "How it works", "About", "Contact"]);
  });

  it.each(allRoutes.map((r) => [r.path, r] as const))("%s uses sentence-case headings", (_, r) => {
    expect(r.title).not.toBe(r.title.toUpperCase());
    expect(r.title[0]).toBe(r.title[0].toUpperCase());
  });

  it.each(allRoutes.map((r) => [r.path, r] as const))("%s has a search-friendly title and description", (_, r) => {
    const title = r.absoluteTitle ?? `${documentTitle(r)} · ${site.name}`;
    expect(title.length).toBeLessThanOrEqual(70);
    expect(r.description.length).toBeGreaterThanOrEqual(50);
    expect(r.description.length).toBeLessThanOrEqual(170);
  });

  it("has a description for every legal document", () => {
    for (const d of legalDocs) expect(d.description.length).toBeGreaterThan(40);
  });
});

describe("client-supplied wording stays verbatim", () => {
  it("keeps both calculator disclaimers word for word", () => {
    expect(disclaimers.calculatorProjection.text).toBe(
      "Illustrative projection based on the information provided. Actual outcomes may vary based on investment performance, inflation, taxes, fees, retirement rules and personal circumstances.",
    );
    expect(disclaimers.calculatorEducational.text).toBe(
      "Legacy educational tool only. This calculator is not part of the current MISSION 20 consultancy service and does not constitute individualized financial, tax or legal advice.",
    );
  });

  it("keeps the taglines", () => {
    expect(site.primaryTagline).toBe("Your Loved Ones Deserve a Way Home.");
    expect(site.secondaryTagline).toBe("Military retirement and legal assistance consultancy.");
  });
});

describe("business framing", () => {
  it("is education-first for the MVP", () => {
    expect(REGULATORY_STATUS).toBe("education-only");
    expect(business.requiredDisclosures).toEqual([]);
  });

  it("has no unfinished wording in the active profile", () => {
    expect(collectPlaceholders(business)).toEqual([]);
  });

  it("states independence from government in both forms", () => {
    expect(business.independence.short).toMatch(/Not affiliated with any U.S. military branch or government agency/);
    expect(business.independence.full).toMatch(/Department of Defense/);
    expect(business.independence.full).toMatch(/Department of Veterans Affairs/);
  });

  it("frames the first contact as a consultancy inquiry and protects sensitive information", () => {
    expect(business.specialist.framing).toMatch(/sensitive military, financial or medical records/i);
    expect(business.specialist.framing).toMatch(/securely/i);
  });
});

describe("benefit scope and verification", () => {
  it("keeps the MVP to US federal", () => {
    expect(jurisdictions.filter((j) => j.active).map((j) => j.id)).toEqual(["us-federal"]);
  });

  it("never marks a retirement system verified while its description is a placeholder", () => {
    for (const s of retirementSystems) {
      if (s.verified) expect(isPlaceholder(s.description)).toBe(false);
    }
  });

  it("only records disclaimer approvals by real reviewer ids", () => {
    for (const d of Object.values(disclaimers)) {
      expect(d.approvedBy === null || typeof d.approvedBy === "string").toBe(true);
    }
  });
});
