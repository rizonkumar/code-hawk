"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/components/app/routes";
import { useContributions, useGithubTotals, useMonthlyActivity, useReviewStats } from "@/hooks/use-dashboard";
import { useUsage } from "@/hooks/use-usage";
import { useAiSettings } from "@/module/ai/hooks/use-ai-settings";
import { ReviewsTable, ReviewsTableSkeleton } from "@/module/review/components/reviews-table";
import { totalIssues } from "@/module/review/components/severity";
import { PageHeader, SectionHeading } from "./page-header";
import { EmptyState, ErrorState } from "./states";
import { StatStrip, type Stat } from "./stat-strip";
import { MonthlyActivity } from "./monthly-activity";
import { ContributionGraph } from "./contribution-graph";
import { OnboardingChecklist, type OnboardingStep } from "./onboarding-checklist";

function useOnboardingSteps(): OnboardingStep[] | null {
  const usage = useUsage();
  const ai = useAiSettings();
  const stats = useReviewStats();
  if (!usage.data || !ai.data || !stats.data) return null;
  const aiReady = ai.data.providers.some((p) => p.id === ai.data.provider && p.configured);
  return [
    { id: "github", title: "Sign in with GitHub", description: "", done: true },
    { id: "repo", title: "Connect a repository", description: "Caret installs a webhook and indexes the code.", done: usage.data.repositories.used > 0, href: ROUTES.repositories, cta: "Connect" },
    { id: "ai", title: "Choose an AI model", description: "Gemini works out of the box. Use your own key or Ollama for privacy.", done: aiReady, href: ROUTES.settingsTab("ai"), cta: "Choose" },
    { id: "pr", title: "Open a pull request", description: "Caret posts its review on GitHub within a minute.", done: stats.data.totalReviews > 0 },
  ];
}

export function OverviewView() {
  const stats = useReviewStats();
  const github = useGithubTotals();
  const usage = useUsage();
  const monthly = useMonthlyActivity();
  const contributions = useContributions();
  const steps = useOnboardingSteps();

  const s = stats.data;
  const tiles: Stat[] = [
    { label: "Reviews", value: s?.totalReviews ?? 0, sub: s && `${s.reviewsByStatus.completed} completed · ${s.reviewsByStatus.failed} failed` },
    { label: "Issues found", value: s ? totalIssues(s.issueTotals) : 0, sub: s && `${s.issueTotals.critical} critical · ${s.issueTotals.major} major` },
    { label: "Repositories", value: usage.data?.repositories.used ?? 0, sub: usage.data && `of ${usage.data.repositories.limit ?? "unlimited"} on ${usage.data.tier.toLowerCase()} plan` },
    { label: "PRs authored", value: github.data?.totalPullRequests.toLocaleString() ?? "—", sub: github.data ? `${github.data.totalCommits.toLocaleString()} commits on GitHub` : "from GitHub" },
  ];

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Overview" title="What Caret has been reading" description="Reviews, findings and your GitHub activity at a glance." />
      {steps && <OnboardingChecklist steps={steps} />}
      {stats.error ? (
        <ErrorState title="Couldn't load review stats" error={stats.error} onRetry={() => stats.refetch()} retrying={stats.isRefetching} />
      ) : (
        <StatStrip stats={tiles} loading={stats.isLoading} />
      )}
      <section>
        <SectionHeading
          title="Recent reviews"
          action={
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href={ROUTES.reviews}>All reviews</Link>
            </Button>
          }
        />
        {stats.isLoading && <ReviewsTableSkeleton rows={4} />}
        {s && s.recentReviews.length > 0 && <ReviewsTable reviews={s.recentReviews} compact />}
        {s?.recentReviews.length === 0 && (
          <EmptyState title="No reviews yet" description="Open a pull request on a connected repository and it shows up here." />
        )}
      </section>
      <section>
        <SectionHeading title="Last six months" />
        {monthly.error ? (
          <ErrorState title="Couldn't load activity from GitHub" error={monthly.error} onRetry={() => monthly.refetch()} />
        ) : (
          <div className="rounded-lg border bg-card p-5">
            <MonthlyActivity data={monthly.data} loading={monthly.isLoading} />
          </div>
        )}
      </section>
      <section>
        <SectionHeading
          title="GitHub contributions"
          action={contributions.data && <span className="font-mono text-xs text-muted-foreground tabular-nums">{contributions.data.totalContributions.toLocaleString()} this year</span>}
        />
        {contributions.error ? (
          <ErrorState title="Couldn't load contributions from GitHub" error={contributions.error} onRetry={() => contributions.refetch()} />
        ) : (
          <div className="rounded-lg border bg-card p-5">
            <ContributionGraph data={contributions.data} loading={contributions.isLoading} />
          </div>
        )}
      </section>
    </div>
  );
}
