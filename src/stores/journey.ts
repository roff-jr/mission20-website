import { positionOf, type LightState } from "@/3d/lighting";
import type { ShotName } from "@/3d/shots";

/**
 * Where the visitor is in the journey, as far as the room is concerned:
 * a lighting position (0 before … 3 daylight) and a camera move between two
 * shots. Phase 05's scroll system writes it; the scene reads it outside
 * React's render cycle, so scrolling never re-renders the page.
 */
export type Journey = {
  light: number;
  shot: { from: ShotName; to: ShotName; t: number };
};

type Listener = () => void;

export function createJourneyStore(initial: Journey) {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch: Partial<Journey>) {
      const next = { ...state, ...patch };
      const same =
        next.light === state.light &&
        next.shot.from === state.shot.from &&
        next.shot.to === state.shot.to &&
        next.shot.t === state.shot.t;
      if (same) return;
      state = next;
      listeners.forEach((l) => l());
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type JourneyStore = ReturnType<typeof createJourneyStore>;

export const journeyAt = (light: LightState, shot: ShotName): Journey => ({
  light: positionOf(light),
  shot: { from: shot, to: shot, t: 0 },
});
