import { company } from "@/config/company";

/** Shown instead of a form when the server isn't connected to a database or can't send email. */
export function NotConnected() {
  return (
    <div className="space-y-5">
      <h2 className="type-h3">Accounts aren&rsquo;t open yet</h2>
      <p className="text-silver">
        We&rsquo;re still setting up the applicant portal on this site. Until it opens, please email us and leave out
        Social Security numbers, military ID numbers and documents.
      </p>
      <a
        href={`mailto:${company.email}`}
        className="inline-block font-semibold break-all text-gold no-underline hover:text-platinum"
      >
        {company.email}
      </a>
    </div>
  );
}
