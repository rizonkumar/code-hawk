"use client";

import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectRepository, reindexRepository } from "@/module/repository/actions";
import { disconnectAllRepository, disconnectRepository } from "@/module/settings/actions";
import { queryKeys } from "@/hooks/query-keys";
import { unwrap } from "@/hooks/action-result";
import type { GithubRepository } from "./use-repository";

type Pages = InfiniteData<GithubRepository[]>;

/** Flip `isConnected` for one GitHub repo in the cached pages (optimistic UI). */
function setConnected(pages: Pages | undefined, githubId: number, isConnected: boolean): Pages | undefined {
  if (!pages) return pages;
  return {
    ...pages,
    pages: pages.pages.map((page) => page.map((r) => (r.id === githubId ? { ...r, isConnected } : r))),
  };
}

function useRefreshRepositories() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.githubRepositories });
    queryClient.invalidateQueries({ queryKey: queryKeys.connectedRepositories });
    queryClient.invalidateQueries({ queryKey: queryKeys.usage });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats });
  };
}

/** Optimistically mark a GitHub repo connected/disconnected and roll back on failure. */
function useOptimisticToggle(connected: boolean) {
  const queryClient = useQueryClient();
  return async (githubId: number) => {
    await queryClient.cancelQueries({ queryKey: queryKeys.githubRepositories });
    const previous = queryClient.getQueryData<Pages>(queryKeys.githubRepositories);
    queryClient.setQueryData<Pages>(queryKeys.githubRepositories, (old) => setConnected(old, githubId, connected));
    return { previous };
  };
}

function useRollback() {
  const queryClient = useQueryClient();
  return (context?: { previous?: Pages }) => {
    if (context?.previous) queryClient.setQueryData(queryKeys.githubRepositories, context.previous);
  };
}

export function useConnectRepository() {
  const refresh = useRefreshRepositories();
  const optimistic = useOptimisticToggle(true);
  const rollback = useRollback();
  return useMutation({
    mutationFn: async (repo: GithubRepository) =>
      unwrap(
        await connectRepository(repo.owner.login, repo.name, repo.id, repo.description ?? undefined, repo.language ?? undefined)
      ),
    onMutate: (repo) => optimistic(repo.id),
    onSuccess: (_data, repo) => toast.success(`Connected ${repo.full_name}. Indexing has started.`),
    onError: (error, _repo, context) => {
      rollback(context);
      toast.error(error.message);
    },
    onSettled: refresh,
  });
}

export function useDisconnectRepository() {
  const refresh = useRefreshRepositories();
  const optimistic = useOptimisticToggle(false);
  const rollback = useRollback();
  return useMutation({
    mutationFn: async ({ repositoryId }: { repositoryId: string; githubId: number; fullName: string }) => {
      const result = await disconnectRepository(repositoryId);
      if (!result.success) throw new Error(result.error);
    },
    onMutate: ({ githubId }) => optimistic(githubId),
    onSuccess: (_data, { fullName }) => toast.success(`Disconnected ${fullName}`),
    onError: (error, _vars, context) => {
      rollback(context);
      toast.error(error.message);
    },
    onSettled: refresh,
  });
}

export function useDisconnectAllRepositories() {
  const refresh = useRefreshRepositories();
  return useMutation({
    mutationFn: async () => {
      const result = await disconnectAllRepository();
      if (!result.success) throw new Error(result.error);
      return result.disconnected;
    },
    onSuccess: (count) => toast.success(`Disconnected ${count} ${count === 1 ? "repository" : "repositories"}`),
    onError: (error) => toast.error(error.message),
    onSettled: refresh,
  });
}

export function useReindexRepository() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (repositoryId: string) => unwrap(await reindexRepository(repositoryId)),
    onSuccess: () => toast.success("Re-indexing started"),
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.connectedRepositories }),
  });
}
