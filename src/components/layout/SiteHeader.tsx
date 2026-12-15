import { business } from "@/config/business";
import { company } from "@/config/company";
import { primaryNav, routes } from "@/config/routes";
import { HeaderBar } from "./HeaderBar";

export function SiteHeader() {
  return (
    <HeaderBar
      nav={primaryNav.map((r) => ({ href: r.path, label: r.navLabel }))}
      secondary={[
        { href: routes.contact.path, label: "Contact our team" },
        { href: "/legal/disclosures", label: "Disclosures" },
      ]}
      labels={Object.values(routes)
        .filter((r) => r.path !== "/")
        .map((r) => ({ path: r.path, label: r.label }))}
      cta={{ href: routes.contact.path, label: "Email our team" }}
      independence={business.independence.short}
      contact={{ phone: company.phone, email: company.email }}
    />
  );
}
