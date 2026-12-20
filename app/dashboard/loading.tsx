import { Skeleton } from "@/components/ui/skeleton";
import { PageHeaderSkeleton } from "@/module/dashboard/components/page-skeleton";
import { ReviewsTableSkeleton } from "@/module/review/components/reviews-table";

export default function Loading() {
  return (
    <div className="space-y-10" aria-busy>
      <PageHeaderSkeleton />
      <Skeleton className="h-[108px] w-full" />
      <ReviewsTableSkeleton rows={4} />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
