import { Pinecone } from "@pinecone-database/pinecone";

/**
 * Pinecone is optional. When PINECONE_API_KEY is missing, RAG indexing and
 * retrieval are skipped and reviews run on the diff alone.
 *
 * The index must use the cosine metric and PINECONE_DIMENSION dimensions
 * (default 768, matching the Gemini embedding output size we request).
 */

const PINECONE_INDEX_NAME = process.env.PINECONE_INDEX || "caret";
export const EMBEDDING_DIMENSIONS = Number(
  process.env.PINECONE_DIMENSION || 768
);

let client: Pinecone | null = null;

export function isPineconeConfigured(): boolean {
  return Boolean(process.env.PINECONE_API_KEY);
}

function getClient(): Pinecone {
  if (!process.env.PINECONE_API_KEY) {
    throw new Error("PINECONE_API_KEY is not set");
  }
  client ??= new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  return client;
}

/** Each repository gets its own namespace so deleting a repo is one call. */
function repositoryNamespace(repositoryId: string): string {
  return `repo-${repositoryId}`;
}

export function getRepositoryIndex(repositoryId: string) {
  return getClient().index<CodeChunkMetadata>({
    name: PINECONE_INDEX_NAME,
    namespace: repositoryNamespace(repositoryId),
  });
}

export type CodeChunkMetadata = {
  path: string;
  chunk: number;
  content: string;
};
