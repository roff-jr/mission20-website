"use client";

import { PortalError } from "@/components/portal/PortalError";

export default function ApplicantError({ error, retry }: { error: unknown; retry: () => void }) {
  return <PortalError error={error} retry={retry} home={{ href: "/portal", label: "Go to the dashboard" }} />;
}
