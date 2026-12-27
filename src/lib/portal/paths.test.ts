import { describe, expect, it } from "vitest";
import { isOpenPath, safeNext } from "./paths";

describe("where people land after signing in", () => {
  it("keeps addresses inside the portal and the administrator pages", () => {
    expect(safeNext("/portal/cases/M20-2026-00001")).toBe("/portal/cases/M20-2026-00001");
    expect(safeNext("/admin")).toBe("/admin");
  });

  it("drops anything that could leave the site or loop back to sign-in", () => {
    for (const bad of [
      "https://evil.example",
      "//evil.example",
      "/portal/../../x",
      "/portal\\evil",
      "/portalx",
      "/portal/sign-in",
      "/portal?next=https://evil.example",
      "/about",
      null,
      42,
    ]) {
      expect(safeNext(bad), String(bad)).toBeUndefined();
    }
  });

  it("opens only the account pages and authorization links to signed-out visitors", () => {
    expect(isOpenPath("/portal/register")).toBe(true);
    expect(isOpenPath(`/portal/authorize/${"a".repeat(64)}`)).toBe(true);
    for (const closed of ["/portal", "/portal/cases", "/portal/register/x", "/admin", "/portal/authorize"]) {
      expect(isOpenPath(closed), closed).toBe(false);
    }
  });
});
