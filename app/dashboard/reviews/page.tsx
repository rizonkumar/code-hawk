import type { Metadata } from "next";
import { ReviewsView } from "@/module/review/components/reviews-view";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ repo?: string; status?: string }>;
}) {
  const { repo, status } = await searchParams;
  return <ReviewsView initialRepositoryId={repo} initialStatus={status} />;
}
