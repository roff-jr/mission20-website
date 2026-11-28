import type { MetadataRoute } from "next";
import { routes } from "@/config/routes";
import { indexingAllowed, resolveSiteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  if (!indexingAllowed()) {
    // Pre-launch and previews: keep placeholder pages out of search results.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: [routes.calculatorReport.path] },
    sitemap: new URL("/sitemap.xml", resolveSiteUrl()).toString(),
  };
}
