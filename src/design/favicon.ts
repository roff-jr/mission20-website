import { pixelFitMark } from "./brand";
import { color } from "./tokens";

/**
 * SVG favicon: transparent, pixel-fitted for 32px, and it follows the
 * browser's colour scheme (obsidian on light tab strips, platinum on dark).
 */
export function faviconSvg(): string {
  const fit = pixelFitMark(32, 2);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<style>path{fill:${color.obsidian}}@media (prefers-color-scheme:dark){path{fill:${color.platinum}}}</style>` +
    `<path d="${fit.path}"/></svg>\n`
  );
}

/** Raster icon source: platinum mark on an obsidian square, for ICO/PNG sizes. */
export function rasterIconSvg(size: number, padding: number): string {
  const fit = size <= 64 ? pixelFitMark(size, padding) : null;
  const path = fit
    ? fit.path
    : (() => {
        const scale = (size - padding * 2) / 20;
        return (
          `M${padding} ${padding}L${padding + 8 * scale} ${padding + 8 * scale}L${padding + 8 * scale} ${size - padding}L${padding} ${size - padding}Z` +
          `M${size - padding} ${padding}L${size - padding - 8 * scale} ${padding + 8 * scale}L${size - padding - 8 * scale} ${size - padding}L${size - padding} ${size - padding}Z`
        );
      })();
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">` +
    `<rect width="${size}" height="${size}" fill="${color.obsidian}"/><path fill="${color.platinum}" d="${path}"/></svg>`
  );
}
