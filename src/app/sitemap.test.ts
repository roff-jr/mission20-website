import { expect, it } from "vitest";
import sitemap from "./sitemap";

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
