import type { Metadata } from "next";
import type { RouteDef } from "@/config/routes";

/** Title shown in the browser tab: sentence case, no trailing full stop. */
export function documentTitle(route: Pick<RouteDef, "title"> & { metaTitle?: string }): string {
  return (route.metaTitle ?? route.title).replace(/\.$/, "");
}

/** Per-page metadata from the route registry. */
export function pageMetadata(route: RouteDef & { metaTitle?: string }): Metadata {
  const title = route.absoluteTitle ? { absolute: route.absoluteTitle } : documentTitle(route);
  return {
    title,
    description: route.description,
    alternates: { canonical: route.path },
    openGraph: {
      title: route.absoluteTitle ?? documentTitle(route),
      description: route.description,
      url: route.path,
    },
    ...(route.indexable ? {} : { robots: { index: false, follow: false } }),
  };
}
