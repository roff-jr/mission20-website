/**
 * Security headers for every response. Imported by next.config.ts, so this
 * module uses relative imports only.
 *
 * CSP decision (Phase 01, see docs/architecture.md, ADR-004): a nonce-based
 * CSP would force every page to render per request, removing static output
 * and CDN caching. Pages stay static instead, with a header-based CSP that is
 * strict everywhere except where Next.js's own inline bootstrap scripts
 * require more (verified in a real browser).
 */

export type CspOptions = {
  dev: boolean;
  /** Allow inline <script>. Next.js's App Router streams inline bootstrap scripts. */
  allowInlineScripts: boolean;
  /**
   * One extra origin the page may send requests to: the Supabase storage
   * host, on the applicant portal only, where documents upload straight to
   * storage on a one-time signed link. Every other page keeps connect-src to
   * the site itself.
   */
  connectToStorage?: string;
};

export function contentSecurityPolicy({ dev, allowInlineScripts, connectToStorage }: CspOptions): string {
  const scriptSrc = ["'self'"];
  if (allowInlineScripts) scriptSrc.push("'unsafe-inline'");
  // React uses eval for debugging information in development only.
  if (dev) scriptSrc.push("'unsafe-eval'");

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": scriptSrc,
    // Inline styles are low risk and are emitted by React for style props.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:"],
    "font-src": ["'self'"],
    "connect-src": [...(dev ? ["'self'", "ws:", "wss:"] : ["'self'"]), ...(connectToStorage ? [connectToStorage] : [])],
    // 3D mesh/texture decoders run in workers created from blob URLs (Phase 04).
    "worker-src": ["'self'", "blob:"],
    "media-src": ["'self'"],
    "manifest-src": ["'self'"],
    // Turnstile's iframe is added when the contact form ships (Phase 07).
    "frame-src": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  const policy = Object.entries(directives).map(([k, v]) => `${k} ${v.join(" ")}`);
  // Test storage on this machine (tests/stack) has no https to upgrade to.
  const localStorage = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(connectToStorage ?? "");
  if (!dev && !localStorage) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

export function securityHeaders(options: CspOptions): Array<{ key: string; value: string }> {
  const headers = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
  if (!options.dev) {
    headers.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" });
  }
  return headers;
}
