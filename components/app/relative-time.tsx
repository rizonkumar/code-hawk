import { relativeTime } from "./format";
import { cn } from "@/lib/utils";

/** <time> with a relative label. Hydration warnings are suppressed: "now" differs between server and client. */
export function RelativeTime({ date, className }: { date: Date | string; className?: string }) {
  const d = new Date(date);
  return (
    <time
      dateTime={d.toISOString()}
      title={d.toLocaleString()}
      suppressHydrationWarning
      className={cn("font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums", className)}
    >
      {relativeTime(d)}
    </time>
  );
}
