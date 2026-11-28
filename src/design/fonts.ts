/**
 * Self-hosted variable fonts (SIL Open Font License; see ./fonts/OFL-*.txt).
 * Source: Fontsource 5.3.0, Latin subset, weight axis only.
 * Self-hosting keeps builds hermetic and sends no request to a third party.
 */
import localFont from "next/font/local";

export const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const fontVariables = `${spaceGrotesk.variable} ${manrope.variable}`;
