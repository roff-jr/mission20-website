"use client";

import { useEffect, useRef } from "react";
import { AgXToneMapping, PCFShadowMap, Scene, SRGBColorSpace, WebGLRenderer } from "three";
import type { JourneyStore } from "@/stores/journey";
import { color } from "@/design/tokens";
import { loadAreaLightTables } from "./scene/area-lights";
import { RoomRig } from "./scene/rig";
import { tierSettings } from "./tier";

/**
 * The live room. Loaded with a dynamic import only on the full and lite
 * tiers, so three.js never reaches devices that show the stills.
 *
 * A plain WebGL renderer, not a React renderer: the scene is built in code
 * (./scene/rig.ts) and only what it imports is bundled (ADR-017). It renders
 * on demand, when the journey changes or the canvas resizes; nothing runs
 * while the room is still.
 */
export type RoomCanvasProps = {
  store: JourneyStore;
  tier: "full" | "lite";
  /** Called once the first complete frame (shadows included) is on screen. */
  onReady?: () => void;
  /** The scene could not start, or the GPU dropped it: show the still. */
  onUnavailable?: () => void;
  /** Stills renderer: fixed pixel ratio and a readable drawing buffer. */
  capture?: { dpr: number };
  className?: string;
};

export default function RoomCanvas({ store, tier, onReady, onUnavailable, capture, className }: RoomCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const captureDpr = capture?.dpr;

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    loadAreaLightTables()
      .then(() => {
        if (!cancelled) unmount = mount(host);
      })
      .catch(() => onUnavailable?.());
    return () => {
      cancelled = true;
      unmount?.();
    };

    function mount(host: HTMLDivElement) {
      const settings = tierSettings[tier];
      const renderer = new WebGLRenderer({
        antialias: settings.antialias,
        alpha: false,
        stencil: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: captureDpr !== undefined,
      });
      renderer.toneMapping = AgXToneMapping;
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = PCFShadowMap;
      renderer.setClearColor(color.obsidian);
      renderer.setPixelRatio(captureDpr ?? Math.min(window.devicePixelRatio || 1, settings.dpr[1]));
      const canvas = renderer.domElement;
      canvas.style.display = "block";
      canvas.style.width = canvas.style.height = "100%";
      host.appendChild(canvas);

      const scene = new Scene();
      const rig = new RoomRig(settings.shadowMapSize);
      scene.add(rig.root);

      let frame = 0;
      const draw = () => {
        frame = 0;
        renderer.render(scene, rig.camera);
      };
      const request = () => {
        if (!frame) frame = requestAnimationFrame(draw);
      };

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        rig.setAspect(w / h);
        rig.apply(store.get(), renderer);
        request();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      const off = store.subscribe(() => {
        rig.apply(store.get(), renderer);
        request();
      });

      // The first frame builds the shadow map and uploads textures; report after the second.
      let warm = requestAnimationFrame(() => {
        draw();
        warm = requestAnimationFrame(() => {
          draw();
          onReady?.();
        });
      });

      const lost = (e: Event) => {
        e.preventDefault();
        onUnavailable?.();
      };
      canvas.addEventListener("webglcontextlost", lost);

      return () => {
        off();
        observer.disconnect();
        cancelAnimationFrame(frame);
        cancelAnimationFrame(warm);
        canvas.removeEventListener("webglcontextlost", lost);
        rig.dispose();
        renderer.dispose();
        canvas.remove();
      };
    }
  }, [store, tier, captureDpr, onReady, onUnavailable]);

  // Decorative: the room has no interactive parts and is hidden from assistive technology.
  return <div ref={ref} aria-hidden="true" className={className} style={{ width: "100%", height: "100%" }} />;
}
