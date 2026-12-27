"use client";

import { PortalError } from "@/components/portal/PortalError";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  return <PortalError error={error} retry={retry} home={{ href: "/admin", label: "Go to the overview" }} />;
}
