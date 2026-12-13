"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import type { RoomCanvasProps } from "@/3d/RoomCanvas";
import { lightStates, positionOf, type LightState } from "@/3d/lighting";
import { shots, type ShotName } from "@/3d/shots";
import { stills, stillHeight, type StillId } from "@/3d/stills";
import { createJourneyStore, type JourneyStore } from "@/stores/journey";

type Job = { store: JourneyStore; width: number; height: number; dpr: number };

function readJob(): Job {
  const q = new URLSearchParams(window.location.search);
  const still = q.get("still") as StillId | null;
  const spec = still && still in stills ? stills[still] : null;
  const shot = (spec?.shot ?? q.get("shot") ?? "hero") as ShotName;
  const lightParam = spec?.light ?? q.get("light") ?? "before";
  const light = (lightStates as readonly string[]).includes(lightParam)
    ? positionOf(lightParam as LightState)
    : Number(lightParam) || 0;
  const width = Number(q.get("w")) || (spec ? spec.widths[spec.widths.length - 1] : window.innerWidth);
  const height = Number(q.get("h")) || (spec ? stillHeight(spec.id, width) : Math.round(width / shots[shot].aspect));
  const dpr = Number(q.get("ss")) || spec?.supersample || 1;
  return { store: createJourneyStore({ light, shot: { from: shot, to: shot, t: 0 } }), width, height, dpr };
}

export function RenderRoom() {
  const [job, setJob] = useState<Job | null>(null);
  const [Canvas, setCanvas] = useState<ComponentType<RoomCanvasProps> | null>(null);

  useEffect(() => {
    // Read the URL once on mount (this page is static, so the query is only known in the browser).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setJob(readJob());
    import("@/3d/RoomCanvas").then((mod) => setCanvas(() => mod.default));
  }, []);

  const onReady = useCallback(() => {
    document.documentElement.dataset.room = "ready";
  }, []);

  if (!job || !Canvas) return null;
  return (
    <div
      data-room-render=""
      className="fixed top-0 left-0 z-[1000] bg-obsidian"
      style={{ width: job.width, height: job.height }}
    >
      <Canvas store={job.store} tier="full" capture={{ dpr: job.dpr }} onReady={onReady} />
    </div>
  );
}
