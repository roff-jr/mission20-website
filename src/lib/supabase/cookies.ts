/**
 * Options for the portal's session cookies, shared by the proxy and the
 * server client. Nothing in the browser reads the session (all Supabase calls
 * happen on the server), so page scripts don't get to either.
 */
export const portalCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: process.env.NODE_ENV === "production",
} as const;
