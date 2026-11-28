import { markSvg } from "./brand";
import { color } from "./tokens";

/** Favicon: platinum mark on an obsidian square, padded so the gap survives at 16px. */
export function faviconSvg(): string {
  return `${markSvg({ fill: color.platinum, background: color.obsidian, padding: 4 })}\n`;
}
