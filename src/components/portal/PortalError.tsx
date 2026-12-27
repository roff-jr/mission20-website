"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { company } from "@/config/company";

/**
 * Shown inside the portal when a page can't load, most often because the
 * database didn't answer. The menu stays, so people can go somewhere else.
 */
export function PortalError({
  error,
  retry,
  home,
}: {
  error: unknown;
  retry: () => void;
  home: { href: string; label: string };
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="max-w-(--measure-body) space-y-6">
      <h1 className="type-h2">We couldn&rsquo;t load this page</h1>
      <p className="text-silver">
        Nothing you sent before is lost. Try again in a moment. If it keeps happening, write to {company.email}.
      </p>
      <div className="flex flex-wrap gap-4">
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
        <ButtonLink href={home.href} variant="secondary">
          {home.label}
        </ButtonLink>
      </div>
    </div>
  );
}
