import type { CopyReview } from "./review";
import { homeCopyReview } from "./home";

/** Every interface copy deck that needs expert review before launch. */
export const copyDecks: readonly CopyReview[] = [homeCopyReview];
