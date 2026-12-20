"use server";

import { authedAction } from "@/lib/session";
import type { ActionResult } from "@/module/ai/types";
import { computeUsage, type UsageSummary } from "../lib/subscription";

/** Reviews this month and connected repositories vs. the plan limits. */
export async function getUsageSummary(): Promise<ActionResult<UsageSummary>> {
  return authedAction(computeUsage);
}
