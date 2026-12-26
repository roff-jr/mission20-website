import type { MetadataRoute } from "next";
import { legalDocs, routes } from "@/config/routes";
import { resolveSiteUrl } from "@/config/site";

/**
 * The consultancy's public pages. The planning pages from the earlier site
 * stay reachable by address but aren't listed or indexed. No lastModified
 * dates are invented.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = resolveSiteUrl();
  const url = (path: string) => new URL(path, base).toString();

  const pages = Object.values(routes)
    .filter((r) => r.indexable)
    .map((r) => ({ url: url(r.path), changeFrequency: r.changeFrequency, priority: r.priority }));

  const legal = legalDocs.map((d) => ({
    url: url(`/legal/${d.slug}`),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  return [...pages, ...legal];
}
