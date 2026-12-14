import { describe, expect, it } from "vitest";
import { validateEnv } from "./schema";

describe("environment validation", () => {
  it("accepts an empty environment (everything optional in Phase 01)", () => {
    expect(validateEnv({})).toEqual([]);
  });

  it("treats empty strings as unset", () => {
    expect(validateEnv({ NEXT_PUBLIC_SITE_URL: "", SUPABASE_URL: "" })).toEqual([]);
  });

  it("reports malformed values by name, never by value", () => {
    const problems = validateEnv({ NEXT_PUBLIC_SITE_URL: "not a url", RATE_LIMIT_SALT: "short-secret-value" });
    expect(problems.join("\n")).toMatch(/NEXT_PUBLIC_SITE_URL/);
    expect(problems.join("\n")).toMatch(/RATE_LIMIT_SALT/);
    expect(problems.join("\n")).not.toMatch(/short-secret-value/);
  });

  it("wants a long secret for the scheduled document sweep", () => {
    expect(validateEnv({ CRON_SECRET: "x".repeat(31) }).join("\n")).toMatch(/CRON_SECRET/);
    expect(validateEnv({ CRON_SECRET: "x".repeat(32) })).toEqual([]);
  });

  it("refuses secrets in public variables", () => {
    expect(validateEnv({ NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "x".repeat(40) })).toEqual([
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: looks like a secret but is public (NEXT_PUBLIC_)",
    ]);
  });
});
