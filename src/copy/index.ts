import { consultancyCopyReview } from "./consultancy";
import { legalCopyReview } from "./legal";
import { portalCopyReview } from "./portal";
import type { CopyReview } from "./review";

/** Every piece of site wording that needs expert review before launch. */
export const copyDecks: readonly CopyReview[] = [consultancyCopyReview, portalCopyReview, legalCopyReview];
