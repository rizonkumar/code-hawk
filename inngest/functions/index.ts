import { indexRepository } from "./index-repository";
import { generateReview } from "./review";

export const functions = [generateReview, indexRepository];
