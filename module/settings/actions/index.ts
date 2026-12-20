"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/db";
import {
  disconnectUserRepository,
  findUserRepository,
  listUserRepositories,
} from "@/lib/repositories";
import { errorMessage, requireUserId } from "@/lib/session";

const SETTINGS_PATH = "/dashboard/settings";
const REPOSITORY_PATH = "/dashboard/repository";
const MAX_NAME_LENGTH = 100;

type Result<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

function revalidateRepositoryPages() {
  revalidatePath(SETTINGS_PATH, "page");
  revalidatePath(REPOSITORY_PATH, "page");
}

async function asResult<T extends object>(
  label: string,
  run: () => Promise<T>
): Promise<Result<T>> {
  try {
    return { success: true, ...(await run()) };
  } catch (error) {
    console.error(`[settings] ${label}:`, error);
    return { success: false, error: errorMessage(error) };
  }
}

export const getUserProfile = async () => {
  const userId = await requireUserId();
  return prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, name: true, email: true, image: true, createdAt: true },
  });
};

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(MAX_NAME_LENGTH).optional(),
  email: z.email("Enter a valid email").optional(),
});

export const updateUserProfile = async (data: { name?: string; email?: string }) =>
  asResult("Error updating user profile", async () => {
    const userId = await requireUserId();
    const parsed = profileSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? "Invalid profile");
    }
    const user = await prisma.user.update({
      where: { id: userId },
      data: parsed.data,
      select: { id: true, name: true, email: true },
    });
    revalidatePath(SETTINGS_PATH, "page");
    return { user };
  });

/** Connected repositories, including RAG index status and review counts. */
export const getConnectedRepositories = async () =>
  listUserRepositories(await requireUserId());

export const disconnectRepository = async (repositoryId: string) =>
  asResult("Error disconnecting repository", async () => {
    const userId = await requireUserId();
    const repository = await findUserRepository(userId, repositoryId);
    if (!repository) throw new Error("Repository not found");

    await disconnectUserRepository(repository);
    revalidateRepositoryPages();
    return {};
  });

export const disconnectAllRepository = async () =>
  asResult("Error disconnecting all repositories", async () => {
    const userId = await requireUserId();
    const repositories = await prisma.repository.findMany({ where: { userId } });

    for (const repository of repositories) {
      await disconnectUserRepository(repository);
    }
    revalidateRepositoryPages();
    return { disconnected: repositories.length };
  });
