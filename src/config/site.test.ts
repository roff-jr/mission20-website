import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "@/config/site";

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;

describe("the site's own address", () => {
  it("is the shared preview link on previews, so a deployment's long address never reaches a page", () => {
    const url = resolveSiteUrl(env({ VERCEL_ENV: "preview", VERCEL_URL: "mission20-website-abc-team.vercel.app" }));
    expect(url.origin).toBe("https://mission20-preview.vercel.app");
  });

  it("is the real domain wherever one is set", () => {
    const url = resolveSiteUrl(env({ VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL: "https://example.com" }));
    expect(url.origin).toBe("https://example.com");
  });

  it("is the production address on production", () => {
    const url = resolveSiteUrl(
      env({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "example.org", VERCEL_URL: "x.vercel.app" }),
    );
    expect(url.origin).toBe("https://example.org");
  });
});
