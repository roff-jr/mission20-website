import type { MetadataRoute } from "next";
import { accountRoutes, routes } from "@/config/routes";
import { indexingAllowed, resolveSiteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  if (!indexingAllowed()) {
    // Pre-launch and previews: keep placeholder pages out of search results.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The portal and staff console also send noindex headers; this keeps
      // crawlers from requesting them at all.
      disallow: [routes.calculatorReport.path, accountRoutes.portal.path, accountRoutes.staff.path],
    },
    sitemap: new URL("/sitemap.xml", resolveSiteUrl()).toString(),
  };
}
