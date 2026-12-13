import { business } from "@/config/business";
import { company } from "@/config/company";
import { accountRoutes, defaultCta, primaryNav, routes, sectionCtas } from "@/config/routes";
import { Suspense, type ComponentProps } from "react";
import { HeaderBar, HeaderBarPlaceholder } from "./HeaderBar";

/**
 * Server wrapper: passes registry data to the interactive bar.
 *
 * The bar reads the address. Public pages know theirs at build time, so the
 * bar renders straight into the page and works the moment the page does.
 * Private pages like /portal/cases/[reference] only know theirs on request;
 * with `defer` the bar waits behind <Suspense>, showing the same bar with
 * nothing marked current until the real one arrives. Not used on public
 * pages: a bar behind a boundary hydrates later, and a tap on Menu in that
 * moment is lost.
 */
export function SiteHeader({ defer = false }: { defer?: boolean }) {
  const props: ComponentProps<typeof HeaderBar> = {
    nav: primaryNav.map((r) => ({ href: r.path, label: r.navLabel })),
    secondary: [
      { href: routes.about.path, label: "About" },
      { href: routes.contact.path, label: "Contact" },
      { href: routes.methodology.path, label: "Methodology" },
    ],
    labels: [...Object.values(routes), ...Object.values(accountRoutes)].map((r) => ({ path: r.path, label: r.label })),
    cta: defaultCta,
    sectionCtas,
    independence: business.independence.short,
    contact: { phone: company.phone, email: company.email },
  };
  if (!defer) return <HeaderBar {...props} />;
  return (
    <Suspense fallback={<HeaderBarPlaceholder {...props} />}>
      <HeaderBar {...props} />
    </Suspense>
  );
}
