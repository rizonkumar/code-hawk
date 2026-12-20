"use client";

import Link from "next/link";
import { ArrowUpRight, Lock, Star, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { relativeTime } from "@/components/app/format";
import { ROUTES } from "@/components/app/routes";
import type { ConnectedRepository, GithubRepository } from "../hooks/use-repository";
import { useConnectRepository, useDisconnectRepository } from "../hooks/use-repository-mutations";
import { DISCONNECT_COPY, DisconnectDialog } from "./disconnect-dialog";
import { IndexStatusBadge, ReindexButton } from "./index-status";

function ConnectedActions({ repo, connected }: { repo: GithubRepository; connected?: ConnectedRepository }) {
  const disconnect = useDisconnectRepository();
  return (
    <div className="flex items-center gap-1">
      {connected && (
        <>
          <IndexStatusBadge
            status={connected.indexStatus}
            indexedFiles={connected.indexedFiles}
            indexedAt={connected.indexedAt}
            error={connected.indexError}
          />
          <ReindexButton repositoryId={connected.id} status={connected.indexStatus} name={repo.full_name} />
          <Button asChild variant="ghost" size="sm" className="hidden text-muted-foreground md:inline-flex">
            <Link href={ROUTES.reviewsForRepository(connected.id)}>Reviews</Link>
          </Button>
          <DisconnectDialog
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={`Disconnect ${repo.full_name}`} className="text-muted-foreground hover:text-destructive">
                <Unplug className="size-3.5" />
              </Button>
            }
            title={`Disconnect ${repo.full_name}?`}
            description={DISCONNECT_COPY}
            confirmLabel="Disconnect"
            onConfirm={() => disconnect.mutate({ repositoryId: connected.id, githubId: repo.id, fullName: repo.full_name })}
          />
        </>
      )}
      {!connected && <span className="font-mono text-[11px] text-muted-foreground">connecting…</span>}
    </div>
  );
}

export function RepositoryRow({
  repo,
  connected,
  atLimit,
}: {
  repo: GithubRepository;
  connected?: ConnectedRepository;
  atLimit: boolean;
}) {
  const connect = useConnectRepository();
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex min-w-0 items-center gap-2">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-w-0 items-center gap-1 rounded-sm font-mono text-[13.5px] text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate">
              <span className="text-muted-foreground">{repo.owner.login}/</span>
              {repo.name}
            </span>
            <ArrowUpRight className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </a>
          {repo.private && <Lock className="size-3 shrink-0 text-muted-foreground" aria-label="Private" />}
        </div>
        {repo.description && <p className="line-clamp-1 text-sm text-muted-foreground">{repo.description}</p>}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
          {repo.language && (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full bg-foreground/35" />
              {repo.language}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Star className="size-3" aria-hidden />
            <span className="tabular-nums">{repo.stargazers_count}</span>
            <span className="sr-only">stars</span>
          </span>
          {repo.updated_at && <span>updated {relativeTime(new Date(repo.updated_at))}</span>}
        </p>
      </div>
      <div className="flex shrink-0 items-center sm:justify-end">
        {repo.isConnected ? (
          <ConnectedActions repo={repo} connected={connected} />
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => connect.mutate(repo)}
            disabled={connect.isPending || atLimit}
            title={atLimit ? "Repository limit reached" : undefined}
          >
            {connect.isPending ? "Connecting…" : "Connect"}
          </Button>
        )}
      </div>
    </li>
  );
}
