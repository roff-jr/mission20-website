import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { portalCopy } from "@/copy/portal";
import { Notice } from "./Notice";

/** Shown in place of the portal until Supabase is configured. Never pretends to work. */
export function NotConnected() {
  return (
    <Notice tone="attention" live="none" className="max-w-2xl space-y-4">
      <h2 className="type-h3">{portalCopy.notConnected.heading}</h2>
      <p className="text-silver">{portalCopy.notConnected.body}</p>
      <ButtonLink href={routes.contact.path} variant="secondary">
        {portalCopy.notConnected.cta}
      </ButtonLink>
    </Notice>
  );
}
