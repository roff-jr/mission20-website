import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AuthorizeForm } from "@/components/portal/AuthorizeForm";
import { categoryName } from "@/components/portal/CaseViews";
import { EntryPage } from "@/components/portal/EntryPage";
import { Facts, Loading } from "@/components/portal/ui";
import { business } from "@/config/business";
import { company } from "@/config/company";
import { authorizePage } from "@/copy/portal";
import { portalConfigured, visitorClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your authorization" };

const outcome: Record<string, { heading: string; body: string }> = {
  confirmed: {
    heading: "You agreed",
    body: "MISSION 20 can talk about your records with the person named above, on this case only.",
  },
  declined: {
    heading: "You said no",
    body: "MISSION 20 won't look at your records or speak to anyone for you. They can still give general information.",
  },
  withdrawn: {
    heading: "You took it back",
    body: "MISSION 20 no longer has your authorization, and the copies of your records on this case have been removed.",
  },
  expired: {
    heading: "This link has expired",
    body: "We treat that as a no. If you'd like to agree, ask the person who applied to have a new link sent.",
  },
  closed: { heading: "This case is closed", body: "There's nothing for you to answer." },
};

const List = ({ title, items }: { title: string; items: readonly string[] }): ReactNode => (
  <div>
    <h3 className="font-semibold text-platinum">{title}</h3>
    <ul className="mt-3 list-disc space-y-2 pl-5 text-[0.9375rem] text-silver">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  </div>
);

async function Request({ params }: Pick<PageProps<"/portal/authorize/[token]">, "params">) {
  const { token } = await params;
  const { data } =
    portalConfigured() && /^[0-9a-f]{64}$/.test(token)
      ? await visitorClient().rpc("authorization_details", { p_token: token })
      : { data: null };
  const request = data?.[0];
  if (!request)
    return <p className="text-silver">We couldn&rsquo;t find that request. Check that you opened the whole link.</p>;
  const done = outcome[request.state];
  return (
    <div className="space-y-8">
      <Facts
        items={[
          { label: "Who asked", value: `${request.applicant_name} (${request.relationship.toLowerCase()})` },
          { label: "For", value: request.member_name },
          { label: "What about", value: categoryName(request.assistance_type) },
          { label: "Case number", value: <span className="font-mono">{request.reference}</span> },
        ]}
      />
      {done && (
        <div role="status" className="border border-hairline border-t-2 border-t-gold bg-ink p-5">
          <h2 className="font-semibold text-platinum">{done.heading}</h2>
          <p className="mt-2 text-[0.9375rem] text-silver">{done.body}</p>
        </div>
      )}
      {request.state === "open" && (
        <>
          <List title="If you agree" items={authorizePage.agree} />
          <List title="What it doesn't do" items={authorizePage.limits} />
        </>
      )}
      {(request.state === "open" || request.state === "confirmed") && (
        <AuthorizeForm key={request.state} token={token} state={request.state} />
      )}
      <p className="border-t border-hairline pt-5 text-[0.875rem] text-silver">
        {business.independence.short} Questions: <span className="break-all">{company.email}</span>. If you didn&rsquo;t
        expect this, say no or ignore it.
      </p>
    </div>
  );
}

export default function AuthorizePage({ params }: PageProps<"/portal/authorize/[token]">) {
  return (
    <EntryPage
      heading="It's your decision"
      lead={
        <p>
          Someone asked MISSION 20 for help with your military retirement or benefits. We won&rsquo;t touch your records
          unless you say yes.
        </p>
      }
    >
      <Suspense fallback={<Loading />}>
        <Request params={params} />
      </Suspense>
    </EntryPage>
  );
}
