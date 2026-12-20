"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/components/app/routes";
import { PageHeader } from "@/module/dashboard/components/page-header";
import { EmptyState, ErrorState } from "@/module/dashboard/components/states";
import { filterReviews, useReviews } from "../hooks/use-reviews";
import type { ReviewListItem } from "../hooks/types";
import { ReviewsTable, ReviewsTableSkeleton } from "./reviews-table";
import {
  RepositoryFilter,
  SearchField,
  STATUS_FILTERS,
  StatusFilterBar,
  type StatusFilter,
} from "./review-filters";

const isStatus = (v?: string): v is StatusFilter => STATUS_FILTERS.some((s) => s.value === v);

function repositoryOptions(reviews: ReviewListItem[]): [string, string][] {
  const map = new Map(reviews.map((r) => [r.repository.id, r.repository.fullName]));
  return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
}

function countByStatus(reviews: ReviewListItem[]) {
  const counts: Partial<Record<StatusFilter, number>> = { all: reviews.length };
  reviews.forEach((r) => (counts[r.status] = (counts[r.status] ?? 0) + 1));
  return counts;
}

export function ReviewsView({ initialRepositoryId, initialStatus }: { initialRepositoryId?: string; initialStatus?: string }) {
  const { data, isLoading, error, refetch, isRefetching } = useReviews();
  const [status, setStatus] = useState<StatusFilter>(isStatus(initialStatus) ? initialStatus : "all");
  const [repositoryId, setRepositoryId] = useState(initialRepositoryId ?? "all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const reviews = useMemo(() => data ?? [], [data]);
  const repositories = useMemo(() => repositoryOptions(reviews), [reviews]);
  const counts = useMemo(
    () => countByStatus(filterReviews(reviews, { repositoryId, search: deferredSearch })),
    [reviews, repositoryId, deferredSearch]
  );
  const filtered = useMemo(
    () => filterReviews(reviews, { status, repositoryId, search: deferredSearch }),
    [reviews, status, repositoryId, deferredSearch]
  );

  const clearFilters = () => {
    setStatus("all");
    setRepositoryId("all");
    setSearch("");
  };

  const refresh = reviews.length > 0 && (
    <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isRefetching}>
      <RotateCw className={cn("size-3.5", isRefetching && "animate-spin")} />
      Refresh
    </Button>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Reviews"
        title="Review history"
        description="Every pull request Caret has read, with the verdict it posted and what it found."
        actions={refresh}
      />
      {error ? (
        <ErrorState title="Couldn't load your reviews" error={error} onRetry={() => refetch()} retrying={isRefetching} />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <StatusFilterBar value={status} counts={counts} loading={isLoading} onChange={setStatus} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <RepositoryFilter value={repositoryId} repositories={repositories} onChange={setRepositoryId} />
              <SearchField
                value={search}
                onChange={setSearch}
                label="Search pull requests by title"
                placeholder="Search pull requests"
                className="sm:w-64"
              />
            </div>
          </div>
          <ReviewsResults
            loading={isLoading}
            total={reviews.length}
            filtered={filtered}
            onClear={clearFilters}
          />
        </div>
      )}
    </div>
  );
}

function ReviewsResults({
  loading,
  total,
  filtered,
  onClear,
}: {
  loading: boolean;
  total: number;
  filtered: ReviewListItem[];
  onClear: () => void;
}) {
  if (loading) return <ReviewsTableSkeleton rows={6} />;
  if (total === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Connect a repository and open a pull request. Caret comments within a minute and the review shows up here."
        action={
          <Button asChild size="sm">
            <Link href={ROUTES.repositories}>Connect a repository</Link>
          </Button>
        }
      />
    );
  }
  if (filtered.length === 0) {
    return (
      <EmptyState
        title="No reviews match these filters"
        description="Try a different status or repository, or clear the search."
        action={
          <Button variant="outline" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    );
  }
  return (
    <>
      <ReviewsTable reviews={filtered} />
      <p className="font-mono text-[11px] text-muted-foreground">
        {filtered.length} of {total} reviews
      </p>
    </>
  );
}
