"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/components/app/routes";
import { EmptyState, ErrorState } from "@/module/dashboard/components/states";
import { SectionHeading } from "@/module/dashboard/components/page-header";
import { useConnectedRepositories, type ConnectedRepository } from "@/module/repository/hooks/use-repository";
import {
  useDisconnectAllRepositories,
  useDisconnectRepository,
} from "@/module/repository/hooks/use-repository-mutations";
import { DISCONNECT_COPY, DisconnectDialog } from "@/module/repository/components/disconnect-dialog";
import { IndexStatusBadge, ReindexButton } from "@/module/repository/components/index-status";
import { RepositoryListSkeleton } from "@/module/repository/components/repositories-view";

function ConnectedRow({ repo }: { repo: ConnectedRepository }) {
  const disconnect = useDisconnectRepository();
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate rounded-sm font-mono text-[13.5px] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="text-muted-foreground">{repo.owner}/</span>
          {repo.name}
        </a>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
          <IndexStatusBadge status={repo.indexStatus} indexedFiles={repo.indexedFiles} indexedAt={repo.indexedAt} error={repo.indexError} />
          <Link href={ROUTES.reviewsForRepository(repo.id)} className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {repo.reviewCount} {repo.reviewCount === 1 ? "review" : "reviews"}
          </Link>
          <span>since {format(new Date(repo.createdAt), "MMM d, yyyy")}</span>
        </p>
        {repo.indexStatus === "failed" && repo.indexError && (
          <p className="font-mono text-[11px] text-destructive">{repo.indexError}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ReindexButton repositoryId={repo.id} status={repo.indexStatus} name={repo.fullName} />
        <DisconnectDialog
          trigger={
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
              <Unplug className="size-3.5" />
              Disconnect
            </Button>
          }
          title={`Disconnect ${repo.fullName}?`}
          description={DISCONNECT_COPY}
          confirmLabel="Disconnect"
          onConfirm={() => disconnect.mutate({ repositoryId: repo.id, githubId: repo.githubId, fullName: repo.fullName })}
        />
      </div>
    </li>
  );
}

/** Settings → Repositories: what Caret is watching, index health, disconnect. */
export function RepositoryList() {
  const { data, isLoading, error, refetch, isRefetching } = useConnectedRepositories();
  const disconnectAll = useDisconnectAllRepositories();

  if (isLoading) return <RepositoryListSkeleton rows={3} />;
  if (error) {
    return <ErrorState title="Couldn't load connected repositories" error={error} onRetry={() => refetch()} retrying={isRefetching} />;
  }
  if (!data?.length) {
    return (
      <EmptyState
        title="No repositories connected"
        description="Connect one and Caret starts reviewing its pull requests."
        action={
          <Button asChild size="sm">
            <Link href={ROUTES.repositories}>Connect a repository</Link>
          </Button>
        }
      />
    );
  }

  return (
    <section>
      <SectionHeading
        title={`Connected (${data.length})`}
        action={
          <DisconnectDialog
            trigger={
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" disabled={disconnectAll.isPending}>
                Disconnect all
              </Button>
            }
            title={`Disconnect all ${data.length} repositories?`}
            description={DISCONNECT_COPY}
            confirmLabel="Disconnect all"
            onConfirm={() => disconnectAll.mutate()}
          />
        }
      />
      <ul className="divide-y rounded-lg border bg-card">
        {data.map((repo) => (
          <ConnectedRow key={repo.id} repo={repo} />
        ))}
      </ul>
    </section>
  );
}
