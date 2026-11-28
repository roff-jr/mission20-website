import type { MetadataRoute } from "next";
import { business } from "@/config/business";
import { site } from "@/config/site";
import { color } from "@/design/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: business.description,
    start_url: "/",
    display: "browser",
    background_color: color.obsidian,
    theme_color: color.obsidian,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
