import { describe, expect, it } from "vitest";
import { benefitCategories, resourceCategories } from "@/config/taxonomy";
import { generateMetadata as benefitMetadata } from "./benefits/[category]/page";
import { generateMetadata as resourceMetadata } from "./resources/[category]/page";
import sitemap from "./sitemap";

/** The planning pages from before the consultancy stay reachable by address, but nothing points visitors to them. */
describe("search engines see only the consultancy's pages", () => {
  it("the sitemap lists the public pages and nothing else", () => {
    expect(sitemap().map((e) => new URL(e.url).pathname)).toEqual([
      "/",
      "/about",
      "/contact",
      "/legal/disclosures",
      "/legal/privacy",
      "/legal/terms",
      "/legal/accessibility",
    ]);
  });

  it("the old category pages ask not to be indexed, even once indexing is allowed", async () => {
    const searchParams = Promise.resolve({});
    for (const c of benefitCategories) {
      const m = await benefitMetadata({ params: Promise.resolve({ category: c.id }), searchParams });
      expect(m.robots, c.id).toEqual({ index: false, follow: false });
    }
    for (const c of resourceCategories) {
      const m = await resourceMetadata({ params: Promise.resolve({ category: c.id }), searchParams });
      expect(m.robots, c.id).toEqual({ index: false, follow: false });
    }
  });
});
