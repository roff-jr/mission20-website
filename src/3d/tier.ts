/**
 * Which version of the room a device gets.
 *
 * - full:  the live scene at up to 2× pixel density, multisampling, soft shadows.
 * - lite:  the live scene at 1×, no multisampling, smaller shadow maps.
 * - still: pre-rendered images of the same scene. No WebGL, no three.js download.
 *
 * Every tier shows the same room. The still tier is not a degraded mode;
 * it's what most phones, every software renderer and every visitor who asked
 * for reduced motion or reduced data get, and it must look finished.
 */
export type Tier = "full" | "lite" | "still";
export const tiers: readonly Tier[] = ["full", "lite", "still"];

export type TierSignals = {
  webgl2: boolean;
  /** Unmasked renderer string, where the browser exposes it. */
  renderer?: string | null;
  /** True when the browser refused a context with failIfMajorPerformanceCaveat. */
  performanceCaveat?: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  /** navigator.deviceMemory (GB, Chromium only). */
  deviceMemory?: number | null;
  /** navigator.hardwareConcurrency. */
  cores?: number | null;
  viewportWidth: number;
  /** ?tier= on the URL: for testing and the stills renderer. */
  override?: string | null;
};

/** Renderers that draw on the CPU. A scene this size would cost seconds per frame. */
const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|lavapipe|software|basic render|microsoft basic|mesa offscreen/i;

/** The canvas only appears from the lg breakpoint; below it the room is a still. */
export const LIVE_MIN_WIDTH = 1024;

export function classifyTier(s: TierSignals): { tier: Tier; reason: string } {
  if (s.override && (tiers as readonly string[]).includes(s.override)) {
    return { tier: s.override as Tier, reason: "override" };
  }
  if (s.reducedMotion) return { tier: "still", reason: "reduced motion" };
  if (s.saveData) return { tier: "still", reason: "save data" };
  if (!s.webgl2) return { tier: "still", reason: "no WebGL 2" };
  if (s.performanceCaveat) return { tier: "still", reason: "performance caveat" };
  if (s.renderer && SOFTWARE_RENDERER.test(s.renderer)) return { tier: "still", reason: "software renderer" };
  if (s.viewportWidth < LIVE_MIN_WIDTH) return { tier: "still", reason: "narrow viewport" };
  if ((s.deviceMemory ?? 8) <= 2 || (s.cores ?? 8) <= 2) return { tier: "still", reason: "low-end device" };
  if ((s.deviceMemory ?? 8) <= 4 || (s.cores ?? 8) <= 4) return { tier: "lite", reason: "mid-range device" };
  return { tier: "full", reason: "capable device" };
}

/**
 * Decides the tier in the browser. Cheap signals first: a device that is
 * already getting the stills never creates a WebGL context at all.
 */
export function detectTier(): { tier: Tier; reason: string } {
  const cheap = readCheapSignals();
  const early = classifyTier({ ...cheap, webgl2: true });
  if (early.tier === "still" || early.reason === "override") return early;
  return classifyTier(readTierSignals());
}

function readCheapSignals(): Omit<TierSignals, "webgl2" | "renderer" | "performanceCaveat"> {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: !!nav.connection?.saveData,
    deviceMemory: nav.deviceMemory ?? null,
    cores: nav.hardwareConcurrency ?? null,
    viewportWidth: window.innerWidth,
    override: new URLSearchParams(window.location.search).get("tier"),
  };
}

/** Reads every signal in the browser. Creates and immediately releases one WebGL context. */
export function readTierSignals(): TierSignals {
  let webgl2 = false;
  let renderer: string | null = null;
  let performanceCaveat = false;
  try {
    const canvas = document.createElement("canvas");
    let gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) {
      gl = canvas.getContext("webgl2");
      performanceCaveat = !!gl;
    }
    if (gl) {
      webgl2 = true;
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    webgl2 = false;
  }
  return { webgl2, renderer, performanceCaveat, ...readCheapSignals() };
}

/** Render settings per live tier. */
export const tierSettings = {
  full: { dpr: [1, 2] as [number, number], antialias: true, shadowMapSize: 2048 },
  lite: { dpr: [1, 1] as [number, number], antialias: false, shadowMapSize: 1024 },
} as const;
