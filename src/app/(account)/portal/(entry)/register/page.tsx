import type { Metadata } from "next";
import { RegisterForm } from "@/components/portal/AccountForms";
import { EntryPage } from "@/components/portal/EntryPage";
import { NotConnected } from "@/components/portal/NotConnected";
import { accountMail } from "@/lib/portal/accounts";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  const mail = accountMail();
  return (
    <EntryPage
      heading="Create your account"
      lead={
        <p>
          One account holds your applications, your case messages and your documents. Opening one costs nothing and
          doesn&rsquo;t start any military process.
        </p>
      }
      points={[
        "Apply for yourself or for someone in your family",
        "Write to our team and read their replies in one place",
        "See what stage each case has reached",
      ]}
    >
      {mail === "closed" ? <NotConnected /> : <RegisterForm teamOnly={mail === "team-only"} />}
    </EntryPage>
  );
}
