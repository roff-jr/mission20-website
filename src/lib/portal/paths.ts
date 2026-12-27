/** Shared by the proxy and the pages, so it imports nothing. */

/** Portal pages anyone can open without signing in. */
export const openPaths = [
  "/portal/sign-in",
  "/portal/register",
  "/portal/confirm-email",
  "/portal/forgot-password",
  "/portal/reset-password",
  "/portal/sign-out",
] as const;

export function isOpenPath(path: string): boolean {
  return (openPaths as readonly string[]).includes(path) || path.startsWith("/portal/authorize/");
}

/** Where to go after signing in. Only pages inside the portal count, so a link can't send anyone off-site. */
export function safeNext(next: unknown): string | undefined {
  if (typeof next !== "string" || !/^\/(portal|admin)(\/[A-Za-z0-9\-/]*)?$/.test(next)) return undefined;
  return isOpenPath(next) ? undefined : next;
}
