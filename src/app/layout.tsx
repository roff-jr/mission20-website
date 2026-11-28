import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { business } from "@/config/business";
import { indexingAllowed, resolveSiteUrl, site } from "@/config/site";
import { color } from "@/design/tokens";
import { fontVariables } from "@/design/fonts";
import "./globals.css";

/**
 * The whole site is static: every route must prerender completely. A change
 * that adds request-time rendering fails the build instead of silently
 * slowing the site down. (Server Actions and route handlers are unaffected.)
 */
export const ensureStatic = "navigation";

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
        <SiteHeader />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
