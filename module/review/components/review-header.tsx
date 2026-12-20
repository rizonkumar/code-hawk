import Link from "next/link";
import { ArrowLeft, ArrowUpRight, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RelativeTime } from "@/components/app/relative-time";
import { ROUTES } from "@/components/app/routes";
import { cn } from "@/lib/utils";
import { isActiveStatus, type ReviewDetail } from "../hooks/types";
import { StatusPill } from "./status-pill";
import { VerdictLabel } from "./verdict-label";

export function BackToReviews() {
  return (
    <Link
      href={ROUTES.reviews}
      className="inline-flex items-center gap-1.5 rounded-sm font-mono text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeft className="size-3.5" />
      all reviews
    </Link>
  );
}

export function ReviewHeader({
  review,
  onRerun,
  rerunning,
}: {
  review: ReviewDetail;
  onRerun: () => void;
  rerunning: boolean;
}) {
  const active = isActiveStatus(review.status);
  return (
    <header className="space-y-4">
      <BackToReviews />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="font-mono text-xs text-muted-foreground">
            <a
              href={review.repository.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {review.repository.fullName}
            </a>
            <span className="text-foreground"> #{review.pullRequestNumber}</span>
          </p>
          <h1 className="text-2xl leading-tight font-semibold tracking-tight text-balance">
            {review.pullRequestTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            <StatusPill status={review.status} />
            {review.status === "completed" && <VerdictLabel verdict={review.verdict} />}
            <RelativeTime date={review.createdAt} />
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={review.pullRequestURL} target="_blank" rel="noopener noreferrer">
              View on GitHub
              <ArrowUpRight className="size-3.5" />
            </a>
          </Button>
          <Button size="sm" onClick={onRerun} disabled={rerunning || active}>
            <RotateCw className={cn("size-3.5", rerunning && "animate-spin")} />
            {active ? "Reviewing…" : "Re-run review"}
          </Button>
        </div>
      </div>
    </header>
  );
}
