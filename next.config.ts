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
  // Static by default. The root layout also sets ensureStatic = "navigation".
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
    ];
  },
};

export default nextConfig;
