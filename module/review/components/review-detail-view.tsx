"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROUTES } from "@/components/app/routes";
import { EmptyState, ErrorState } from "@/module/dashboard/components/states";
import { useRerunReview, useReview } from "../hooks/use-reviews";
import { isActiveStatus, type ReviewDetail } from "../hooks/types";
import { BackToReviews, ReviewHeader } from "./review-header";
import { ReviewInFlight } from "./review-in-flight";
import { ReviewFailure } from "./review-failure";
import { ReviewMeta } from "./review-meta";
import { ReviewMarkdown } from "./review-markdown";
import { ReviewFindings } from "./review-findings";

const LINE_WIDTHS = ["w-full", "w-11/12", "w-4/5", "w-full", "w-3/4", "w-5/6", "w-2/3", "w-full"];

export function ReviewDetailSkeleton() {
  return (
    <div className="space-y-8" aria-busy>
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-6 w-56" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          {LINE_WIDTHS.map((w, i) => (
            <Skeleton key={i} className={`h-4 ${w}`} />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

function ReviewBody({ review, onRerun, rerunning }: { review: ReviewDetail; onRerun: () => void; rerunning: boolean }) {
  if (isActiveStatus(review.status)) return <ReviewInFlight status={review.status} />;
  if (review.status === "failed") {
    return <ReviewFailure error={review.error ?? (review.review || null)} onRetry={onRerun} retrying={rerunning} />;
  }
  if (review.result) {
    return (
      <Tabs defaultValue="findings" className="gap-6">
        <TabsList>
          <TabsTrigger value="findings">Findings</TabsTrigger>
          <TabsTrigger value="comment">Posted comment</TabsTrigger>
        </TabsList>
        <TabsContent value="findings">
          <ReviewFindings result={review.result} />
        </TabsContent>
        <TabsContent value="comment">
          <ReviewMarkdown content={review.review} />
        </TabsContent>
      </Tabs>
    );
  }
  if (review.review) return <ReviewMarkdown content={review.review} />;
  return <EmptyState title="This review is empty" description="The model returned no content. Run it again." />;
}

export function ReviewDetailView({ id }: { id: string }) {
  const { data: review, isLoading, error, refetch, isRefetching } = useReview(id);
  const rerun = useRerunReview(id);

  if (isLoading) return <ReviewDetailSkeleton />;

  if (error || !review) {
    const notFound = !review && (!error || error.message === "Review not found");
    return (
      <div className="space-y-6">
        <BackToReviews />
        {!notFound ? (
          <ErrorState title="Couldn't load this review" error={error} onRetry={() => refetch()} retrying={isRefetching} />
        ) : (
          <EmptyState
            title="Review not found"
            description="It may have been deleted along with its repository, or it belongs to another account."
            action={
              <Button asChild size="sm" variant="outline">
                <Link href={ROUTES.reviews}>Back to reviews</Link>
              </Button>
            }
          />
        )}
      </div>
    );
  }

  const onRerun = () => rerun.mutate();
  return (
    <div className="space-y-8">
      <ReviewHeader review={review} onRerun={onRerun} rerunning={rerun.isPending} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <ReviewBody review={review} onRerun={onRerun} rerunning={rerun.isPending} />
        </div>
        <ReviewMeta review={review} />
      </div>
    </div>
  );
}
