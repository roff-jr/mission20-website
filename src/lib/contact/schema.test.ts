import { describe, expect, it } from "vitest";
import { contactErrors, contactSchema, looksAutomated } from "./schema";

const valid = {
  name: "Alex Rivera",
  email: "alex@example.com",
  phone: "",
  background: "active",
  timeline: "",
  message: "I'd like to understand my options before I retire.",
  consent: "on",
};

describe("contact form validation", () => {
  it("accepts the minimum a reply needs", () => {
    const r = contactSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.phone).toBeNull();
      expect(r.data.timeline).toBeNull();
    }
  });

  it("names each problem field", () => {
    const r = contactSchema.safeParse({ ...valid, email: "nope", message: "short", consent: "" });
    expect(r.success).toBe(false);
    if (!r.success)
      expect(contactErrors(r.error)).toEqual({ email: "invalid", message: "invalid", consent: "invalid" });
  });

  it("refuses Social Security and account numbers, anywhere they could be typed", () => {
    for (const message of ["My SSN is 123-45-6789, thanks", "Account 1234 5678 9012 3456 please"]) {
      const r = contactSchema.safeParse({ ...valid, message });
      expect(r.success).toBe(false);
      if (!r.success) expect(contactErrors(r.error).message).toBe("sensitive");
    }
  });

  it("rejects unknown choices and strips control characters", () => {
    expect(contactSchema.safeParse({ ...valid, background: "admiral" }).success).toBe(false);
    const r = contactSchema.safeParse({ ...valid, name: "Alex\u0007 Rivera " });
    expect(r.success && r.data.name).toBe("Alex Rivera");
  });

  it("spots automated submissions without a third party", () => {
    expect(looksAutomated("", 0, 10_000)).toBe(false);
    expect(looksAutomated("http://spam", 0, 10_000)).toBe(true);
    expect(looksAutomated("", 9_000, 10_000)).toBe(true);
    // No JavaScript, no load time: only the honeypot applies.
    expect(looksAutomated("", null, 10_000)).toBe(false);
  });
});
