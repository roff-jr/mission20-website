import type { ReactNode } from "react";
import { PortalShell } from "@/components/portal/PortalShell";
import { applicantNav } from "@/config/routes";

export default function ApplicantLayout({ children }: { children: ReactNode }) {
  return (
    <PortalShell items={applicantNav} root="/portal" label="Applicant portal">
      {children}
    </PortalShell>
  );
}
