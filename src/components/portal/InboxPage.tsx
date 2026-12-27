import type { ReactNode } from "react";
import { TextInput } from "@/components/form/controls";
import { Button } from "@/components/ui/Button";
import type { Conversation as ConversationRow } from "@/lib/portal/data";
import { cx } from "@/lib/cx";
import { ConversationList } from "./CaseViews";
import { TextA } from "./ui";

/** Finds a conversation by name or case number. A plain form, so it works before scripts load. */
export function InboxSearch({
  base,
  search,
  unread,
  label,
  hint,
}: {
  base: string;
  search?: string;
  unread?: boolean;
  label: string;
  /** Short enough for the narrow column. */
  hint: string;
}) {
  return (
    <form action={base} role="search" className="space-y-3">
      <div className="flex gap-3">
        <TextInput name="q" type="search" aria-label={label} placeholder={hint} defaultValue={search} maxLength={100} />
        <Button type="submit" variant="secondary" className="shrink-0">
          Search
        </Button>
      </div>
      {unread && <input type="hidden" name="unread" value="1" />}
      <p className="flex gap-6 text-[0.9375rem]">
        <TextA href={base} className={cx(!unread && "decoration-gold")}>
          All
        </TextA>
        <TextA href={`${base}?unread=1`} className={cx(unread && "decoration-gold")}>
          Unread
        </TextA>
      </p>
    </form>
  );
}

/**
 * The inbox: conversations on the left and the open one on the right. On
 * phones it's one or the other, with a way back.
 */
export function Inbox({
  base,
  side,
  items,
  current,
  search,
  unread,
  empty,
  children,
}: {
  base: string;
  side: "applicant" | "admin";
  items: ConversationRow[];
  current?: string;
  search?: string;
  unread?: boolean;
  empty: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
      <div className={cx("space-y-5", current && "max-xl:hidden")}>
        <InboxSearch
          base={base}
          search={search}
          unread={unread}
          label={side === "admin" ? "Applicant or case number" : "Case number or name"}
          hint={side === "admin" ? "Name or case" : "Case number"}
        />
        <ConversationList items={items} base={base} side={side} current={current} empty={empty} />
      </div>
      <div className={cx("min-w-0", !current && "max-xl:hidden")}>
        {children ?? (
          <div className="flex h-full min-h-72 items-center justify-center border border-dashed border-hairline-strong p-8 text-center text-silver">
            Choose a conversation to read it.
          </div>
        )}
      </div>
    </div>
  );
}
