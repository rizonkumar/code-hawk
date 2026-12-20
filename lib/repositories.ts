import prisma from "./db";
import { deleteRepositoryVectors } from "@/module/ai/lib/rag";
import { deleteWebHooks } from "@/module/github/lib/github";

/** Repository connected to Caret, looked up by GitHub owner/name. */
export function findRepositoryByFullName(owner: string, name: string) {
  return prisma.repository.findFirst({ where: { owner, name } });
}

/** Repository owned by a user, or null (use for authorization checks). */
export function findUserRepository(userId: string, repositoryId: string) {
  return prisma.repository.findFirst({ where: { id: repositoryId, userId } });
}

/** Connected repositories with RAG index state, safe to send to the client. */
export async function listUserRepositories(userId: string) {
  const repositories = await prisma.repository.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      githubId: true,
      name: true,
      owner: true,
      fullName: true,
      url: true,
      description: true,
      language: true,
      indexStatus: true,
      indexedAt: true,
      indexedFiles: true,
      indexError: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { reviews: true } },
    },
  });

  return repositories.map(({ githubId, _count, ...repository }) => ({
    ...repository,
    // BigInt cannot cross the server action boundary.
    githubId: Number(githubId),
    reviewCount: _count.reviews,
  }));
}

export type ConnectedRepository = Awaited<
  ReturnType<typeof listUserRepositories>
>[number];

/**
 * Removes the webhook, the vectors and the database row. GitHub or Pinecone
 * failures are logged but don't block disconnecting (the repo may be gone).
 */
export async function disconnectUserRepository(repository: {
  id: string;
  owner: string;
  name: string;
}) {
  const cleanup = await Promise.allSettled([
    deleteWebHooks(repository.owner, repository.name),
    deleteRepositoryVectors(repository.id),
  ]);
  for (const result of cleanup) {
    if (result.status === "rejected") {
      console.error(
        `[repository] Cleanup failed for ${repository.owner}/${repository.name}:`,
        result.reason
      );
    }
  }
  await prisma.repository.delete({ where: { id: repository.id } });
}
