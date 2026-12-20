"use client";

import { ActivityCalendar } from "react-activity-calendar";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  data?: { totalContributions: number; contributions: { date: string; count: number; level: number }[] };
  loading?: boolean;
}

/** Two-stop scale from the muted surface to hawk amber; the library interpolates with color-mix. */
const SCALE = ["var(--muted)", "var(--primary)"];

export function ContributionGraph({ data, loading }: Props) {
  const { resolvedTheme } = useTheme();

  if (loading || !data) return <Skeleton className="h-[128px] w-full" />;

  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1 [&_text]:fill-muted-foreground [&_text]:font-mono">
      <ActivityCalendar
        data={data.contributions}
        blockSize={11}
        blockMargin={3}
        blockRadius={2}
        fontSize={11}
        showWeekdayLabels={false}
        showTotalCount={false}
        showColorLegend
        colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
        theme={{ light: SCALE, dark: SCALE }}
        labels={{ legend: { less: "less", more: "more" } }}
      />
    </div>
  );
}
