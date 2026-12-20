"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/db";
import { findUserRepository } from "@/lib/repositories";
import { UserFacingError, authedAction } from "@/lib/session";
import { getGithubAccessToken, getPullRequest } from "@/module/github/lib/github";
import { REVIEW_TRIGGER } from "../lib/constants";
import { queueReview, type QueueReviewInput } from "../lib/review-queue";
import type { ActionResult } from "../types";

const REVIEWS_PATH = "/dashboard/reviews";

async function enqueueOrThrow(input: QueueReviewInput): Promise<{ reviewId: string }> {
  const result = await queueReview(input);
  revalidatePath(REVIEWS_PATH);
  if (!result.queued) throw new UserFacingError(result.error);
  return { reviewId: result.reviewId };
}

async function requestReviewForUser(
  userId: string,
  repositoryId: string,
  pullRequestNumber: number,
  trigger: QueueReviewInput["trigger"]
) {
  const repository = await findUserRepository(userId, repositoryId);
  if (!repository) throw new UserFacingError("Repository not found");

  const token = await getGithubAccessToken(userId);
  const pr = await getPullRequest(
    token,
    repository.owner,
    repository.name,
    pullRequestNumber
  );

  return enqueueOrThrow({
    repository,
    pullRequestNumber,
    title: pr.title,
    url: pr.url,
    headSha: pr.headSha,
    trigger,
  });
}

const requestSchema = z.object({
  repositoryId: z.string().min(1),
  pullRequestNumber: z.number().int().positive(),
});

/** Queues a review of any pull request in a connected repository. */
export async function requestReview(
  repositoryId: string,
  pullRequestNumber: number
): Promise<ActionResult<{ reviewId: string }>> {
  return authedAction(async (userId) => {
    const input = requestSchema.safeParse({ repositoryId, pullRequestNumber });
    if (!input.success) throw new UserFacingError("Invalid pull request");
    return requestReviewForUser(
      userId,
      input.data.repositoryId,
      input.data.pullRequestNumber,
      REVIEW_TRIGGER.MANUAL
    );
  }, "Review queued");
}

/** Reviews the same pull request again (as a new review record). */
export async function rerunReview(
  reviewId: string
): Promise<ActionResult<{ reviewId: string }>> {
  return authedAction(async (userId) => {
    const review = await prisma.review.findFirst({
      where: { id: reviewId, repository: { userId } },
      select: { repositoryId: true, pullRequestNumber: true },
    });
    if (!review) throw new UserFacingError("Review not found");
    return requestReviewForUser(
      userId,
      review.repositoryId,
      review.pullRequestNumber,
      REVIEW_TRIGGER.RERUN
    );
  }, "Review queued");
}
