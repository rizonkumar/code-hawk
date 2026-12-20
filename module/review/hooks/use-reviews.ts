"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getReviewById, getReviews } from "@/module/review/actions";
import { rerunReview } from "@/module/ai/actions";
import { queryKeys } from "@/hooks/query-keys";
import { unwrap } from "@/hooks/action-result";
import { ROUTES } from "@/components/app/routes";
import { isActiveStatus, type ReviewFilters, type ReviewListItem } from "./types";

const POLL_MS = 4000;
const ALL = "all";

/** All recent reviews for the current user. Polls while any review is in flight. */
export function useReviews() {
  return useQuery({
    queryKey: queryKeys.reviews,
    queryFn: () => getReviews(),
    refetchInterval: (query) =>
      query.state.data?.some((r) => isActiveStatus(r.status)) ? POLL_MS : false,
  });
}

const matchesSearch = (r: ReviewListItem, q: string) =>
  `${r.pullRequestTitle} ${r.repository.fullName} #${r.pullRequestNumber}`.toLowerCase().includes(q);

/** Client-side filtering: the list is small (latest 50) and filters feel instant. */
export function filterReviews(reviews: ReviewListItem[], filters: ReviewFilters) {
  const q = filters.search?.trim().toLowerCase() ?? "";
  const status = filters.status ?? ALL;
  const repositoryId = filters.repositoryId ?? ALL;
  return reviews.filter(
    (r) =>
      (status === ALL || r.status === status) &&
      (repositoryId === ALL || r.repository.id === repositoryId) &&
      (!q || matchesSearch(r, q))
  );
}

/** A single review. Polls while pending/processing. */
export function useReview(id: string) {
  return useQuery({
    queryKey: queryKeys.review(id),
    queryFn: async () => unwrap(await getReviewById(id)),
    refetchInterval: (query) => {
      const data = query.state.data;
      return data && isActiveStatus(data.status) ? POLL_MS : false;
    },
    retry: (count, error) => error.message !== "Review not found" && count < 2,
  });
}

/** Re-running creates a new review record; we navigate to it so the user can watch it. */
export function useRerunReview(id: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async () => unwrap(await rerunReview(id)),
    onSuccess: ({ reviewId }) => {
      toast.success("Review queued. Caret is on it.");
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews, exact: true });
      queryClient.invalidateQueries({ queryKey: queryKeys.usage });
      router.push(ROUTES.review(reviewId));
    },
    onError: (error) => toast.error(error.message),
  });
}
