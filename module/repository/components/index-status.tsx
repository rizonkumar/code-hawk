"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { relativeTime } from "@/components/app/format";
import { cn } from "@/lib/utils";
import type { RepositoryIndexStatus } from "@/module/ai/types";
import { useReindexRepository } from "../hooks/use-repository-mutations";

const STATUS: Record<RepositoryIndexStatus, { label: string; dot: string; hint: string }> = {
  idle: { label: "not indexed", dot: "border border-muted-foreground/60", hint: "Reviews run on the diff only until the repository is indexed." },
  indexing: { label: "indexing", dot: "bg-primary motion-safe:animate-pulse", hint: "Reading the codebase so reviews can use repository context." },
  ready: { label: "indexed", dot: "bg-success", hint: "Reviews use repository context from this index." },
  failed: { label: "index failed", dot: "bg-destructive", hint: "Indexing failed. Reviews still run on the diff." },
  disabled: { label: "context off", dot: "bg-muted-foreground/40", hint: "Repository context is not configured on this server." },
};

const asStatus = (s: string): RepositoryIndexStatus => (s in STATUS ? (s as RepositoryIndexStatus) : "idle");

export function IndexStatusBadge({
  status,
  indexedFiles,
  indexedAt,
  error,
}: {
  status: string;
  indexedFiles?: number;
  indexedAt?: Date | null;
  error?: string | null;
}) {
  const s = STATUS[asStatus(status)];
  const detail =
    status === "ready" && indexedAt ? `${indexedFiles ?? 0} files · ${relativeTime(new Date(indexedAt))}` : null;
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground" title={error ?? s.hint}>
      <span aria-hidden className={cn("size-1.5 rounded-full", s.dot)} />
      <span className="text-foreground">{s.label}</span>
      {detail && <span className="hidden sm:inline">· {detail}</span>}
    </span>
  );
}

/** Re-index action, hidden when indexing is running or disabled on the server. */
export function ReindexButton({ repositoryId, status, name }: { repositoryId: string; status: string; name: string }) {
  const reindex = useReindexRepository();
  if (status === "indexing" || status === "disabled") return null;
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => reindex.mutate(repositoryId)}
      disabled={reindex.isPending}
      aria-label={`Re-index ${name}`}
      title="Re-index"
      className="text-muted-foreground"
    >
      <RotateCw className={cn("size-3.5", reindex.isPending && "animate-spin")} />
    </Button>
  );
}
