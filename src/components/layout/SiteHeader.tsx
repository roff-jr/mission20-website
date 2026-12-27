import { Suspense } from "react";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { portalEntry, primaryNav, routes } from "@/config/routes";
import { HeaderBar, HeaderBarPlaceholder } from "./HeaderBar";

const bar = {
  nav: primaryNav.map((r) => ({ href: r.path, label: r.navLabel })),
  secondary: [
    { href: portalEntry.path, label: portalEntry.navLabel },
    { href: routes.contact.path, label: "Contact our team" },
    { href: "/legal/disclosures", label: "Disclosures" },
  ],
  labels: [
    ...Object.values(routes)
      .filter((r) => r.path !== "/")
      .map((r) => ({ path: r.path, label: r.label })),
    { path: portalEntry.path, label: portalEntry.label },
    { path: "/admin", label: "ADMINISTRATION" },
  ],
  portal: { href: portalEntry.path, label: portalEntry.navLabel },
  cta: { href: routes.contact.path, label: "Email our team" },
  independence: business.independence.short,
  contact: { phone: company.phone, email: company.email },
};

/**
 * `defer` is for private pages whose address is only known on request (a
 * case reference): the bar renders at once without a "you are here" mark and
 * fills it in when the address arrives.
 */
export function SiteHeader({ defer = false }: { defer?: boolean }) {
  if (!defer) return <HeaderBar {...bar} />;
  return (
    <Suspense fallback={<HeaderBarPlaceholder {...bar} />}>
      <HeaderBar {...bar} />
    </Suspense>
  );
}
