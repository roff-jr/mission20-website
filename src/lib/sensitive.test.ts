import { describe, expect, it } from "vitest";
import { detectSensitive } from "./sensitive";

describe("sensitive data detection", () => {
  it("spots SSN-shaped numbers", () => {
    expect(detectSensitive("my ssn is 123-45-6789")).toBe("ssn");
    expect(detectSensitive("123 45 6789")).toBe("ssn");
  });

  it("spots long account and card numbers", () => {
    expect(detectSensitive("acct 4111 1111 1111 1111")).toBe("long-number");
    expect(detectSensitive("routing 021000021 account 000123456789")).toBe("long-number");
  });

  it("ignores ordinary numbers people write in messages", () => {
    expect(detectSensitive("I served 22 years and retire in 2027")).toBeNull();
    expect(detectSensitive("Call me at (555) 010-0199")).toBeNull();
    expect(detectSensitive("Savings around $250,000")).toBeNull();
  });

  it("lets people quote a case number or an international phone number", () => {
    expect(detectSensitive("About M20-2026-00001 3 days ago")).toBeNull();
    expect(detectSensitive("Call me on +44 20 7946 0958 123")).toBeNull();
    expect(detectSensitive("Case M20-2026-00001, ssn 123-45-6789")).toBe("ssn");
  });

  it("ignores invalid SSN ranges", () => {
    expect(detectSensitive("000-12-3456")).toBeNull();
    expect(detectSensitive("666-12-3456")).toBeNull();
  });
});
