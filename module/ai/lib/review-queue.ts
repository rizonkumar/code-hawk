import prisma from "@/lib/db";
import { inngest } from "@/inngest/client";
import { reviewRequested } from "@/inngest/events";
import { canCreateReview } from "@/module/payment/lib/subscription";
import type { ReviewTrigger } from "../types";
import { REVIEW_STATUS } from "./constants";

export interface QueueReviewInput {
  repository: { id: string; userId: string };
  pullRequestNumber: number;
  title: string;
  url: string;
  headSha: string | null;
  trigger: ReviewTrigger;
}

export type QueueReviewResult =
  | { queued: true; reviewId: string }
  | { queued: false; reviewId: string; error: string };

const LIMIT_REACHED_MESSAGE =
  "Monthly review limit reached. Reviews resume at the start of next month.";

/**
 * Creates the Review row immediately (so the UI can show it) and hands the
 * work to Inngest. When the user is over their limit the row is stored as
 * "failed" with the reason; failed reviews never count toward usage.
 */
export async function queueReview(
  input: QueueReviewInput
): Promise<QueueReviewResult> {
  const allowed = await canCreateReview(input.repository.userId);

  const review = await prisma.review.create({
    data: {
      repositoryId: input.repository.id,
      pullRequestNumber: input.pullRequestNumber,
      pullRequestTitle: input.title,
      pullRequestURL: input.url,
      headSha: input.headSha,
      trigger: input.trigger,
      status: allowed ? REVIEW_STATUS.PENDING : REVIEW_STATUS.FAILED,
      error: allowed ? null : LIMIT_REACHED_MESSAGE,
    },
    select: { id: true },
  });

  if (!allowed) {
    return { queued: false, reviewId: review.id, error: LIMIT_REACHED_MESSAGE };
  }

  try {
    await inngest.send(reviewRequested.create({
        reviewId: review.id,
        pullRequestKey: `${input.repository.id}#${input.pullRequestNumber}`,
      }));
    return { queued: true, reviewId: review.id };
  } catch (error) {
    console.error("[review] Failed to enqueue review:", error);
    const message = "Could not queue the review. Is Inngest running?";
    await markReviewFailed(review.id, message);
    return { queued: false, reviewId: review.id, error: message };
  }
}

/** Marks a review failed. Never throws, so it is safe in error paths. */
export async function markReviewFailed(
  reviewId: string,
  error: string
): Promise<void> {
  try {
    await prisma.review.update({
      where: { id: reviewId },
      data: { status: REVIEW_STATUS.FAILED, error },
    });
  } catch (updateError) {
    console.error(`[review] Could not mark review ${reviewId} as failed:`, updateError);
  }
}
