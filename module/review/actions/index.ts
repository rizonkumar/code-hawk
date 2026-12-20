"use server";

import { z } from "zod";
import prisma from "@/lib/db";
import { authedAction, requireUserId, UserFacingError } from "@/lib/session";
import { REVIEW_STATUSES } from "@/module/ai/lib/constants";
import {
  reviewSelect,
  toListItem,
  type ReviewDetail,
  type ReviewListItem,
} from "@/lib/reviews";
import type { ActionResult, ReviewStatus, StructuredReview } from "@/module/ai/types";

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

const filterSchema = z
  .object({
    status: z.enum(REVIEW_STATUSES).optional(),
    repositoryId: z.string().min(1).optional(),
    take: z.number().int().positive().max(MAX_PAGE_SIZE).optional(),
  })
  .optional();

export interface ReviewFilters {
  status?: ReviewStatus;
  repositoryId?: string;
  take?: number;
}

/** Latest reviews for the signed-in user, optionally filtered. */
export const getReviews = async (filters?: ReviewFilters): Promise<ReviewListItem[]> => {
  const userId = await requireUserId();
  const parsed = filterSchema.parse(filters);

  const rows = await prisma.review.findMany({
    where: {
      repository: { userId },
      status: parsed?.status,
      repositoryId: parsed?.repositoryId,
    },
    select: reviewSelect,
    orderBy: { createdAt: "desc" },
    take: parsed?.take ?? DEFAULT_PAGE_SIZE,
  });
  return rows.map(toListItem);
};

/** One review with its structured result, if it belongs to the signed-in user. */
export async function getReviewById(reviewId: string): Promise<ActionResult<ReviewDetail>> {
  return authedAction(async (userId) => {
    const row = await prisma.review.findFirst({
      where: { id: reviewId, repository: { userId } },
      select: { ...reviewSelect, result: true },
    });
    if (!row) throw new UserFacingError("Review not found");
    const { result, ...rest } = row;
    return { ...toListItem(rest), result: result as StructuredReview | null };
  });
}
