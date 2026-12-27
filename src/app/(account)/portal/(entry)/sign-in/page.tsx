import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/portal/AccountForms";
import { EntryPage } from "@/components/portal/EntryPage";
import { NotConnected } from "@/components/portal/NotConnected";
import { Loading } from "@/components/portal/ui";
import { safeNext } from "@/lib/portal/paths";
import { portalConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in" };

async function Form({ searchParams }: Pick<PageProps<"/portal/sign-in">, "searchParams">) {
  const q = await searchParams;
  const notice = q.confirmed
    ? "Your email is confirmed. Sign in to start."
    : q.password
      ? "Your new password is saved. Sign in with it."
      : q["signed-out"]
        ? "You're signed out."
        : undefined;
  return <SignInForm next={safeNext(q.next)} notice={notice} />;
}

export default function SignInPage({ searchParams }: PageProps<"/portal/sign-in">) {
  return (
    <EntryPage
      heading="Sign in"
      lead={<p>Your applications, messages and documents are here.</p>}
      points={["Only you and the MISSION 20 team working on your case can open them"]}
    >
      {portalConfigured() ? (
        <Suspense fallback={<Loading />}>
          <Form searchParams={searchParams} />
        </Suspense>
      ) : (
        <NotConnected />
      )}
    </EntryPage>
  );
}
