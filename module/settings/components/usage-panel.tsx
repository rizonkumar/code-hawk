"use client";

import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { isAtLimit, usagePercent, useUsage, type UsageMeter } from "@/hooks/use-usage";
import { ErrorState } from "@/module/dashboard/components/states";
import { SectionHeading } from "@/module/dashboard/components/page-header";

function remainingCopy(meter: UsageMeter, unit: string) {
  if (meter.limit === null) return `Unlimited ${unit}`;
  if (isAtLimit(meter)) return `Limit reached`;
  return `${meter.remaining} ${unit} left`;
}

function UsageRow({ label, hint, meter, unit }: { label: string; hint: string; meter: UsageMeter; unit: string }) {
  const full = isAtLimit(meter);
  return (
    <div className="space-y-3 px-5 py-5">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </div>
        <p className="font-mono text-2xl tabular-nums">
          {meter.used}
          <span className="text-base text-muted-foreground">/{meter.limit ?? "∞"}</span>
        </p>
      </div>
      <Progress
        value={meter.limit ? usagePercent(meter) : 0}
        aria-label={`${label}: ${meter.used} of ${meter.limit ?? "unlimited"}`}
        className={cn(full && "[&>[data-slot=progress-indicator]]:bg-sev-major")}
      />
      <p className={cn("font-mono text-xs", full ? "text-sev-major" : "text-muted-foreground")}>
        {remainingCopy(meter, unit)}
      </p>
    </div>
  );
}

export function UsagePanel() {
  const { data, isLoading, error, refetch, isRefetching } = useUsage();

  if (isLoading) return <Skeleton className="h-72 w-full" />;
  if (error || !data) {
    return <ErrorState title="Couldn't load usage" error={error} onRetry={() => refetch()} retrying={isRefetching} />;
  }

  return (
    <section className="max-w-2xl">
      <SectionHeading
        title="Plan"
        action={
          <span className="font-mono text-xs text-muted-foreground">
            {format(new Date(data.periodStart), "MMM d")} – {format(new Date(data.periodEnd), "MMM d")}
          </span>
        }
      />
      <div className="divide-y rounded-lg border bg-card">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="font-medium">{data.tier === "PRO" ? "Pro" : "Free"}</p>
            <p className="text-sm text-muted-foreground">
              {data.tier === "PRO"
                ? "No limits on repositories or reviews."
                : "Bring your own model key or run Ollama locally. Only completed reviews count."}
            </p>
          </div>
          <span className="rounded-sm border px-1.5 font-mono text-[11px] leading-5 uppercase">{data.tier}</span>
        </div>
        <UsageRow label="Repositories" hint="Connected right now" meter={data.repositories} unit="slots" />
        <UsageRow label="Reviews" hint="Completed this month, resets on the 1st" meter={data.reviews} unit="reviews" />
      </div>
    </section>
  );
}
