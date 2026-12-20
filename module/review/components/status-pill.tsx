import { cn } from "@/lib/utils";
import type { ReviewStatus } from "../hooks/types";

const STATUS_STYLES: Record<ReviewStatus, { dot: string; label: string }> = {
  pending: { dot: "bg-muted-foreground", label: "pending" },
  processing: { dot: "bg-primary motion-safe:animate-pulse", label: "reviewing" },
  completed: { dot: "bg-success", label: "completed" },
  failed: { dot: "bg-destructive", label: "failed" },
};

export function StatusPill({
  status,
  className,
}: {
  status: ReviewStatus;
  className?: string;
}) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border bg-background px-2 font-mono text-[11px] leading-none text-foreground",
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
}
