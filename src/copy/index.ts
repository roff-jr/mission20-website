import type { CopyReview } from "./review";
import { calculatorCopyReview } from "./calculator";
import { familyCopyReview } from "./family";
import { homeCopyReview } from "./home";
import { legalCopyReview } from "./legal";
import { pagesCopyReview } from "./pages";
import { portalCopyReview } from "./portal";

/** Every interface copy deck that needs expert review before launch. */
export const copyDecks: readonly CopyReview[] = [
  homeCopyReview,
  calculatorCopyReview,
  pagesCopyReview,
  legalCopyReview,
  familyCopyReview,
  portalCopyReview,
];
