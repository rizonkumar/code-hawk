/**
 * Review types for the UI. The server shapes (lib/reviews) are already
 * narrowed to the AI contract, so components use them directly.
 */
export type { ReviewDetail, ReviewListItem } from "@/lib/reviews";
export type {
  IssueCounts,
  ReviewIssue,
  ReviewStatus,
  ReviewVerdict,
  StructuredReview,
} from "@/module/ai/types";

import type { ReviewStatus } from "@/module/ai/types";

export interface ReviewFilters {
  status?: ReviewStatus | "all";
  repositoryId?: string;
  search?: string;
}

export const isActiveStatus = (status: ReviewStatus) =>
  status === "pending" || status === "processing";
