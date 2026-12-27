import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmEmailForm } from "@/components/portal/AccountForms";
import { EntryPage } from "@/components/portal/EntryPage";
import { Loading, TextA } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Confirm your email" };

async function Confirm({ searchParams }: Pick<PageProps<"/portal/confirm-email">, "searchParams">) {
  const q = await searchParams;
  if (typeof q.token === "string") return <ConfirmEmailForm token={q.token} />;
  // Supabase's own email confirms the address before it sends people here.
  return (
    <div className="space-y-5">
      <p className="text-silver">
        {typeof q.code === "string"
          ? "Your email address is confirmed."
          : "This page needs the link from your confirmation email. If you've already used it, you can sign in."}
      </p>
      <TextA href="/portal/sign-in">Go to sign in</TextA>
    </div>
  );
}

export default function ConfirmEmailPage({ searchParams }: PageProps<"/portal/confirm-email">) {
  return (
    <EntryPage heading="Confirm your email" lead={<p>One press and your account is open. Then you can sign in.</p>}>
      <Suspense fallback={<Loading />}>
        <Confirm searchParams={searchParams} />
      </Suspense>
    </EntryPage>
  );
}
