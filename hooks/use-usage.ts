"use client";

import { useQuery } from "@tanstack/react-query";
import { getUsageSummary } from "@/module/payment/actions";
import type { UsageMeter, UsageSummary } from "@/module/payment/lib/subscription";
import { unwrap } from "./action-result";
import { queryKeys } from "./query-keys";

export type { UsageMeter, UsageSummary };

export function useUsage() {
  return useQuery<UsageSummary>({
    queryKey: queryKeys.usage,
    queryFn: async () => unwrap(await getUsageSummary()),
    staleTime: 60_000,
  });
}

export const usagePercent = (line: UsageMeter) =>
  line.limit ? Math.min(100, Math.round((line.used / line.limit) * 100)) : 0;

export const isAtLimit = (line: UsageMeter | undefined) =>
  !!line && line.limit !== null && line.used >= line.limit;
