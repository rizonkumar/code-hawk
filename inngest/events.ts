import { eventType } from "inngest";
import { z } from "zod";

/** A Review row was created as "pending" and needs to be processed. */
export const reviewRequested = eventType("pr.review.requested", {
  schema: z.object({
    reviewId: z.string(),
    /** `<repositoryId>#<pullRequestNumber>`, used to serialize reviews per PR */
    pullRequestKey: z.string(),
  }),
});

/** A repository was connected (or re-index was requested). */
export const repositoryIndexRequested = eventType("repository.connected", {
  schema: z.object({
    repositoryId: z.string(),
  }),
});
