import { PageHeaderSkeleton } from "@/module/dashboard/components/page-skeleton";
import { RepositoryListSkeleton } from "@/module/repository/components/repositories-view";

export default function Loading() {
  return (
    <div aria-busy>
      <PageHeaderSkeleton />
      <RepositoryListSkeleton />
    </div>
  );
}
