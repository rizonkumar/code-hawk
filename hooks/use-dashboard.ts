"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getContributionGraphData,
  getDashboardStatus,
  getMonthlyActivity,
  getReviewStats,
} from "@/module/dashboard/actions";
import { unwrap } from "./action-result";
import { queryKeys } from "./query-keys";

const GITHUB_STALE_MS = 5 * 60_000;

/** Caret's own review stats (no GitHub calls). Polls while reviews are in flight. */
export function useReviewStats() {
  return useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: async () => unwrap(await getReviewStats()),
    refetchInterval: (query) => {
      const s = query.state.data?.reviewsByStatus;
      return s && s.pending + s.processing > 0 ? 5000 : false;
    },
  });
}

export function useGithubTotals() {
  return useQuery({
    queryKey: queryKeys.githubTotals,
    queryFn: async () => unwrap(await getDashboardStatus()),
    staleTime: GITHUB_STALE_MS,
    refetchOnWindowFocus: false,
  });
}

export function useContributions() {
  return useQuery({
    queryKey: queryKeys.contributions,
    queryFn: async () => unwrap(await getContributionGraphData()),
    staleTime: GITHUB_STALE_MS,
    refetchOnWindowFocus: false,
  });
}

export function useMonthlyActivity() {
  return useQuery({
    queryKey: queryKeys.monthlyActivity,
    queryFn: async () => unwrap(await getMonthlyActivity()),
    staleTime: GITHUB_STALE_MS,
    refetchOnWindowFocus: false,
  });
}
