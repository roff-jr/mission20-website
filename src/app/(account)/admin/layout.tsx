import type { ReactNode } from "react";
import { PortalShell } from "@/components/portal/PortalShell";
import { adminNav } from "@/config/routes";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PortalShell items={adminNav} root="/admin" label="Administration">
      {children}
    </PortalShell>
  );
}
