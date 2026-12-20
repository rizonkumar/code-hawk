import { cn } from "@/lib/utils";
import type { IssueCounts } from "../hooks/types";

export const SEVERITIES = [
  { key: "critical", label: "Critical", short: "C", dot: "bg-sev-critical", text: "text-sev-critical", soft: "bg-sev-critical/12" },
  { key: "major", label: "Major", short: "M", dot: "bg-sev-major", text: "text-sev-major", soft: "bg-sev-major/12" },
  { key: "minor", label: "Minor", short: "m", dot: "bg-sev-minor", text: "text-sev-minor", soft: "bg-sev-minor/12" },
  { key: "nit", label: "Nit", short: "n", dot: "bg-sev-nit", text: "text-sev-nit", soft: "bg-sev-nit/12" },
] as const satisfies ReadonlyArray<{
  key: keyof IssueCounts;
  label: string;
  short: string;
  dot: string;
  text: string;
  soft: string;
}>;

export const totalIssues = (counts: IssueCounts | null) =>
  counts ? counts.critical + counts.major + counts.minor + counts.nit : 0;

/** Compact inline counts: ▪2 ▪1 ▪0 ▪4. Zero counts fade out. */
export function SeverityCounts({
  counts,
  className,
}: {
  counts: IssueCounts | null;
  className?: string;
}) {
  if (!counts) {
    return <span className="text-sm text-muted-foreground">—</span>;
  }
  const label = SEVERITIES.map((s) => `${counts[s.key]} ${s.label.toLowerCase()}`).join(", ");
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn("inline-flex items-center gap-2.5 font-mono text-xs tabular-nums", className)}
    >
      {SEVERITIES.map((s) => {
        const n = counts[s.key];
        return (
          <span
            key={s.key}
            className={cn("inline-flex items-center gap-1", n === 0 && "opacity-35")}
          >
            <span aria-hidden className={cn("size-2 rounded-[2px]", s.dot)} />
            {n}
          </span>
        );
      })}
    </span>
  );
}

/** Proportional bar + legend, used at the top of a review detail. */
export function SeverityBar({ counts }: { counts: IssueCounts | null }) {
  const total = totalIssues(counts);
  return (
    <div className="space-y-3">
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={
          counts
            ? SEVERITIES.map((s) => `${counts[s.key]} ${s.label.toLowerCase()}`).join(", ")
            : "No issue data"
        }
      >
        {counts && total > 0
          ? SEVERITIES.map((s) =>
              counts[s.key] > 0 ? (
                <span
                  key={s.key}
                  className={cn("h-full border-r-2 border-card last:border-r-0", s.dot)}
                  style={{ width: `${(counts[s.key] / total) * 100}%` }}
                />
              ) : null
            )
          : null}
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
        {SEVERITIES.map((s) => (
          <div key={s.key} className="flex items-baseline justify-between gap-3">
            <dt className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <span aria-hidden className={cn("size-2 rounded-[2px]", s.dot)} />
              {s.label}
            </dt>
            <dd className="font-mono text-sm tabular-nums text-foreground">
              {counts ? counts[s.key] : "—"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
