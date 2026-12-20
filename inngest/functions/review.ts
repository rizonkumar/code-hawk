import { inngest } from "../client";
import { reviewRequested } from "../events";
import { markReviewFailed } from "@/module/ai/lib/review-queue";
import {
  completeReview,
  fetchContext,
  fetchPullRequest,
  publishReview,
  runReviewModel,
  startReview,
} from "@/module/ai/lib/review-pipeline";

const MAX_CONCURRENT_REVIEWS = 5;

export const generateReview = inngest.createFunction(
  {
    id: "generate-review",
    name: "Generate pull request review",
    triggers: [reviewRequested],
    retries: 2,
    concurrency: [
      { limit: MAX_CONCURRENT_REVIEWS },
      // One review per PR at a time so comment updates land in order.
      { limit: 1, key: "event.data.pullRequestKey" },
    ],
    onFailure: async ({ event, error }) => {
      await markReviewFailed(event.data.event.data.reviewId, error.message);
    },
  },
  async ({ event, step }) => {
    const job = await step.run("start-review", () =>
      startReview(event.data.reviewId)
    );
    const pr = await step.run("fetch-pull-request", () => fetchPullRequest(job));
    const context = await step.run("retrieve-context", () =>
      fetchContext(job, pr)
    );
    const review = await step.run("generate-review", () =>
      runReviewModel(job, pr, context)
    );
    const comment = await step.run("post-comment", () =>
      publishReview(job, review)
    );
    await step.run("save-review", () => completeReview(job, review));

    return { reviewId: job.reviewId, commentUrl: comment.url };
  }
);
