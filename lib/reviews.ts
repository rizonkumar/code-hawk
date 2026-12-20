import prisma from "./db";
import { REVIEW_STATUS } from "@/module/ai/lib/constants";
import type { Prisma } from "./generated/prisma/client";
import type {
  IssueCounts,
  ReviewStatus,
  ReviewTrigger,
  ReviewVerdict,
  StructuredReview,
} from "@/module/ai/types";

/** Review fields safe to send to the client (no BigInt, repository summary only). */
export const reviewSelect = {
  id: true,
  repositoryId: true,
  pullRequestNumber: true,
  pullRequestTitle: true,
  pullRequestURL: true,
  review: true,
  status: true,
  trigger: true,
  provider: true,
  model: true,
  durationMs: true,
  verdict: true,
  issueCounts: true,
  headSha: true,
  error: true,
  createdAt: true,
  updatedAt: true,
  repository: {
    select: { id: true, name: true, owner: true, fullName: true, url: true },
  },
} satisfies Prisma.ReviewSelect;

export type ReviewRow = Prisma.ReviewGetPayload<{ select: typeof reviewSelect }>;

export type ReviewListItem = Omit<
  ReviewRow,
  "status" | "trigger" | "verdict" | "issueCounts"
> & {
  status: ReviewStatus;
  trigger: ReviewTrigger;
  verdict: ReviewVerdict | null;
  issueCounts: IssueCounts | null;
};

export type ReviewDetail = ReviewListItem & { result: StructuredReview | null };

/** Narrows DB strings/JSON to the contract types. */
export function toListItem(row: ReviewRow): ReviewListItem {
  return {
    ...row,
    status: row.status as ReviewStatus,
    trigger: row.trigger as ReviewTrigger,
    verdict: row.verdict as ReviewVerdict | null,
    issueCounts: row.issueCounts as IssueCounts | null,
  };
}

const EMPTY_COUNTS: IssueCounts = { critical: 0, major: 0, minor: 0, nit: 0 };
const RECENT_REVIEWS = 5;

export interface ReviewStats {
  totalReviews: number;
  reviewsByStatus: Record<ReviewStatus, number>;
  issueTotals: IssueCounts;
  recentReviews: ReviewListItem[];
}

function sumIssueCounts(rows: { issueCounts: unknown }[]): IssueCounts {
  const totals = { ...EMPTY_COUNTS };
  for (const { issueCounts } of rows) {
    const counts = issueCounts as Partial<IssueCounts> | null;
    for (const severity of Object.keys(totals) as (keyof IssueCounts)[]) {
      totals[severity] += counts?.[severity] ?? 0;
    }
  }
  return totals;
}

/** Review counts by status, issue totals (completed reviews) and latest reviews. */
export async function computeReviewStats(userId: string): Promise<ReviewStats> {
  const where = { repository: { userId } };
  const [grouped, completed, recent] = await Promise.all([
    prisma.review.groupBy({ by: ["status"], where, _count: { _all: true } }),
    prisma.review.findMany({
      where: { ...where, status: REVIEW_STATUS.COMPLETED },
      select: { issueCounts: true },
    }),
    prisma.review.findMany({
      where,
      select: reviewSelect,
      orderBy: { createdAt: "desc" },
      take: RECENT_REVIEWS,
    }),
  ]);

  const reviewsByStatus: Record<ReviewStatus, number> = {
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
  };
  for (const row of grouped) {
    if (row.status in reviewsByStatus) {
      reviewsByStatus[row.status as ReviewStatus] = row._count._all;
    }
  }

  return {
    totalReviews: grouped.reduce((sum, row) => sum + row._count._all, 0),
    reviewsByStatus,
    issueTotals: sumIssueCounts(completed),
    recentReviews: recent.map(toListItem),
  };
}
