import { inngest } from "../client";
import { repositoryIndexRequested } from "../events";
import {
  INDEX_BATCH_SIZE,
  failIndexing,
  finishIndexing,
  indexBatch,
  startIndexing,
} from "@/module/ai/lib/index-pipeline";

export const indexRepository = inngest.createFunction(
  {
    id: "index-repository",
    name: "Index repository for RAG",
    triggers: [repositoryIndexRequested],
    retries: 2,
    // One run per repository; a re-index request waits for the current run.
    concurrency: { limit: 1, key: "event.data.repositoryId" },
    onFailure: async ({ event, error }) => {
      await failIndexing(event.data.event.data.repositoryId, error.message);
    },
  },
  async ({ event, step }) => {
    const { repositoryId } = event.data;
    const job = await step.run("start-indexing", () => startIndexing(repositoryId));
    if (!job) return { repositoryId, skipped: true };

    let indexedFiles = 0;
    for (let start = 0; start < job.paths.length; start += INDEX_BATCH_SIZE) {
      const paths = job.paths.slice(start, start + INDEX_BATCH_SIZE);
      indexedFiles += await step.run(`index-batch-${start / INDEX_BATCH_SIZE}`, () =>
        indexBatch(job, paths)
      );
    }

    await step.run("finish-indexing", () => finishIndexing(repositoryId, indexedFiles));
    return { repositoryId, indexedFiles };
  }
);
