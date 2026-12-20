"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/components/app/routes";
import { isAtLimit, useUsage } from "@/hooks/use-usage";
import { PageHeader } from "@/module/dashboard/components/page-header";
import { EmptyState, ErrorState } from "@/module/dashboard/components/states";
import { SearchField } from "@/module/review/components/review-filters";
import { useConnectedRepositories, useGithubRepositories } from "../hooks/use-repository";
import { RepositoryRow } from "./repository-row";

export function RepositoryListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul className="divide-y rounded-lg border bg-card" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center justify-between gap-4 px-4 py-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
          <Skeleton className="h-8 w-20" />
        </li>
      ))}
    </ul>
  );
}

function LimitNotice({ used, limit }: { used: number; limit: number }) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-lg border border-sev-major/40 bg-sev-major/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm">
        <span className="font-medium">All {limit} repository slots are in use</span>
        <span className="text-muted-foreground"> ({used}/{limit}). Disconnect one to connect another.</span>
      </p>
      <Button asChild variant="outline" size="sm">
        <Link href={ROUTES.settingsTab("repositories")}>Manage connected</Link>
      </Button>
    </div>
  );
}

function emptyCopy(search: string, searching: boolean, hasMore: boolean) {
  if (!searching) {
    return {
      title: "No repositories on this GitHub account",
      description: "Create a repository on GitHub, then come back to connect it.",
    };
  }
  return {
    title: `Nothing matches "${search}"`,
    description: hasMore ? "Load more repositories below, or try another name." : "Try another name.",
  };
}

export function RepositoriesView() {
  const github = useGithubRepositories();
  const { data: connected } = useConnectedRepositories();
  const { data: usage } = useUsage();
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search).trim().toLowerCase();

  const connectedByGithubId = useMemo(() => new Map((connected ?? []).map((r) => [r.githubId, r])), [connected]);
  const all = useMemo(() => github.data?.pages.flat() ?? [], [github.data]);
  const visible = useMemo(() => (query ? all.filter((r) => r.full_name.toLowerCase().includes(query)) : all), [all, query]);
  const atLimit = isAtLimit(usage?.repositories);
  const limit = usage?.repositories.limit;

  return (
    <div>
      <PageHeader
        eyebrow="Repositories"
        title="Repositories"
        description="Connect a repository and Caret installs a webhook, indexes the code for context and reviews every new pull request."
        actions={
          usage && (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {usage.repositories.used}/{limit ?? "∞"} connected
            </span>
          )
        }
      />
      <div className="space-y-4">
        {usage && atLimit && limit != null && <LimitNotice used={usage.repositories.used} limit={limit} />}
        <SearchField value={search} onChange={setSearch} label="Search repositories" placeholder="Filter by name" className="sm:max-w-sm" />
        {github.isLoading && <RepositoryListSkeleton />}
        {github.error && (
          <ErrorState title="Couldn't load your GitHub repositories" error={github.error} onRetry={() => github.refetch()} retrying={github.isRefetching} />
        )}
        {github.isSuccess && visible.length === 0 && (
          <EmptyState
            {...emptyCopy(search, query !== "", github.hasNextPage)}
          />
        )}
        {visible.length > 0 && (
          <ul className="divide-y rounded-lg border bg-card">
            {visible.map((repo) => (
              <RepositoryRow key={repo.id} repo={repo} connected={connectedByGithubId.get(repo.id)} atLimit={atLimit} />
            ))}
          </ul>
        )}
        {github.hasNextPage && (
          <div className="flex justify-center pt-2">
            <Button variant="outline" size="sm" onClick={() => github.fetchNextPage()} disabled={github.isFetchingNextPage}>
              {github.isFetchingNextPage ? "Loading…" : "Load more"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
