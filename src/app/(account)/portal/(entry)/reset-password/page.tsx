import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/portal/AccountForms";
import { EntryPage } from "@/components/portal/EntryPage";
import { Loading, TextA } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Set a new password" };

async function Reset({ searchParams }: Pick<PageProps<"/portal/reset-password">, "searchParams">) {
  const q = await searchParams;
  const token = typeof q.token === "string" ? q.token : undefined;
  const code = typeof q.code === "string" ? q.code : undefined;
  if (token || code) return <ResetPasswordForm token={token} code={code} />;
  return (
    <div className="space-y-5">
      <p className="text-silver">This page needs the link from your reset email.</p>
      <TextA href="/portal/forgot-password">Ask for a new link</TextA>
    </div>
  );
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/portal/reset-password">) {
  return (
    <EntryPage
      heading="Set a new password"
      lead={<p>Saving it signs out every device that&rsquo;s using your account now.</p>}
    >
      <Suspense fallback={<Loading />}>
        <Reset searchParams={searchParams} />
      </Suspense>
    </EntryPage>
  );
}
