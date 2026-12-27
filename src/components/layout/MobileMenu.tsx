"use client";

import Link from "next/link";
import type { Route } from "next";
import { portalEntry } from "@/config/routes";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SuppliedText } from "@/components/ui/Placeholder";
import type { Supplied } from "@/lib/placeholder";
import { cx } from "@/lib/cx";
import type { NavItem } from "./HeaderBar";

const CLOSE_MS = 240; // --duration-ui

/**
 * Full-screen menu below the nav breakpoint. A native modal <dialog>: the
 * browser traps focus, makes the page behind inert and handles Escape. It
 * opens like a drawer, from the hairline under the bar. Solid obsidian, not
 * glass: one glass surface on screen at a time.
 */
export function MobileMenu({
  open,
  onClose,
  pathname,
  nav,
  secondary,
  cta,
  independence,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  nav: NavItem[];
  secondary: NavItem[];
  cta: NavItem;
  independence: string;
  contact: { phone: Supplied<string>; email: Supplied<string> };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"open" | "closed">("closed");

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      document.documentElement.style.overflow = "hidden";
      requestAnimationFrame(() => setState("open"));
    }
    if (!open && el.open) {
      setState("closed");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t = window.setTimeout(
        () => {
          el.close();
          document.documentElement.style.overflow = "";
        },
        reduce ? 0 : CLOSE_MS,
      );
      return () => window.clearTimeout(t);
    }
  }, [open]);

  // Escape: animate closed instead of the browser's instant close.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    el.addEventListener("cancel", onCancel);
    return () => el.removeEventListener("cancel", onCancel);
  }, [onClose]);

  // Navigating closes the menu.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (pathname !== lastPath.current && open) onClose();
    lastPath.current = pathname;
  }, [pathname, open, onClose]);

  const linkClass = (current: boolean) =>
    cx(
      "relative block py-2.5 no-underline transition-colors duration-(--duration-micro)",
      current
        ? "text-platinum before:absolute before:top-3 before:bottom-3 before:-left-5 before:w-px before:bg-gold"
        : "text-platinum/90 hover:text-platinum",
    );

  return (
    <dialog
      ref={dialog}
      aria-label="Menu"
      className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-platinum backdrop:bg-transparent"
    >
      <div
        data-state={state}
        data-origin="top"
        className="opening opening-ui flex h-full flex-col overflow-y-auto bg-obsidian"
      >
        <div className="page-grid items-center border-b border-hairline py-3">
          <Link
            href="/"
            onClick={onClose}
            aria-label="MISSION 20, home"
            className="col-span-2 text-platinum md:col-span-5"
          >
            <Logo height={20} title="" />
          </Link>
          <div className="col-span-2 flex justify-end md:col-span-5">
            <button
              type="button"
              onClick={onClose}
              className="-mr-2 inline-flex min-h-11 items-center gap-2.5 px-2 text-[0.875rem] font-semibold text-platinum"
            >
              Close
              <Icon name="close" size={20} />
            </button>
          </div>
        </div>

        <nav aria-label="Menu" className="page-grid flex-1 content-start gap-y-10 pt-10 pb-8">
          <ul className="col-span-full md:col-span-7">
            {nav.map((item) => {
              const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href} className="type-h3">
                  <Link
                    href={item.href as Route}
                    prefetch={item.href === portalEntry.path ? false : undefined}
                    onClick={onClose}
                    aria-current={current ? "page" : undefined}
                    className={linkClass(current)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="col-span-full flex flex-wrap gap-x-8 gap-y-3 md:col-span-7">
            {secondary.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href as Route}
                  prefetch={item.href === portalEntry.path ? false : undefined}
                  onClick={onClose}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="text-silver no-underline hover:text-platinum aria-[current=page]:text-platinum"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="page-grid gap-y-6 border-t border-hairline pt-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="col-span-full md:col-span-6">
            <ButtonLink href={cta.href} fullWidth onClick={onClose}>
              {cta.label}
            </ButtonLink>
          </div>
          <div className="col-span-full space-y-1 text-[0.875rem] text-silver md:col-span-4 md:col-start-7">
            <p>
              <SuppliedText value={contact.phone} />
            </p>
            <p>
              <SuppliedText value={contact.email} />
            </p>
          </div>
          <p className="col-span-full text-[0.8125rem] leading-relaxed text-silver">{independence}</p>
        </div>
      </div>
    </dialog>
  );
}
