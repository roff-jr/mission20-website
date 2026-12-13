import type { NextConfig } from "next";
import { validateEnv } from "./src/lib/env/schema";
import { securityHeaders } from "./src/lib/security/headers";

const dev = process.env.NODE_ENV === "development";

// Fail fast on malformed environment variables (names only, never values).
const envProblems = validateEnv(process.env);
if (envProblems.length) {
  throw new Error(`Invalid environment variables:\n  ${envProblems.join("\n  ")}`);
}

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
    ];
  },
};

export default nextConfig;
