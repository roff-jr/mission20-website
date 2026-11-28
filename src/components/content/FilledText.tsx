import { Fragment } from "react";
import { SuppliedText } from "@/components/ui/Placeholder";
import { company, type CompanyInfo } from "@/config/company";

/**
 * Text with {companyFact} tokens filled from src/config/company.ts. Unsupplied
 * facts render as visible placeholder tokens, never as invented values.
 */
export function FilledText({ text }: { text: string }) {
  const parts = text.split(/\{(\w+)\}/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 && part in company ? (
          <SuppliedText key={i} value={company[part as keyof CompanyInfo]} />
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
