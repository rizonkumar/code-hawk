import prisma from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import {
  getGithubAccessToken,
  getPullRequest,
  getPullRequestDiff,
  upsertReviewComment,
} from "@/module/github/lib/github";
import type {
  AiProviderId,
  IssueCounts,
  ReviewVerdict,
  StructuredReview,
} from "../types";
import { REVIEW_STATUS } from "./constants";
import { prepareDiff, type PreparedDiff } from "./diff";
import { generateReview } from "./generate";
import { getReviewModel, loadUserAiSettings } from "./model";
import { buildReviewPrompt } from "./prompt";
import { PROVIDERS } from "./providers";
import { retrieveContext } from "./rag";
import { renderReviewComment } from "./render";

/**
 * The review pipeline, split into independently retryable stages that the
 * Inngest function runs as steps. Every stage returns JSON-serializable data.
 */

/** Character budgets (~4 chars per token). Local models get far less context. */
const DIFF_BUDGET_CHARS = 160_000;
const LOCAL_DIFF_BUDGET_CHARS = 24_000;
const CONTEXT_QUERY_MAX_FILES = 30;

export interface ReviewJob {
  reviewId: string;
  userId: string;
  repositoryId: string;
  owner: string;
  repo: string;
  pullRequestNumber: number;
  startedAt: number;
}

export interface PreparedPullRequest {
  title: string;
  description: string;
  headSha: string;
  diff: PreparedDiff;
}

export interface CompletedReview {
  markdown: string;
  provider: AiProviderId;
  modelId: string;
  verdict: ReviewVerdict | null;
  issueCounts: IssueCounts;
  structured: StructuredReview | null;
}

/** Stage 1: move the review to "processing" and load what later stages need. */
export async function startReview(reviewId: string): Promise<ReviewJob> {
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { status: REVIEW_STATUS.PROCESSING, error: null },
    include: { repository: true },
  });
  return {
    reviewId,
    userId: review.repository.userId,
    repositoryId: review.repositoryId,
    owner: review.repository.owner,
    repo: review.repository.name,
    pullRequestNumber: review.pullRequestNumber,
    startedAt: Date.now(),
  };
}

/** Stage 2: fetch PR metadata and a diff trimmed to the model's budget. */
export async function fetchPullRequest(job: ReviewJob): Promise<PreparedPullRequest> {
  const token = await getGithubAccessToken(job.userId);
  const [details, rawDiff, settings] = await Promise.all([
    getPullRequest(token, job.owner, job.repo, job.pullRequestNumber),
    getPullRequestDiff(token, job.owner, job.repo, job.pullRequestNumber),
    loadUserAiSettings(job.userId),
  ]);

  const budget =
    settings.provider === "ollama" ? LOCAL_DIFF_BUDGET_CHARS : DIFF_BUDGET_CHARS;
  const diff = prepareDiff(rawDiff, budget);
  if (!diff.diff.trim()) {
    throw new Error("This pull request has no reviewable changes");
  }

  await prisma.review.update({
    where: { id: job.reviewId },
    data: { pullRequestTitle: details.title, headSha: details.headSha },
  });

  return {
    title: details.title,
    description: details.description,
    headSha: details.headSha,
    diff,
  };
}

/** Stage 3: related code from the repository index (empty when RAG is off). */
export function fetchContext(job: ReviewJob, pr: PreparedPullRequest) {
  const query = [
    pr.title,
    pr.description,
    pr.diff.files.slice(0, CONTEXT_QUERY_MAX_FILES).join("\n"),
  ].join("\n");
  return retrieveContext(job.userId, job.repositoryId, query);
}

/** Stage 4: run the model and render the comment. */
export async function runReviewModel(
  job: ReviewJob,
  pr: PreparedPullRequest,
  context: string[]
): Promise<CompletedReview> {
  const reviewModel = await getReviewModel(job.userId);
  const prompt = buildReviewPrompt({
    title: pr.title,
    description: pr.description,
    diff: pr.diff,
    context,
    customInstructions: reviewModel.customInstructions,
  });

  const generated = await generateReview(reviewModel.model, prompt);
  const markdown = renderReviewComment(generated, {
    providerName: PROVIDERS[reviewModel.provider].name,
    modelId: reviewModel.modelId,
    headSha: pr.headSha,
    diff: pr.diff,
    fallbackReason: reviewModel.fallbackReason,
  });

  return {
    markdown,
    provider: reviewModel.provider,
    modelId: reviewModel.modelId,
    verdict: generated.verdict,
    issueCounts: generated.issueCounts,
    structured: generated.kind === "structured" ? generated.review : null,
  };
}

/** Stage 5: post or update the PR comment. */
export async function publishReview(job: ReviewJob, review: CompletedReview) {
  const token = await getGithubAccessToken(job.userId);
  return upsertReviewComment(
    token,
    job.owner,
    job.repo,
    job.pullRequestNumber,
    review.markdown
  );
}

/** Structured output is plain JSON data; Prisma just needs it typed as such. */
const toJson = (value: StructuredReview | null) =>
  value ? (value as unknown as Prisma.InputJsonValue) : Prisma.DbNull;

/** Stage 6: persist the result. */
export async function completeReview(job: ReviewJob, review: CompletedReview) {
  await prisma.review.update({
    where: { id: job.reviewId },
    data: {
      status: REVIEW_STATUS.COMPLETED,
      review: review.markdown,
      provider: review.provider,
      model: review.modelId,
      verdict: review.verdict,
      issueCounts: { ...review.issueCounts },
      result: toJson(review.structured),
      durationMs: Date.now() - job.startedAt,
      error: null,
    },
  });
}
