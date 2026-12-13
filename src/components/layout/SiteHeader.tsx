import { business } from "@/config/business";
import { company } from "@/config/company";
import { defaultCta, primaryNav, routes, sectionCtas } from "@/config/routes";
import { HeaderBar } from "./HeaderBar";

/** Server wrapper: passes registry data to the interactive bar. */
export function SiteHeader() {
  return (
    <HeaderBar
      nav={primaryNav.map((r) => ({ href: r.path, label: r.navLabel }))}
      secondary={[
        { href: routes.about.path, label: "About" },
        { href: routes.contact.path, label: "Contact" },
        { href: routes.methodology.path, label: "Methodology" },
      ]}
      labels={Object.values(routes).map((r) => ({ path: r.path, label: r.label }))}
      cta={defaultCta}
      sectionCtas={sectionCtas}
      independence={business.independence.short}
      contact={{ phone: company.phone, email: company.email }}
    />
  );
}
