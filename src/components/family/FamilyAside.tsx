import { TextLink } from "@/components/ui/TextLink";
import { routes } from "@/config/routes";

/** The margin note on every family page: its category code and the way back to the hub. */
export function FamilyAside({ code }: { code?: string }) {
  return (
    <>
      {code && <p className="type-data text-silver">{code}</p>}
      <TextLink href={routes.family.path}>Family assistance</TextLink>
    </>
  );
}
