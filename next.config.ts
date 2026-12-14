import type { NextConfig } from "next";
import { validateEnv } from "./src/lib/env/schema";
import { contentSecurityPolicy, securityHeaders } from "./src/lib/security/headers";

const dev = process.env.NODE_ENV === "development";

// Fail fast on malformed environment variables (names only, never values).
const envProblems = validateEnv(process.env);
if (envProblems.length) {
  throw new Error(`Invalid environment variables:\n  ${envProblems.join("\n  ")}`);
}

// The family's request page uploads documents straight to Supabase Storage
// on a one-time signed link, so that one page may connect to the storage
// host. Signed upload links are built on SUPABASE_URL/storage/v1.
const storageOrigin = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : undefined;

const nextConfig: NextConfig = {
  // Static by default: app/(site) sets ensureStatic = "navigation". Only the
  // family portal and staff console in app/(account) render per request.
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // Hash-based integrity for script files: keeps pages static (no nonces).
    sri: { algorithm: "sha256" },
  },
  // The document check (src/lib/family/documents/rebuild.ts) runs pdf.js in
  // Node. pdf.js loads its worker from its own folder and reads font, CMap,
  // wasm decoder and colour profile files at run time, and @napi-rs/canvas is
  // a native module, so both stay unbundled and pdf.js's data folders ship
  // with the family portal's functions.
  serverExternalPackages: ["pdfjs-dist", "@napi-rs/canvas"],
  outputFileTracingIncludes: {
    "/portal/**": [
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
      "./node_modules/pdfjs-dist/{standard_fonts,cmaps,wasm,iccs}/**/*",
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({ dev, allowInlineScripts: true }),
      },
      {
        // The family portal and staff console hold private case information.
        // Never cache it, never index it, and never leak a consent link in a
        // Referer header. (Later entries win over the defaults above.)
        source: "/:area(portal|staff)/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      ...(storageOrigin
        ? [
            {
              source: "/portal/cases/:reference",
              headers: [
                {
                  key: "Content-Security-Policy",
                  value: contentSecurityPolicy({ dev, allowInlineScripts: true, connectToStorage: storageOrigin }),
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
