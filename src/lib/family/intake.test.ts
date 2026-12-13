import { describe, expect, it } from "vitest";
import { messageSchema, parseIntake, type IntakeValues } from "./intake";

const good: IntakeValues = {
  scam: "no",
  scamAck: "",
  name: "Sam",
  relationship: "spouse",
  category: "emergency-leave",
  branch: "army",
  summary: "My father is in hospital and I want to understand how emergency leave works.",
  memberEmail: "",
  ackNotOfficial: "on",
  ackNotLegal: "on",
  ackNoIdentifiers: "on",
};

describe("family request validation", () => {
  it("accepts a complete request that needs no consent", () => {
    const r = parseIntake(good, "sam@example.com");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.intake.memberEmail).toBeNull();
  });

  it("stops at the scam question until it's answered, and after a yes until it's acknowledged", () => {
    expect(parseIntake({ ...good, scam: "" }, "a@b.co")).toMatchObject({ ok: false, errors: { scam: "invalid" } });
    expect(parseIntake({ ...good, scam: "yes" }, "a@b.co")).toMatchObject({ ok: false, errors: { scam: "invalid" } });
    expect(parseIntake({ ...good, scam: "yes", scamAck: "on" }, "a@b.co").ok).toBe(true);
  });

  it("needs every acknowledgment", () => {
    expect(parseIntake({ ...good, ackNotLegal: "" }, "a@b.co")).toMatchObject({
      ok: false,
      errors: { acks: "invalid" },
    });
  });

  it("refuses identifiers in the summary and the name", () => {
    const ssn = parseIntake({ ...good, summary: "His number is 123-45-6789, can you help with leave?" }, "a@b.co");
    expect(ssn).toMatchObject({ ok: false, errors: { summary: "sensitive" } });
    const card = parseIntake({ ...good, name: "4111 1111 1111 1111" }, "a@b.co");
    expect(card).toMatchObject({ ok: false, errors: { name: "sensitive" } });
  });

  it("asks for the service member's own address on someone else's retirement", () => {
    const retirement = { ...good, category: "early-retirement" };
    expect(parseIntake(retirement, "sam@example.com")).toMatchObject({ ok: false, errors: { memberEmail: "invalid" } });
    expect(parseIntake({ ...retirement, memberEmail: "Sam@Example.com" }, "sam@example.com")).toMatchObject({
      ok: false,
      errors: { memberEmail: "isYours" },
    });
    const ok = parseIntake({ ...retirement, memberEmail: " Alex@Example.com " }, "sam@example.com");
    expect(ok.ok && ok.intake.memberEmail).toBe("alex@example.com");
  });

  it("ignores a member address when the service member is asking for themselves", () => {
    const r = parseIntake(
      { ...good, relationship: "self", category: "early-retirement", memberEmail: "x@y.co" },
      "me@y.co",
    );
    expect(r.ok && r.intake.memberEmail).toBeNull();
  });

  it("rejects values the database wouldn't accept", () => {
    expect(parseIntake({ ...good, branch: "army-reserve-ish" }, "a@b.co")).toMatchObject({
      ok: false,
      errors: { branch: "invalid" },
    });
    expect(parseIntake({ ...good, summary: "too short" }, "a@b.co")).toMatchObject({
      ok: false,
      errors: { summary: "invalid" },
    });
  });

  it("checks messages the same way", () => {
    expect(messageSchema.safeParse("   ").success).toBe(false);
    expect(messageSchema.safeParse("Account 1234 5678 9012 3456").success).toBe(false);
    expect(messageSchema.safeParse("Thanks, that helps.").success).toBe(true);
  });
});
