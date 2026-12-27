/**
 * Server-only environment access. Importing this from a Client Component
 * fails the build (`server-only`), so secrets cannot reach the browser.
 */
import "server-only";
import { parseServerEnv, type ServerEnv } from "./schema";

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}
