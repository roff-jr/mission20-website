"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { markReadAction, sendMessageAction } from "@/app/(account)/message-actions";
import { Select, TextInput } from "@/components/form/controls";
import { controlClasses, Field } from "@/components/form/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { polling, portalLimits, type MessageKind } from "@/config/portal";
import { cx } from "@/lib/cx";
import type { MessageRow } from "@/lib/portal/data";
import { detectSensitive, sensitiveMessage } from "@/lib/sensitive";
import { useRefreshCounts } from "./Live";
import { LocalTime } from "./LocalTime";

type Side = "applicant" | "admin";
type News = { messages: MessageRow[]; readUpTo: number; status: string };

const kindLabel: Partial<Record<string, string>> = {
  update: "Update",
  "information-request": "More information needed",
};

/** Adds what's new without ever showing one message twice. */
function merge(current: MessageRow[], fresh: MessageRow[]): MessageRow[] {
  const known = new Set(current.map((m) => m.id));
  const added = fresh.filter((m) => !known.has(m.id));
  return added.length ? [...current, ...added].sort((a, b) => a.id - b.id) : current;
}

/**
 * One case's messages. Asks the site for news every few seconds while the
 * tab is in view, and marks what arrives as read because it's on screen.
 */
export function Conversation({
  reference,
  side,
  initial,
  status,
  otherName,
  documentsHref,
}: {
  reference: string;
  side: Side;
  initial: MessageRow[];
  status: string;
  /** Who the reader is talking to, for the empty state and the label. */
  otherName: string;
  documentsHref?: string;
}) {
  const router = useRouter();
  const refreshCounts = useRefreshCounts();
  const [seen, setMessages] = useState(initial);
  // The page may bring newer messages than the ones kept here, when someone comes back to it.
  const messages = useMemo(() => merge(seen, initial), [seen, initial]);
  const [readUpTo, setReadUpTo] = useState(() =>
    Math.max(0, ...initial.filter((m) => m.sender_kind === side && m.read_at).map((m) => m.id)),
  );
  // Where "New" goes. Fixed when the conversation opens, so it doesn't jump while you read.
  const [firstUnread] = useState(() => initial.find((m) => m.sender_kind !== side && !m.read_at)?.id);
  const log = useRef<HTMLDivElement>(null);
  const last = messages.at(-1)?.id ?? 0;
  const lastRef = useRef(last);
  const shownStatus = useRef(status);

  useEffect(() => {
    lastRef.current = last;
    const box = log.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [last]);

  const markRead = useCallback(() => {
    markReadAction(reference)
      .then(refreshCounts)
      .catch(() => {
        /* the next message or visit marks them */
      });
  }, [reference, refreshCounts]);

  useEffect(() => {
    if (initial.some((m) => m.sender_kind !== side && !m.read_at)) markRead();
    // Only when the conversation opens; later arrivals are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let stopped = false;
    async function ask() {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/live?case=${reference}&after=${lastRef.current}`, { cache: "no-store" });
        if (!res.ok || stopped) return;
        const news = (await res.json()) as News;
        setReadUpTo(news.readUpTo);
        if (news.messages.length) {
          setMessages((current) => merge(current, news.messages));
          if (news.messages.some((m) => m.sender_kind !== side)) markRead();
        }
        if (news.status !== shownStatus.current) {
          shownStatus.current = news.status;
          router.refresh();
        }
      } catch {
        /* offline for a moment */
      }
    }
    void ask();
    const timer = window.setInterval(ask, polling.conversationMs);
    document.addEventListener("visibilitychange", ask);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", ask);
    };
  }, [reference, side, markRead, router]);

  return (
    <div className="border border-hairline bg-ink">
      <div
        ref={log}
        role="log"
        aria-label={`Messages on case ${reference}`}
        tabIndex={0}
        className="max-h-[34rem] min-h-56 space-y-5 overflow-y-auto overscroll-contain px-4 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold md:px-6"
      >
        {messages.length === 0 && (
          <p className="py-10 text-center text-silver">
            No messages yet. {side === "applicant" ? "Write to our team below." : `Write to ${otherName} below.`}
          </p>
        )}
        {messages.map((m) => {
          const own = m.sender_kind === side;
          const label = kindLabel[m.kind];
          return (
            <div key={m.id}>
              {m.id === firstUnread && (
                <p className="type-label mb-5 flex items-center gap-4 text-gold">
                  <span aria-hidden="true" className="h-px flex-1 bg-hairline-strong" />
                  New
                  <span aria-hidden="true" className="h-px flex-1 bg-hairline-strong" />
                </p>
              )}
              <article className={cx("flex flex-col", own ? "items-end" : "items-start")}>
                <p className="mb-1.5 flex flex-wrap gap-x-3 text-[0.8125rem] text-silver">
                  <span className="font-semibold text-platinum">
                    {own ? (side === "admin" ? `${m.sender_name} (our team)` : "You") : m.sender_name}
                  </span>
                  <LocalTime iso={m.created_at} />
                </p>
                <div
                  className={cx(
                    "max-w-[min(100%,38rem)] border px-4 py-3",
                    own ? "border-hairline-strong bg-command" : "border-hairline bg-forest",
                    m.kind === "information-request" && "border-t-2 border-t-amber",
                    m.kind === "update" && "border-t-2 border-t-gold",
                  )}
                >
                  {label && (
                    <p
                      className={cx(
                        "mb-1.5 text-[0.8125rem] font-semibold",
                        m.kind === "information-request" ? "text-amber" : "text-gold",
                      )}
                    >
                      {label}
                    </p>
                  )}
                  <p className="break-words whitespace-pre-wrap text-platinum">{m.body}</p>
                </div>
                {own && (
                  <p className="mt-1.5 text-[0.8125rem] text-silver">
                    {m.read_at || m.id <= readUpTo ? "Read" : "Sent"}
                  </p>
                )}
              </article>
            </div>
          );
        })}
      </div>
      {status === "closed" ? (
        <p className="border-t border-hairline px-4 py-5 text-silver md:px-6">
          {side === "applicant"
            ? "This case is closed, so it doesn't take new messages. Everything here stays for you to read."
            : "This case is closed. Change its status to write again."}
        </p>
      ) : (
        <Composer
          reference={reference}
          side={side}
          documentsHref={documentsHref}
          onSent={(m) => {
            setMessages((current) => merge(current, [m]));
            if (side === "admin" && m.kind === "information-request") router.refresh();
          }}
        />
      )}
    </div>
  );
}

function Composer({
  reference,
  side,
  documentsHref,
  onSent,
}: {
  reference: string;
  side: Side;
  documentsHref?: string;
  onSent: (message: MessageRow) => void;
}) {
  const id = useId();
  const [body, setBody] = useState("");
  const [kind, setKind] = useState<MessageKind>("message");
  const [dueOn, setDueOn] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sensitive = detectSensitive(body);

  async function send() {
    if (sending) return;
    if (!body.trim()) return setError("Write a message first.");
    if (sensitive) return setError(sensitiveMessage[sensitive]);
    setSending(true);
    setError(null);
    try {
      const result = await sendMessageAction(reference, { body, kind, dueOn });
      if (result.status === "error") return setError(result.message);
      onSent(result.message);
      setBody("");
      setKind("message");
      setDueOn("");
    } catch {
      setError("That didn't send. Your text is still here, so please try again.");
    } finally {
      setSending(false);
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void send();
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
      noValidate
      className="space-y-4 border-t border-hairline bg-forest px-4 py-5 md:px-6"
    >
      {side === "admin" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Field id={`${id}-kind`} label="Send as" required>
            {(p) => (
              <Select {...p} value={kind} onChange={(e) => setKind(e.target.value as MessageKind)}>
                <option value="message">Message</option>
                <option value="update">Update on the application</option>
                <option value="information-request">Request for more information</option>
              </Select>
            )}
          </Field>
          {kind === "information-request" && (
            <Field id={`${id}-due`} label="Reply wanted by">
              {(p) => <TextInput {...p} type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />}
            </Field>
          )}
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor={`${id}-body`} className="text-[0.9375rem] font-semibold text-platinum">
          {side === "admin" ? "Message to the applicant" : "Message to our team"}
        </label>
        <textarea
          id={`${id}-body`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={onKeyDown}
          rows={3}
          maxLength={portalLimits.messageMax}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || sensitive ? `${id}-error` : undefined}
          className={cx(controlClasses, "min-h-28 resize-y py-3 leading-relaxed")}
        />
      </div>
      {(error || sensitive) && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-2 text-[0.875rem] text-amber">
          <Icon name="attention" size={18} className="mt-px shrink-0" />
          {sensitive ? sensitiveMessage[sensitive] : error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="sm" loading={sending} loadingLabel="Sending">
          Send
        </Button>
        {documentsHref && (
          <a
            href={documentsHref}
            className="text-[0.9375rem] text-silver underline decoration-hairline-emphasis underline-offset-4 hover:text-platinum"
          >
            Add a document
          </a>
        )}
      </div>
    </form>
  );
}
