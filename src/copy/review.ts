/**
 * Interface copy goes through the same expert review as content files.
 * A copy deck is publishable only when every required role has approved it
 * (by a reviewer in content/reviewers.yaml). The launch gate enforces this.
 */
import type { ReviewRoleId } from "@/config/review";

export type CopyReview = {
  /** Deck name, for the launch gate report. */
  deck: string;
  requiredRoles: readonly ReviewRoleId[];
  approvals: ReadonlyArray<{ role: ReviewRoleId; reviewer: string; date: string }>;
};
