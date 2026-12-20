import type {
  RepositoryIndexStatus,
  ReviewStatus,
  ReviewTrigger,
} from "../types";

export const REVIEW_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
} as const satisfies Record<string, ReviewStatus>;

export const REVIEW_STATUSES = Object.values(REVIEW_STATUS);

export const REVIEW_TRIGGER = {
  WEBHOOK: "webhook",
  MANUAL: "manual",
  RERUN: "rerun",
} as const satisfies Record<string, ReviewTrigger>;

export const INDEX_STATUS = {
  IDLE: "idle",
  INDEXING: "indexing",
  READY: "ready",
  FAILED: "failed",
  DISABLED: "disabled",
} as const satisfies Record<string, RepositoryIndexStatus>;

