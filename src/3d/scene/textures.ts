import { CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace } from "three";

/**
 * Small procedural textures, drawn once into canvases. No image downloads:
 * the room is built entirely from code.
 */

/** Deterministic pseudo-random numbers, so every render of the room is identical. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return { c, ctx: c.getContext("2d")! };
}

/** Soft blotches at several scales: the variation in hand-finished plaster or troweled concrete. */
function blotches(ctx: CanvasRenderingContext2D, size: number, seed: number, strength: number) {
  const rnd = random(seed);
  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, size, size);
  for (const [count, radius, alpha] of [
    [60, size * 0.22, 0.05],
    [220, size * 0.08, 0.05],
    [900, size * 0.025, 0.06],
  ] as const) {
    for (let i = 0; i < count; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const r = radius * (0.5 + rnd());
      const light = rnd() > 0.5;
      // Draw wrapped copies so the texture tiles without seams.
      for (const dx of [-size, 0, size]) {
        for (const dy of [-size, 0, size]) {
          const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          const c = light ? "255,255,255" : "0,0,0";
          g.addColorStop(0, `rgba(${c},${alpha * strength})`);
          g.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = g;
          ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
        }
      }
    }
  }
}

/** Plaster: a colour-variation map for the walls (multiplies the base colour). */
export function plasterTexture(repeat: [number, number]) {
  const size = 512;
  const { c, ctx } = canvas(size);
  blotches(ctx, size, 7, 1);
  // Lift to around white so it modulates rather than darkens.
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = "rgb(150,150,150)";
  ctx.fillRect(0, 0, size, size);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * Polished concrete with saw-cut joints on a 2.4 m grid. Returns a colour map
 * and a roughness map; one tile covers 2.4 × 2.4 m.
 */
export function concreteTextures(repeat: [number, number]) {
  const size = 512;
  const colour = canvas(size);
  blotches(colour.ctx, size, 11, 1.2);
  colour.ctx.globalCompositeOperation = "screen";
  colour.ctx.fillStyle = "rgb(140,140,140)";
  colour.ctx.fillRect(0, 0, size, size);
  colour.ctx.globalCompositeOperation = "source-over";
  // Joints: 4 mm cut at 2.4 m is about 1 px at this scale; draw it slightly darker and soft.
  colour.ctx.fillStyle = "rgba(0,0,0,0.55)";
  colour.ctx.fillRect(0, 0, size, 2);
  colour.ctx.fillRect(0, 0, 2, size);

  const rough = canvas(size);
  blotches(rough.ctx, size, 23, 1.6);
  rough.ctx.fillStyle = "rgba(255,255,255,0.9)";
  rough.ctx.fillRect(0, 0, size, 2);
  rough.ctx.fillRect(0, 0, 2, size);

  const map = new CanvasTexture(colour.c);
  const roughnessMap = new CanvasTexture(rough.c);
  for (const t of [map, roughnessMap]) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = 8;
  }
  map.colorSpace = SRGBColorSpace;
  roughnessMap.colorSpace = NoColorSpace;
  return { map, roughnessMap };
}

/**
 * Contact shadow: a soft-edged rectangle as an alpha map, laid on the floor
 * under objects. Stands in for the occlusion a real room has where things
 * meet the ground.
 */
export function contactShadowTexture(feather: number) {
  const size = 256;
  const { c, ctx } = canvas(size);
  const img = ctx.createImageData(size, size);
  const edge = (u: number) => {
    const d = Math.min(u, 1 - u) / feather;
    const t = Math.min(1, Math.max(0, d));
    return t * t * (3 - 2 * t);
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Alpha maps are read from the green channel: write the value as grey.
      const a = Math.round(edge((x + 0.5) / size) * edge((y + 0.5) / size) * 255);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = a;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  return t;
}

/** A falloff as an alpha map, opaque at v = 0: occlusion along the corner where two surfaces meet. */
export function cornerTexture() {
  const { c, ctx } = canvas(64);
  const g = ctx.createLinearGradient(0, 64, 0, 0);
  g.addColorStop(0, "rgb(255,255,255)");
  g.addColorStop(0.3, "rgb(90,90,90)");
  g.addColorStop(1, "rgb(0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  return t;
}
