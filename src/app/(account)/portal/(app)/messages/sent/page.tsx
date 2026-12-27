import type { Metadata } from "next";
import { LocalTime } from "@/components/portal/LocalTime";
import { Empty, PortalPage, TextA } from "@/components/portal/ui";
import { mySentMessages } from "@/lib/portal/data";
import { requireViewer } from "@/lib/portal/session";

export const metadata: Metadata = { title: "Sent messages" };

export default async function SentMessagesPage() {
  const viewer = await requireViewer("/portal/messages/sent");
  const sent = await mySentMessages(viewer.id);
  return (
    <PortalPage title="Sent messages" lead={<p>What you&rsquo;ve written to our team, newest first.</p>}>
      {sent.length === 0 ? (
        <Empty>You haven&rsquo;t sent a message yet.</Empty>
      ) : (
        <ul className="divide-y divide-hairline border-y border-hairline">
          {sent.map((m) => (
            <li key={m.id} className="space-y-2 py-5">
              <p className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-[0.875rem] text-silver">
                <TextA href={`/portal/messages/${m.cases.reference}`} className="font-mono whitespace-nowrap">
                  {m.cases.reference}
                </TextA>
                <span>
                  <LocalTime iso={m.created_at} />, {m.read_at ? "read" : "not read yet"}
                </span>
              </p>
              <p className="max-w-(--measure-body) break-words whitespace-pre-wrap text-platinum">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
    </PortalPage>
  );
}
