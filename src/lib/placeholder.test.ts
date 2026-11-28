import { describe, expect, it } from "vitest";
import {
  collectPlaceholders,
  isPlaceholder,
  placeholder,
  placeholderText,
  PLACEHOLDER_TEXT_PATTERN,
} from "./placeholder";

describe("placeholders", () => {
  it("normalizes names and renders bracketed text", () => {
    const p = placeholder("founder name");
    expect(isPlaceholder(p)).toBe(true);
    expect(placeholderText(p)).toBe("[FOUNDER NAME]");
    expect(isPlaceholder("FOUNDER NAME")).toBe(false);
  });

  it("collects placeholders anywhere in a config tree", () => {
    const found = collectPlaceholders({ a: placeholder("PHONE"), b: [{ c: placeholder("EMAIL") }, "real"], d: 1 });
    expect(found).toEqual([
      { path: "a", name: "PHONE" },
      { path: "b[0].c", name: "EMAIL" },
    ]);
  });

  it("matches placeholder text but not footnotes or short acronyms", () => {
    const text = "Call [PHONE] about [COMPANY ADDRESS]. See note [1]. Under [BRS] rules.";
    expect(text.match(PLACEHOLDER_TEXT_PATTERN)).toEqual(["[PHONE]", "[COMPANY ADDRESS]"]);
  });
});
