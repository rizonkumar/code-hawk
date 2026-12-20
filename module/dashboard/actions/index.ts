"use server";

import prisma from "@/lib/db";
import { computeReviewStats, type ReviewStats } from "@/lib/reviews";
import { authedAction } from "@/lib/session";
import type { ActionResult } from "@/module/ai/types";
import {
  getAuthenticatedGithubClient,
  fetchUserContributions,
} from "@/module/github/lib/github";
import { ContributionCalendar } from "@/module/github/types/contributionData";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTHS_TO_SHOW = 6;
const CONTRIBUTIONS_PER_LEVEL = 3;
const MAX_CONTRIBUTION_LEVEL = 4;
const PULL_REQUEST_SEARCH_LIMIT = 100;

const normalizeCalendarData = (
  calendar: ContributionCalendar | ContributionCalendar[] | undefined
): ContributionCalendar | null => {
  if (!calendar) return null;
  return Array.isArray(calendar) ? calendar[0] : calendar;
};

const initializeMonthlyData = (monthsBack: number = MONTHS_TO_SHOW) => {
  const monthlyData: Record<
    string,
    { commits: number; pullRequests: number; reviews: number }
  > = {};
  const currentDate = new Date();

  for (let i = monthsBack - 1; i >= 0; i--) {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - i,
      1
    );
    const monthKey = MONTH_NAMES[date.getMonth()];
    monthlyData[monthKey] = { commits: 0, pullRequests: 0, reviews: 0 };
  }

  return monthlyData;
};

const processMonthlyCommits = (
  calendarData: ContributionCalendar,
  monthlyData: Record<
    string,
    { commits: number; pullRequests: number; reviews: number }
  >
) => {
  if (!calendarData?.weeks) return;

  calendarData.weeks.forEach((week) => {
    week.contributionDays.forEach((day) => {
      const date = new Date(day.date);
      const monthKey = MONTH_NAMES[date.getMonth()];
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].commits += day.contributionCount;
      }
    });
  });
};

export async function getContributionGraphData() {
  return authedAction(async () => {
    const { octokit, user } = await getAuthenticatedGithubClient();
    const calendar = await fetchUserContributions(octokit, user.login);

    const calendarData = normalizeCalendarData(calendar);
    if (!calendarData?.weeks) {
      throw new Error("Invalid contribution data structure");
    }

    const contributions = calendarData.weeks.flatMap((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: Math.min(
          MAX_CONTRIBUTION_LEVEL,
          Math.floor(day.contributionCount / CONTRIBUTIONS_PER_LEVEL)
        ),
      }))
    );

    return {
      contributions,
      totalContributions: calendarData.totalContributions,
    };
  });
}

/** GitHub totals plus Caret's own repository and review statistics. */
export async function getDashboardStatus() {
  return authedAction(async () => {
    const { octokit, user, userId } = await getAuthenticatedGithubClient();

    const [commitsResult, pullRequestsResult, totalRepositories, stats] =
      await Promise.all([
        octokit.rest.search.commits({ q: `author:${user.login}`, per_page: 1 }),
        octokit.rest.search.issuesAndPullRequests({
          q: `author:${user.login} type:pr`,
          per_page: 1,
        }),
        prisma.repository.count({ where: { userId } }),
        computeReviewStats(userId),
      ]);

    return {
      totalRepositories,
      totalCommits: commitsResult.data.total_count || 0,
      totalPullRequests: pullRequestsResult.data.total_count || 0,
      ...stats,
    };
  });
}

/** Review statistics only (no GitHub calls). */
export async function getReviewStats(): Promise<ActionResult<ReviewStats>> {
  return authedAction(computeReviewStats);
}

type MonthlyData = ReturnType<typeof initializeMonthlyData>;

const incrementMonth = (
  monthlyData: MonthlyData,
  date: Date,
  field: "pullRequests" | "reviews"
) => {
  const bucket = monthlyData[MONTH_NAMES[date.getMonth()]];
  if (bucket) bucket[field] += 1;
};

function monthsAgo(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() - months, 1);
  date.setHours(0, 0, 0, 0);
  return date;
}

/** GitHub commits and pull requests since a date; empty when GitHub is unreachable. */
async function fetchGithubActivity(since: Date) {
  try {
    const { octokit, user } = await getAuthenticatedGithubClient();
    const [calendar, pullRequests] = await Promise.all([
      fetchUserContributions(octokit, user.login),
      octokit.rest.search.issuesAndPullRequests({
        q: `author:${user.login} type:pr created:>=${since.toISOString().split("T")[0]}`,
        per_page: PULL_REQUEST_SEARCH_LIMIT,
      }),
    ]);
    return { calendar: normalizeCalendarData(calendar), pullRequests: pullRequests.data.items };
  } catch (error) {
    console.error("GitHub activity unavailable:", error);
    return { calendar: null, pullRequests: [] };
  }
}

/**
 * Commits, pull requests and Caret reviews per month for the last six months.
 * Review counts come from the database, so they show even when GitHub is unreachable.
 */
export async function getMonthlyActivity() {
  return authedAction(async (userId) => {
    const since = monthsAgo(MONTHS_TO_SHOW - 1);
    const [reviews, github] = await Promise.all([
      prisma.review.findMany({
        where: { repository: { userId }, createdAt: { gte: since } },
        select: { createdAt: true },
      }),
      fetchGithubActivity(since),
    ]);

    const monthlyData = initializeMonthlyData();
    if (github.calendar) processMonthlyCommits(github.calendar, monthlyData);
    reviews.forEach((review) => incrementMonth(monthlyData, review.createdAt, "reviews"));
    github.pullRequests.forEach((pr) =>
      incrementMonth(monthlyData, new Date(pr.created_at), "pullRequests")
    );

    return Object.entries(monthlyData).map(([month, data]) => ({ month, ...data }));
  });
}
