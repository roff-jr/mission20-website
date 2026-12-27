/** Site-wide identity. Copy here is from the approved project direction. */

export const site = {
  name: "MISSION 20",
  primaryTagline: "Your Loved Ones Deserve a Way Home.",
  secondaryTagline: "Military retirement and legal assistance consultancy.",
  locale: "en_US",
  language: "en-US",
} as const;

/** Assigned by hand to the newest preview of this branch. */
const previewOrigin = "https://mission20-preview.vercel.app";

/**
 * Canonical origin. Resolved at build time:
 * 1. NEXT_PUBLIC_SITE_URL, if set (the real domain, once there is one)
 * 2. Vercel's production URL, for production deployments
 * 3. The shared preview link, for previews. A deployment's own address carries
 *    the Vercel team name, and phones share the canonical address of a page.
 * 4. localhost for development
 */
export function resolveSiteUrl(env: NodeJS.ProcessEnv = process.env): URL {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return new URL(explicit);
  if (env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (env.VERCEL_ENV === "preview") return new URL(previewOrigin);
  return new URL("http://localhost:3000");
}

/**
 * Search engines may index the site only when NEXT_PUBLIC_ALLOW_INDEXING is
 * "true" on a production deployment. Pre-launch pages carry placeholders and
 * must not appear in search results.
 */
export function indexingAllowed(env: NodeJS.ProcessEnv = process.env): boolean {
  const onProduction = env.VERCEL_ENV === "production" || (!env.VERCEL_ENV && env.NODE_ENV === "production");
  return onProduction && env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
}
