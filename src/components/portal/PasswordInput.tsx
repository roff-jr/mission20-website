"use client";

import { useState, type ComponentProps } from "react";
import { controlClasses, type ControlProps } from "@/components/form/Field";
import { cx } from "@/lib/cx";

/** A password box with a button to see what you typed. */
export function PasswordInput({ className, ...props }: ComponentProps<"input"> & Partial<ControlProps>) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input type={shown ? "text" : "password"} className={cx(controlClasses, "pr-20", className)} {...props} />
      <button
        type="button"
        onClick={() => setShown(!shown)}
        aria-label={shown ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 px-4 text-[0.875rem] font-semibold text-silver hover:text-platinum focus-visible:outline-2 focus-visible:outline-gold"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}
