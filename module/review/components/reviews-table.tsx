"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReviewListItem } from "../hooks/types";
import { StatusPill } from "./status-pill";
import { VerdictLabel } from "./verdict-label";
import { SeverityCounts } from "./severity";
import { formatModel } from "@/components/app/format";
import { RelativeTime } from "@/components/app/relative-time";
import { ROUTES } from "@/components/app/routes";

const th = "eyebrow h-10 px-3 text-left font-normal first:pl-4 last:pr-4";
const td = "px-3 py-3 align-middle first:pl-4 last:pr-4";

export function ReviewsTable({
  reviews,
  compact = false,
  className,
}: {
  reviews: ReviewListItem[];
  /** compact hides model + verdict columns (used on the overview) */
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card", className)}>
      <table className="w-full table-fixed border-collapse text-sm">
        <caption className="sr-only">Pull request reviews</caption>
        <thead className="border-b bg-muted/40">
          <tr>
            <th scope="col" className={th}>Pull request</th>
            <th scope="col" className={cn(th, "hidden w-[120px] sm:table-cell")}>Status</th>
            {!compact && (
              <th scope="col" className={cn(th, "hidden w-[180px] lg:table-cell")}>Verdict</th>
            )}
            <th scope="col" className={cn(th, "hidden w-[150px] md:table-cell")}>Issues</th>
            {!compact && (
              <th scope="col" className={cn(th, "hidden w-[170px] xl:table-cell")}>Model</th>
            )}
            <th scope="col" className={cn(th, "w-[96px] text-right sm:w-[120px]")}>When</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr
              key={r.id}
              className="group relative border-b transition-colors last:border-b-0 hover:bg-muted/40 focus-within:bg-muted/40"
            >
              <td className={td}>
                <Link
                  href={ROUTES.review(r.id)}
                  className="block min-w-0 outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
                >
                  <span className="block truncate font-medium text-foreground">
                    {r.pullRequestTitle}
                  </span>
                  <span className="mt-0.5 flex items-center gap-2 truncate font-mono text-xs text-muted-foreground">
                    <span className="truncate">
                      {r.repository.fullName}
                      <span className="text-foreground/70"> #{r.pullRequestNumber}</span>
                    </span>
                    <StatusPill status={r.status} className="h-5 sm:hidden" />
                  </span>
                </Link>
              </td>
              <td className={cn(td, "hidden sm:table-cell")}>
                <StatusPill status={r.status} />
              </td>
              {!compact && (
                <td className={cn(td, "hidden lg:table-cell")}>
                  {r.status === "completed" ? (
                    <VerdictLabel verdict={r.verdict} />
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </td>
              )}
              <td className={cn(td, "hidden md:table-cell")}>
                {r.status === "completed" ? (
                  <SeverityCounts counts={r.issueCounts} />
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </td>
              {!compact && (
                <td className={cn(td, "hidden xl:table-cell")}>
                  <span className="block truncate font-mono text-xs text-muted-foreground">
                    {formatModel(r.provider, r.model) ?? "—"}
                  </span>
                </td>
              )}
              <td className={cn(td, "text-right")}>
                <RelativeTime date={r.createdAt} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SKELETON_WIDTHS = ["w-2/3", "w-1/2", "w-3/5", "w-2/5", "w-1/2", "w-3/5"];

export function ReviewsTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card" aria-hidden>
      <div className="h-10 border-b bg-muted/40" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0">
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className={cn("h-4", SKELETON_WIDTHS[i % SKELETON_WIDTHS.length])} />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
          <Skeleton className="hidden h-4 w-28 md:block" />
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  );
}
