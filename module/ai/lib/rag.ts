import { createHash } from "node:crypto";
import { embed, embedMany } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import {
  EMBEDDING_DIMENSIONS,
  getRepositoryIndex,
  isPineconeConfigured,
  type CodeChunkMetadata,
} from "@/lib/pinecone";
import { getEmbeddingApiKey } from "./model";

/**
 * Retrieval-augmented context for reviews.
 *
 * Embeddings use Gemini (`gemini-embedding-2`, truncated to
 * PINECONE_DIMENSION dims), so RAG needs both PINECONE_API_KEY and a Google
 * key (the user's saved key or GOOGLE_GENERATIVE_AI_API_KEY). Without either,
 * indexing and retrieval are skipped and reviews use the diff alone.
 */

const EMBEDDING_MODEL = "gemini-embedding-2";
const CHUNK_SIZE = 1_500;
const CHUNK_OVERLAP = 200;
const UPSERT_BATCH = 100;

export type RagAvailability =
  | { enabled: true; apiKey: string }
  | { enabled: false; reason: string };

export async function getRagAvailability(userId: string): Promise<RagAvailability> {
  if (!isPineconeConfigured()) {
    return { enabled: false, reason: "PINECONE_API_KEY is not set" };
  }
  const apiKey = await getEmbeddingApiKey(userId);
  if (!apiKey) {
    return {
      enabled: false,
      reason: "A Google Gemini key is required for code embeddings",
    };
  }
  return { enabled: true, apiKey };
}

function embeddingModel(apiKey: string) {
  return createGoogleGenerativeAI({ apiKey }).embedding(EMBEDDING_MODEL);
}

const embeddingOptions = {
  google: { outputDimensionality: EMBEDDING_DIMENSIONS },
};

/** Splits text into ~CHUNK_SIZE character windows, preferring line breaks. */
function chunkText(text: string): string[] {
  if (text.length <= CHUNK_SIZE) return [text];

  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length);
    if (end < text.length) {
      const newline = text.lastIndexOf("\n", end);
      if (newline > start + CHUNK_SIZE / 2) end = newline;
    }
    chunks.push(text.slice(start, end));
    if (end >= text.length) break;
    start = Math.max(end - CHUNK_OVERLAP, start + 1);
  }
  return chunks;
}

const vectorId = (path: string, chunk: number) =>
  `${createHash("sha1").update(path).digest("hex").slice(0, 20)}-${chunk}`;

/** Removes every vector for a repository. Safe to call when nothing is indexed. */
export async function deleteRepositoryVectors(repositoryId: string): Promise<void> {
  if (!isPineconeConfigured()) return;
  try {
    await getRepositoryIndex(repositoryId).deleteAll();
  } catch (error) {
    // A namespace that was never written to returns 404; nothing to delete.
    const message = error instanceof Error ? error.message : String(error);
    if (!/404|not\s*found/i.test(message)) throw error;
  }
}

/** Chunks, embeds and upserts files. Returns the number of chunks stored. */
export async function indexFiles(
  repositoryId: string,
  files: { path: string; content: string }[],
  apiKey: string
): Promise<number> {
  const chunks = files.flatMap((file) =>
    chunkText(file.content).map((content, chunk) => ({
      path: file.path,
      chunk,
      content,
    }))
  );
  if (chunks.length === 0) return 0;

  const { embeddings } = await embedMany({
    model: embeddingModel(apiKey),
    values: chunks.map((c) => `File: ${c.path}\n\n${c.content}`),
    providerOptions: embeddingOptions,
    maxParallelCalls: 2,
  });

  const index = getRepositoryIndex(repositoryId);
  const records = chunks.map((c, i) => ({
    id: vectorId(c.path, c.chunk),
    values: embeddings[i],
    metadata: { path: c.path, chunk: c.chunk, content: c.content } satisfies CodeChunkMetadata,
  }));

  for (let i = 0; i < records.length; i += UPSERT_BATCH) {
    await index.upsert({ records: records.slice(i, i + UPSERT_BATCH) });
  }
  return records.length;
}

/**
 * Finds code related to a pull request. Never throws: retrieval problems
 * degrade to an empty context rather than failing the review.
 */
export async function retrieveContext(
  userId: string,
  repositoryId: string,
  query: string,
  topK = 6
): Promise<string[]> {
  const rag = await getRagAvailability(userId);
  if (!rag.enabled) return [];

  try {
    const { embedding } = await embed({
      model: embeddingModel(rag.apiKey),
      value: query.slice(0, 8_000),
      providerOptions: embeddingOptions,
    });
    const results = await getRepositoryIndex(repositoryId).query({
      vector: embedding,
      topK,
      includeMetadata: true,
    });
    return results.matches
      .map((match) =>
        match.metadata ? `// ${match.metadata.path}\n${match.metadata.content}` : null
      )
      .filter((chunk): chunk is string => Boolean(chunk));
  } catch (error) {
    console.error("[rag] Context retrieval failed; continuing without it:", error);
    return [];
  }
}
