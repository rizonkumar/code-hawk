"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/db";
import { inngest } from "@/inngest/client";
import { repositoryIndexRequested } from "@/inngest/events";
import {
  findUserRepository,
  listUserRepositories,
  type ConnectedRepository,
} from "@/lib/repositories";
import { UserFacingError, authedAction } from "@/lib/session";
import { INDEX_STATUS } from "@/module/ai/lib/constants";
import type { ActionResult } from "@/module/ai/types";
import { createWebHooks, getUserRepositories } from "@/module/github/lib/github";
import { canConnectRepository } from "@/module/payment/lib/subscription";

const REPOSITORY_PATH = "/dashboard/repository";
const MAX_PER_PAGE = 100;

async function listGithubRepositories(userId: string, page: number, perPage: number) {
  const [githubRepositories, connected] = await Promise.all([
    getUserRepositories(page, Math.min(perPage, MAX_PER_PAGE)),
    prisma.repository.findMany({ where: { userId }, select: { githubId: true } }),
  ]);
  const connectedIds = new Set(connected.map((r) => Number(r.githubId)));

  return githubRepositories.map((repository) => ({
    ...repository,
    id: Number(repository.id),
    isConnected: connectedIds.has(Number(repository.id)),
  }));
}

export type GithubRepositoryItem = Awaited<ReturnType<typeof listGithubRepositories>>[number];

/** GitHub repositories of the signed-in user, flagged when already connected. */
export async function fetchUserRepositories(
  page: number = 1,
  perPage: number = 10
): Promise<ActionResult<GithubRepositoryItem[]>> {
  return authedAction(async (userId) => {
    try {
      return await listGithubRepositories(userId, page, perPage);
    } catch (error) {
      console.error("[repository] GitHub repositories unavailable:", error);
      throw new UserFacingError(
        "GitHub didn't respond with your repositories. Sign out and back in to refresh access, then try again."
      );
    }
  });
}

async function queueIndexing(repositoryId: string) {
  try {
    await inngest.send(repositoryIndexRequested.create({ repositoryId }));
  } catch (error) {
    console.error("[repository] Failed to queue indexing:", error);
    await prisma.repository.update({
      where: { id: repositoryId },
      data: {
        indexStatus: INDEX_STATUS.FAILED,
        indexError: "Could not queue indexing. Is Inngest running?",
      },
    });
  }
}

const connectSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  githubId: z.number().int().positive(),
});

/**
 * Connects a repository: installs the signed webhook, stores it and starts
 * RAG indexing.
 */
export async function connectRepository(
  owner: string,
  repo: string,
  githubId: number,
  description?: string,
  language?: string
): Promise<ActionResult<{ repositoryId: string }>> {
  return authedAction(async (userId) => {
    const input = connectSchema.parse({ owner, repo, githubId });

    if (!(await canConnectRepository(userId))) {
      throw new UserFacingError("You have reached the repository limit for your plan");
    }
    const existing = await prisma.repository.findUnique({
      where: { githubId: BigInt(input.githubId) },
      select: { userId: true },
    });
    if (existing) {
      throw new UserFacingError(
        existing.userId === userId
          ? "This repository is already connected"
          : "This repository is connected to another Caret account"
      );
    }

    await createWebHooks(input.owner, input.repo);
    const repository = await prisma.repository.create({
      data: {
        id: randomUUID(),
        githubId: BigInt(input.githubId),
        name: input.repo,
        owner: input.owner,
        fullName: `${input.owner}/${input.repo}`,
        userId,
        url: `https://github.com/${input.owner}/${input.repo}`,
        description: description || null,
        language: language || null,
      },
      select: { id: true },
    });

    await queueIndexing(repository.id);
    revalidatePath(REPOSITORY_PATH);
    return { repositoryId: repository.id };
  });
}

/** Connected repositories with index status and review counts. */
export async function getRepositories(): Promise<ActionResult<ConnectedRepository[]>> {
  return authedAction(listUserRepositories);
}

/** Rebuilds the RAG index for a repository. */
export async function reindexRepository(repositoryId: string): Promise<ActionResult> {
  return authedAction(async (userId) => {
    const repository = await findUserRepository(userId, repositoryId);
    if (!repository) throw new UserFacingError("Repository not found");
    if (repository.indexStatus === INDEX_STATUS.INDEXING) {
      throw new UserFacingError("Indexing is already in progress");
    }
    await queueIndexing(repository.id);
    revalidatePath(REPOSITORY_PATH);
    return undefined;
  }, "Re-indexing started");
}
