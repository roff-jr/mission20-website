import type { Metadata, Viewport } from "next";
import { SkipLink } from "@/components/layout/SkipLink";
import { business } from "@/config/business";
import { indexingAllowed, resolveSiteUrl, site } from "@/config/site";
import { color } from "@/design/tokens";
import { fontVariables } from "@/design/fonts";
import "./globals.css";

/**
 * The document shared by every page. It reads nothing from the request, so it
 * stays static. The header, main landmark and footer come from each route
 * group's layout (SiteChrome): public pages are held static by
 * app/(site)/layout.tsx; the applicant portal and administrator pages
 * (app/(account)) render per request.
 */
export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: business.description,
  applicationName: site.name,
  openGraph: { siteName: site.name, locale: site.locale, type: "website" },
  robots: indexingAllowed() ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: color.obsidian,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={site.language} className={fontVariables}>
      <body>
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
