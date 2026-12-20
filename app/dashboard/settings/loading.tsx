import { Skeleton } from "@/components/ui/skeleton";
import { PageHeaderSkeleton } from "@/module/dashboard/components/page-skeleton";

export default function Loading() {
  return (
    <div aria-busy className="space-y-8">
      <PageHeaderSkeleton />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-64 w-full max-w-2xl" />
    </div>
  );
}
