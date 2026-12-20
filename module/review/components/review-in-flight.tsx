import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ReviewStatus } from "../hooks/types";

const STEPS = [
  "Queued",
  "Reading the diff and repository context",
  "Posting the review on GitHub",
];

const stepDot = (i: number, current: number) => {
  if (i < current) return "bg-success";
  if (i === current) return "bg-primary motion-safe:animate-pulse";
  return "bg-muted-foreground/30";
};

/** Live progress while a review is pending or processing. The page polls in the background. */
export function ReviewInFlight({ status }: { status: ReviewStatus }) {
  const current = status === "pending" ? 0 : 1;
  return (
    <div className="rounded-lg border bg-card" aria-live="polite">
      <div className="border-b px-5 py-4">
        <p className="font-medium">
          {status === "pending" ? "Waiting in the queue" : "Caret is reviewing this pull request"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          This page updates on its own. Most reviews finish in under a minute.
        </p>
      </div>
      <ol className="space-y-3 px-5 py-4">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-3 text-sm">
            <span aria-hidden className={cn("size-2 rounded-full", stepDot(i, current))} />
            <span className={cn(i > current ? "text-muted-foreground" : "text-foreground")}>{label}</span>
            {i < current && <span className="sr-only">(done)</span>}
            {i === current && <span className="sr-only">(in progress)</span>}
          </li>
        ))}
      </ol>
      <div className="space-y-2.5 border-t px-5 py-5" aria-hidden>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  );
}
