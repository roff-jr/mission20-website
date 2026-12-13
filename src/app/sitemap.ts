import type { MetadataRoute } from "next";
import { legalDocs, routes } from "@/config/routes";
import { resolveSiteUrl } from "@/config/site";
import { benefitCategories, resourceCategories } from "@/config/taxonomy";
import { documentsCopy } from "@/copy/family";

/**
 * Indexable pages only. No lastModified dates are invented: content entries
 * add their real update dates when they are published (Phase 07).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = resolveSiteUrl();
  const url = (path: string) => new URL(path, base).toString();

  const pages = Object.values(routes)
    .filter((r) => r.indexable)
    .map((r) => ({ url: url(r.path), changeFrequency: r.changeFrequency, priority: r.priority }));

  const benefitPages = benefitCategories.map((c) => ({
    url: url(`/benefits/${c.id}`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const resourcePages = resourceCategories.map((c) => ({
    url: url(`/resources/${c.id}`),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const legal = legalDocs.map((d) => ({
    url: url(`/legal/${d.slug}`),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  const checklists = documentsCopy.checklists.map((l) => ({
    url: url(`${routes.familyDocuments.path}/${l.slug}`),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...pages, ...benefitPages, ...resourcePages, ...checklists, ...legal];
}
