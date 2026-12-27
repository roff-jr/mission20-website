import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RenderRoom } from "./RenderRoom";

export const metadata: Metadata = {
  title: "Room renderer",
  robots: { index: false, follow: false },
};

/**
 * Renders the room at an exact pixel size for `npm run render:stills`, and
 * for looking at any shot and lighting position by hand
 * (/render/room?shot=hero&light=1.5). Development and preview deployments
 * only, like /system.
 */
export default function RenderRoomPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <RenderRoom />;
}
