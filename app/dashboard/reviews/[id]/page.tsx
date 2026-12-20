import type { Metadata } from "next";
import { ReviewDetailView } from "@/module/review/components/review-detail-view";

export const metadata: Metadata = { title: "Review" };

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReviewDetailView id={id} />;
}
