import { format } from "date-fns";
import { formatDuration, formatModel, PROVIDER_NAMES } from "@/components/app/format";
import type { ReviewDetail } from "../hooks/types";
import { SeverityBar, totalIssues } from "./severity";

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-mono text-[13px] text-foreground">{children}</dd>
    </div>
  );
}

/** Right-hand column of a review: severity summary + run metadata. */
export function ReviewMeta({ review }: { review: ReviewDetail }) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
      {review.status === "completed" && (
        <section className="rounded-lg border bg-card p-4" aria-labelledby="sev-h">
          <div className="flex items-baseline justify-between pb-3">
            <h2 id="sev-h" className="eyebrow">Issues found</h2>
            <span className="font-mono text-lg tabular-nums">
              {review.issueCounts ? totalIssues(review.issueCounts) : "—"}
            </span>
          </div>
          <SeverityBar counts={review.issueCounts} />
        </section>
      )}
      <section aria-labelledby="details-h">
        <h2 id="details-h" className="eyebrow pb-1">Details</h2>
        <dl className="divide-y border-y">
          <MetaItem label="Model">{formatModel(review.provider, review.model) ?? "—"}</MetaItem>
          {review.provider && (
            <MetaItem label="Provider">{PROVIDER_NAMES[review.provider] ?? review.provider}</MetaItem>
          )}
          <MetaItem label="Duration">{formatDuration(review.durationMs) ?? "—"}</MetaItem>
          {review.headSha && <MetaItem label="Commit">{review.headSha.slice(0, 7)}</MetaItem>}
          {review.trigger && <MetaItem label="Trigger">{review.trigger}</MetaItem>}
          <MetaItem label="Started">
            <time dateTime={new Date(review.createdAt).toISOString()} suppressHydrationWarning>{format(review.createdAt, "MMM d, HH:mm")}</time>
          </MetaItem>
        </dl>
      </section>
    </aside>
  );
}
