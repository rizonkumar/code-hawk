import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface Stat {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}

/** One hairline-divided row of figures. Mono tabular numbers, no icon tiles. */
export function StatStrip({ stats, loading }: { stats: Stat[]; loading?: boolean }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-lg border bg-card lg:grid-cols-4">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={cn(
            "space-y-2 border-border px-5 py-4",
            i % 2 === 1 && "border-l",
            i >= 2 && "border-t lg:border-t-0",
            i === 2 && "lg:border-l"
          )}
        >
          <dt className="eyebrow">{s.label}</dt>
          <dd className="font-mono text-[28px] leading-none font-medium tracking-tight tabular-nums">
            {loading ? <Skeleton className="h-7 w-16" /> : s.value}
          </dd>
          <dd className="min-h-4 text-xs text-muted-foreground">
            {loading ? <Skeleton className="h-3 w-24" /> : s.sub}
          </dd>
        </div>
      ))}
    </dl>
  );
}
