import { StatusRow } from "@/components/ui/Status";
import { reviewRoles } from "@/config/review";
import type { CopyReview } from "@/copy/review";

/** Which expert reviews a page's copy has (and hasn't) had. Never invents a reviewer. */
export function ReviewStatus({ review, heading = "Review status" }: { review: CopyReview; heading?: string }) {
  return (
    <section aria-labelledby="review-status" className="max-w-md">
      <h2 id="review-status" className="type-h3">
        {heading}
      </h2>
      <dl className="mt-6">
        {review.requiredRoles.map((role) => {
          const approval = review.approvals.find((a) => a.role === role);
          return (
            <StatusRow
              key={role}
              label={reviewRoles[role].label}
              state={approval ? "complete" : "pending"}
              status={approval ? "Approved" : "Pending review"}
            />
          );
        })}
      </dl>
    </section>
  );
}
