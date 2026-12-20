import prisma from "@/lib/db";
import { REVIEW_STATUS } from "@/module/ai/lib/constants";

/**
 * Plan limits. No payment provider is integrated: every user is FREE unless
 * `user.subscriptionTier` is set to PRO manually. Usage is derived from the
 * source tables, so it can never drift: only completed reviews count.
 */

export type SubscriptionTier = "FREE" | "PRO";

interface TierLimits {
  /** null = unlimited */
  repositories: number | null;
  reviewsPerMonth: number | null;
}

const TIER_LIMITS: Record<SubscriptionTier, TierLimits> = {
  FREE: { repositories: 5, reviewsPerMonth: 50 },
  PRO: { repositories: null, reviewsPerMonth: null },
};

export interface UsageMeter {
  used: number;
  limit: number | null;
  remaining: number | null;
}

export interface UsageSummary {
  tier: SubscriptionTier;
  periodStart: Date;
  periodEnd: Date;
  reviews: UsageMeter;
  repositories: UsageMeter;
}

const meter = (used: number, limit: number | null): UsageMeter => ({
  used,
  limit,
  remaining: limit === null ? null : Math.max(0, limit - used),
});

const hasRoom = ({ remaining }: UsageMeter) =>
  remaining === null || remaining > 0;

function currentPeriod(now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, end };
}

async function getUserTier(userId: string): Promise<SubscriptionTier> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionTier: true },
  });
  return user?.subscriptionTier === "PRO" ? "PRO" : "FREE";
}

export async function computeUsage(userId: string): Promise<UsageSummary> {
  const { start, end } = currentPeriod();
  const [tier, reviewsUsed, repositoriesUsed] = await Promise.all([
    getUserTier(userId),
    prisma.review.count({
      where: {
        repository: { userId },
        status: REVIEW_STATUS.COMPLETED,
        createdAt: { gte: start, lt: end },
      },
    }),
    prisma.repository.count({ where: { userId } }),
  ]);
  const limits = TIER_LIMITS[tier];

  return {
    tier,
    periodStart: start,
    periodEnd: end,
    reviews: meter(reviewsUsed, limits.reviewsPerMonth),
    repositories: meter(repositoriesUsed, limits.repositories),
  };
}

export async function canConnectRepository(userId: string): Promise<boolean> {
  return hasRoom((await computeUsage(userId)).repositories);
}

export async function canCreateReview(userId: string): Promise<boolean> {
  return hasRoom((await computeUsage(userId)).reviews);
}
