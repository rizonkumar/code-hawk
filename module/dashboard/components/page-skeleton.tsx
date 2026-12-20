import { Skeleton } from "@/components/ui/skeleton";

/** Header-shaped skeleton shared by route-level loading.tsx files. */
export function PageHeaderSkeleton() {
  return (
    <div className="space-y-2 pb-6" aria-hidden>
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-7 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
    </div>
  );
}
