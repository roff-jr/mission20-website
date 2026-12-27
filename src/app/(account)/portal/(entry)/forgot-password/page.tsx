import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/portal/AccountForms";
import { EntryPage } from "@/components/portal/EntryPage";
import { NotConnected } from "@/components/portal/NotConnected";
import { accountMail } from "@/lib/portal/accounts";

export const metadata: Metadata = { title: "Forgot your password" };

export default function ForgotPasswordPage() {
  const mail = accountMail();
  return (
    <EntryPage heading="Forgot your password?" lead={<p>Enter your email address and we&rsquo;ll send you a link.</p>}>
      {mail === "closed" ? <NotConnected /> : <ForgotPasswordForm teamOnly={mail === "team-only"} />}
    </EntryPage>
  );
}
