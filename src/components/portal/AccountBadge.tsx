import { signOutAction } from "@/app/(account)/portal/sign-in/actions";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { accountRoutes } from "@/config/routes";
import { portalCopy } from "@/copy/portal";
import { getViewer } from "@/lib/family/session";

/** Who's signed in, with a way out. Reads the session, so it sits inside <Suspense>. */
export async function AccountBadge() {
  const viewer = await getViewer();
  if (!viewer) return null;
  return (
    <div className="space-y-3 border-t border-hairline pt-4 text-[0.875rem]">
      <p className="text-silver">
        {portalCopy.signedInAs}
        <span className="mt-1 block break-all text-platinum">{viewer.email}</span>
      </p>
      {viewer.isStaff && (
        <p className="flex flex-col gap-1">
          <TextLink href={accountRoutes.staff.path}>{accountRoutes.staff.metaTitle}</TextLink>
          <TextLink href={accountRoutes.portal.path}>{accountRoutes.portal.metaTitle}</TextLink>
        </p>
      )}
      <form action={signOutAction}>
        <Button type="submit" variant="quiet" size="sm">
          {portalCopy.signOut}
        </Button>
      </form>
    </div>
  );
}
