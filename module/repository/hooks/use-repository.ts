"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchUserRepositories, getRepositories } from "@/module/repository/actions";
import { queryKeys } from "@/hooks/query-keys";
import { unwrap } from "@/hooks/action-result";

const PAGE_SIZE = 30;
const POLL_MS = 5000;

export type { GithubRepositoryItem as GithubRepository } from "@/module/repository/actions";
export type { ConnectedRepository } from "@/lib/repositories";

/** The user's GitHub repositories, most recently updated first, 30 per page. */
export function useGithubRepositories() {
  return useInfiniteQuery({
    queryKey: queryKeys.githubRepositories,
    queryFn: async ({ pageParam }) => unwrap(await fetchUserRepositories(pageParam, PAGE_SIZE)),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < PAGE_SIZE ? undefined : allPages.length + 1,
  });
}

/** Repositories connected to Caret, with RAG index status. Polls while one is indexing. */
export function useConnectedRepositories() {
  return useQuery({
    queryKey: queryKeys.connectedRepositories,
    queryFn: async () => unwrap(await getRepositories()),
    refetchInterval: (query) =>
      query.state.data?.some((r) => r.indexStatus === "indexing") ? POLL_MS : false,
  });
}
