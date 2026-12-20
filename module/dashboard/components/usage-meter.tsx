"use client";

import Link from "next/link";
import { ROUTES } from "@/components/app/routes";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { isAtLimit, usagePercent, useUsage, type UsageMeter as UsageLine } from "@/hooks/use-usage";

function MeterRow({ label, line }: { label: string; line: UsageLine }) {
  const full = isAtLimit(line);
  const pct = line.limit ? usagePercent(line) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-sidebar-foreground/70">{label}</span>
        <span className={cn("font-mono tabular-nums", full ? "text-sev-major" : "text-sidebar-foreground")}>
          {line.used}
          <span className="text-muted-foreground">/{line.limit ?? "∞"}</span>
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${label} used`}
        aria-valuemin={0}
        aria-valuemax={line.limit ?? line.used}
        aria-valuenow={line.used}
        className="h-1 overflow-hidden rounded-full bg-sidebar-accent"
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-200", full ? "bg-sev-major" : "bg-foreground/60")}
          style={{ width: line.limit ? `${pct}%` : "100%" }}
        />
      </div>
    </div>
  );
}

/** Compact plan usage shown in the sidebar footer. */
export function UsageMeter() {
  const { data, isLoading, isError } = useUsage();

  if (isError) return null;

  return (
    <Link
      href={ROUTES.settingsTab("usage")}
      className="block space-y-2.5 rounded-md border border-sidebar-border p-3 transition-colors hover:bg-sidebar-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center justify-between">
        <span className="eyebrow">Plan</span>
        {isLoading ? (
          <Skeleton className="h-3 w-8" />
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-sidebar-foreground">
            {data?.tier ?? "FREE"}
          </span>
        )}
      </div>
      {isLoading || !data ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
      ) : (
        <>
          <MeterRow label="Repositories" line={data.repositories} />
          <MeterRow label="Reviews this month" line={data.reviews} />
        </>
      )}
    </Link>
  );
}
