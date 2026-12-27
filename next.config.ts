import type { NextConfig } from "next";
import { validateEnv } from "./src/lib/env/schema";
import { contentSecurityPolicy, securityHeaders } from "./src/lib/security/headers";

const dev = process.env.NODE_ENV === "development";

// Fail fast on malformed environment variables (names only, never values).
const envProblems = validateEnv(process.env);
if (envProblems.length) {
  throw new Error(`Invalid environment variables:\n  ${envProblems.join("\n  ")}`);
}

// Documents go from the browser straight to Supabase Storage on a one-time
// signed link, so the pages that add them may connect to the storage host.
const storageOrigin = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : undefined;

const nextConfig: NextConfig = {
  // Static by default: app/(site) sets ensureStatic = "navigation". Only the
  // applicant portal and administrator pages in app/(account) render per request.
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // Hash-based integrity for script files: keeps pages static (no nonces).
    sri: { algorithm: "sha256" },
  },
  // The document check (src/lib/portal/documents/rebuild.ts) runs pdf.js in
  // Node. pdf.js loads its worker from its own folder and reads font, CMap,
  // wasm decoder and colour profile files at run time, and @napi-rs/canvas is
  // a native module, so both stay unbundled and pdf.js's data folders ship
  // with the portal's functions.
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
        // Private case information: never cached, never indexed, and an
        // emailed link never leaks in a Referer header. (Later entries win
        // over the defaults above.)
        source: "/:area(portal|admin|live)/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      ...(storageOrigin
        ? [
            {
              // The browser keeps the first page's policy while it moves
              // between portal pages, so the whole portal carries it.
              source: "/portal/:path*",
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
