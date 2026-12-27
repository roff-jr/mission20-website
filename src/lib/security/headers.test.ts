import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./headers";

const directives = (csp: string) =>
  Object.fromEntries(csp.split("; ").map((d) => [d.split(" ")[0], d.split(" ").slice(1)]));

describe("security headers", () => {
  const prod = directives(contentSecurityPolicy({ dev: false, allowInlineScripts: true }));

  it("locks down framing, plugins, base URI and form targets", () => {
    expect(prod["frame-ancestors"]).toEqual(["'none'"]);
    expect(prod["object-src"]).toEqual(["'none'"]);
    expect(prod["base-uri"]).toEqual(["'self'"]);
    expect(prod["form-action"]).toEqual(["'self'"]);
  });

  it("never allows eval or third-party scripts in production", () => {
    expect(prod["script-src"]).not.toContain("'unsafe-eval'");
    expect(prod["script-src"].every((s: string) => s.startsWith("'"))).toBe(true);
    expect(prod["connect-src"]).toEqual(["'self'"]);
  });

  it("lets one page reach the storage host for uploads, and only when asked", () => {
    const upload = directives(
      contentSecurityPolicy({ dev: false, allowInlineScripts: true, connectToStorage: "https://x.supabase.co" }),
    );
    expect(upload["connect-src"]).toEqual(["'self'", "https://x.supabase.co"]);
    expect(prod["connect-src"]).toEqual(["'self'"]);
  });

  it("sends HSTS in production only", () => {
    const has = (dev: boolean) =>
      securityHeaders({ dev, allowInlineScripts: true }).some((h) => h.key === "Strict-Transport-Security");
    expect(has(false)).toBe(true);
    expect(has(true)).toBe(false);
  });

  it("upgrades to https everywhere, except for test storage on this machine", () => {
    const policy = (connectToStorage?: string) =>
      contentSecurityPolicy({ dev: false, allowInlineScripts: true, connectToStorage });
    for (const origin of [undefined, "https://x.supabase.co", "http://x.supabase.co", "http://localhost.example.com"])
      expect(policy(origin)).toContain("upgrade-insecure-requests");
    expect(policy("http://127.0.0.1:54321")).not.toContain("upgrade-insecure-requests");
  });
});
