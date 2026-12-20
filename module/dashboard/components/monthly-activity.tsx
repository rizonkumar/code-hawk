import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Month {
  month: string;
  commits: number;
  pullRequests: number;
  reviews: number;
}

type Series = "commits" | "pullRequests" | "reviews";

const SERIES: { key: Series; label: string; accent?: boolean }[] = [
  { key: "reviews", label: "Caret reviews", accent: true },
  { key: "pullRequests", label: "Pull requests" },
  { key: "commits", label: "Contributions" },
];

/** Max bar height in px; the row is h-28 (112px) to leave room for value labels. */
const BAR_HEIGHT = 96;

/**
 * Small multiples, one per series, each on its own scale: commits dwarf reviews,
 * so a shared axis would flatten the series we care about. Values are labelled directly.
 */
function MiniBars({ data, series, label, accent }: { data: Month[]; series: Series; label: string; accent?: boolean }) {
  const max = Math.max(1, ...data.map((d) => d[series]));
  const total = data.reduce((sum, d) => sum + d[series], 0);
  return (
    <figure className="min-w-0 space-y-3">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-mono text-sm tabular-nums">{total.toLocaleString()}</span>
      </figcaption>
      <div className="flex h-28 items-end gap-1.5" aria-hidden>
        {data.map((d) => {
          const v = d[series];
          return (
            <div key={d.month} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{v || ""}</span>
              <div
                className={cn("w-full rounded-t-[3px]", accent ? "bg-primary" : "bg-foreground/25", v === 0 && "bg-border")}
                style={{ height: Math.max(2, (v / max) * BAR_HEIGHT) }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 border-t pt-1.5" aria-hidden>
        {data.map((d) => (
          <span key={d.month} className="flex-1 text-center font-mono text-[10px] text-muted-foreground">
            {d.month}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label} per month</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <th scope="row">{d.month}</th>
              <td>{d[series]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function MonthlyActivity({ data, loading }: { data?: Month[]; loading?: boolean }) {
  if (loading || !data) {
    return (
      <div className="grid gap-8 sm:grid-cols-3">
        {SERIES.map((s) => (
          <Skeleton key={s.key} className="h-40 w-full" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid gap-8 sm:grid-cols-3">
      {SERIES.map((s) => (
        <MiniBars key={s.key} data={data} series={s.key} label={s.label} accent={s.accent} />
      ))}
    </div>
  );
}
