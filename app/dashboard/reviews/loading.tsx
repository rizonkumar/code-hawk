import { PageHeaderSkeleton } from "@/module/dashboard/components/page-skeleton";
import { ReviewsTableSkeleton } from "@/module/review/components/reviews-table";

export default function Loading() {
  return (
    <div aria-busy>
      <PageHeaderSkeleton />
      <ReviewsTableSkeleton rows={6} />
    </div>
  );
}
