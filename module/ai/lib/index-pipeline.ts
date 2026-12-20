import prisma from "@/lib/db";
import {
  getFileContents,
  getGithubAccessToken,
  listRepositoryFiles,
} from "@/module/github/lib/github";
import { INDEX_STATUS } from "./constants";
import { deleteRepositoryVectors, getRagAvailability, indexFiles } from "./rag";

/**
 * Repository indexing stages, run as Inngest steps. Secrets (API keys, GitHub
 * tokens) are resolved inside each stage and never returned, because step
 * outputs are persisted by Inngest.
 */

export const INDEX_BATCH_SIZE = 40;

export interface IndexJob {
  repositoryId: string;
  userId: string;
  owner: string;
  repo: string;
  ref: string;
  paths: string[];
}

async function setIndexState(
  repositoryId: string,
  data: Parameters<typeof prisma.repository.update>[0]["data"]
) {
  await prisma.repository.update({ where: { id: repositoryId }, data });
}

/** Stage 1: check RAG availability, clear old vectors and list files. */
export async function startIndexing(repositoryId: string): Promise<IndexJob | null> {
  const repository = await prisma.repository.findUniqueOrThrow({
    where: { id: repositoryId },
  });

  const rag = await getRagAvailability(repository.userId);
  if (!rag.enabled) {
    await setIndexState(repositoryId, {
      indexStatus: INDEX_STATUS.DISABLED,
      indexError: rag.reason,
    });
    return null;
  }

  await setIndexState(repositoryId, {
    indexStatus: INDEX_STATUS.INDEXING,
    indexError: null,
  });
  await deleteRepositoryVectors(repositoryId);

  const token = await getGithubAccessToken(repository.userId);
  const tree = await listRepositoryFiles(token, repository.owner, repository.name);

  return {
    repositoryId,
    userId: repository.userId,
    owner: repository.owner,
    repo: repository.name,
    ref: tree.ref,
    paths: tree.paths,
  };
}

/** Stage 2 (per batch): fetch, chunk, embed and upsert a slice of files. */
export async function indexBatch(job: IndexJob, paths: string[]): Promise<number> {
  const rag = await getRagAvailability(job.userId);
  if (!rag.enabled) throw new Error(rag.reason);

  const token = await getGithubAccessToken(job.userId);
  const files = await getFileContents(token, job.owner, job.repo, job.ref, paths);
  await indexFiles(job.repositoryId, files, rag.apiKey);
  return files.length;
}

/** Stage 3: mark the index ready. */
export async function finishIndexing(repositoryId: string, indexedFiles: number) {
  await setIndexState(repositoryId, {
    indexStatus: INDEX_STATUS.READY,
    indexedFiles,
    indexedAt: new Date(),
    indexError: null,
  });
}

export async function failIndexing(repositoryId: string, error: string) {
  try {
    await setIndexState(repositoryId, {
      indexStatus: INDEX_STATUS.FAILED,
      indexError: error,
    });
  } catch (updateError) {
    // The repository may have been disconnected while indexing.
    console.error(`[rag] Could not record index failure for ${repositoryId}:`, updateError);
  }
}
