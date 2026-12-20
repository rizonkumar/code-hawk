import { Check, MessageCircleQuestion, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReviewVerdict } from "../hooks/types";

const VERDICTS: Record<
  ReviewVerdict,
  { label: string; className: string; icon: typeof Check }
> = {
  APPROVE: { label: "Approve", className: "text-success", icon: Check },
  REQUEST_CHANGES: {
    label: "Changes requested",
    className: "text-sev-critical",
    icon: X,
  },
  NEEDS_DISCUSSION: {
    label: "Needs discussion",
    className: "text-sev-major",
    icon: MessageCircleQuestion,
  },
};

export function VerdictLabel({
  verdict,
  className,
}: {
  verdict: ReviewVerdict | null;
  className?: string;
}) {
  if (!verdict) {
    return (
      <span className={cn("text-sm text-muted-foreground", className)}>—</span>
    );
  }
  const v = VERDICTS[verdict];
  const Icon = v.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap",
        v.className,
        className
      )}
    >
      <Icon className="size-3.5" strokeWidth={2} aria-hidden />
      {v.label}
    </span>
  );
}
