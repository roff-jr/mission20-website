"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ErrorSummary } from "@/components/form/choices";
import type { FormState } from "@/lib/portal/forms";
import { Notice } from "./Notice";

/**
 * Element ids of one form's fields. Next.js keeps the last few pages in the
 * document, hidden, so a plain id like "email" would exist twice and a label
 * could point at the hidden one.
 */
export function useFormIds(): (name: string) => string {
  const scope = useId();
  return useCallback((name: string) => `${scope}-${name}`, [scope]);
}

/**
 * Next.js keeps a page someone leaves, answers and all, and shows it again
 * when they return. This calls `reset` as they leave, while `when` holds.
 * (Not a key that differs between the server and the browser: that would
 * redraw the form while it loads and lose what was typed so far.)
 */
export function useResetOnLeave(when: boolean, reset: () => void) {
  const left = useEffectEvent(reset);
  useLayoutEffect(() => {
    if (when) return () => left();
  }, [when]);
}

/** Empties the forms inside when someone leaves the page. For passwords and one-off forms. */
export function Fresh({ children }: { children: ReactNode }) {
  const [round, setRound] = useState(0);
  useResetOnLeave(true, () => setRound((n) => n + 1));
  return <Fragment key={round}>{children}</Fragment>;
}

/**
 * What went wrong or right, above a form. After a failed submit it takes the
 * focus, so nobody has to hunt for the problem.
 */
export function FormFeedback({
  state,
  ids,
  children,
}: {
  state: FormState;
  ids: (name: string) => string;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status !== "idle") box.current?.focus();
  }, [state]);
  if (state.status === "idle") return null;
  const listed = Object.entries(state.errors ?? {}).map(([name, message]) => ({
    fieldId: ids(name),
    message,
  }));
  return (
    <div ref={box} tabIndex={-1} className="space-y-4 focus:outline-none">
      {state.message && (
        <Notice
          tone={state.status === "done" ? "info" : "attention"}
          live={state.status === "done" ? "status" : "alert"}
        >
          {state.message}
          {children}
        </Notice>
      )}
      {listed.length > 1 && <ErrorSummary errors={listed} />}
    </div>
  );
}
