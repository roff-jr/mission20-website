import { describe, expect, it } from "vitest";
import { copyDecks } from ".";

describe("the launch check covers the wording visitors see", () => {
  it("asks for approval of the consultancy pages, the applicant portal and the legal pages, and nothing else", () => {
    expect(copyDecks.map((d) => d.deck)).toEqual([
      "Homepage, About and Contact",
      "Applicant portal and its emails",
      "Legal documents",
    ]);
  });

  it("has the consultancy pages read by a benefits reviewer, a lawyer and a community reviewer", () => {
    expect(copyDecks[0].requiredRoles).toEqual(["benefits", "legal", "community"]);
  });

  it("has the portal read by a lawyer and a community reviewer", () => {
    expect(copyDecks[1].requiredRoles).toEqual(["legal", "community"]);
  });
});
