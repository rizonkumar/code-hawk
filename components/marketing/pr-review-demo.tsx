import { GitPullRequest } from "lucide-react";
import { DiffLine } from "@/components/marketing/diff-line";
import { ReviewComment } from "@/components/marketing/review-comment";
import {
  DEMO_DIFF,
  DEMO_PR,
  FLAGGED_LINE,
  FLAGGED_TOKEN,
  FLAG_NOTE,
  diffStats,
  type DiffLineData,
} from "@/components/marketing/data/demo-diff";

const stats = diffStats(DEMO_DIFF);
const CODE_TEXT = "text-[12px] leading-6 sm:text-[12.5px]";

/**
 * Compiler-style annotation: amber carets under the flagged token.
 * Mono font, so the token's column maps 1:1 to `ch` units.
 */
function CaretAnnotation({ line }: { line: DiffLineData }) {
  const column = line.code.indexOf(FLAGGED_TOKEN);
  return (
    <div
      className={`grid grid-cols-[3.5rem_1fr] bg-primary/10 font-mono font-medium text-primary animate-land [animation-delay:300ms] ${CODE_TEXT}`}
    >
      <span aria-hidden="true" />
      <span className="overflow-hidden text-ellipsis whitespace-pre pr-4" style={{ paddingLeft: `${column}ch` }}>
        <span aria-hidden="true">{"^".repeat(FLAGGED_TOKEN.length)} </span>
        <span className="sr-only">Flagged: </span>
        {FLAG_NOTE}
      </span>
    </div>
  );
}

/**
 * Faux GitHub pull request: the diff, then Caret's review comment.
 * The landing page's single motion moment: the caret annotation, then the comment, land.
 */
export function PrReviewDemo() {
  return (
    <figure
      aria-label="Example: Caret comments on a pull request diff"
      className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground"
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success">
          <GitPullRequest className="size-3" strokeWidth={2} aria-hidden="true" />
          Open
        </span>
        <p className="min-w-0 truncate text-sm">
          <span className="font-medium">{DEMO_PR.title}</span>{" "}
          <span className="text-muted-foreground">#{DEMO_PR.number}</span>
        </p>
        <span className="ml-auto hidden font-mono text-[11px] text-muted-foreground sm:inline">
          {DEMO_PR.repo}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-4 py-2 font-mono text-[12px]">
        <span className="truncate">{DEMO_PR.file}</span>
        <span className="shrink-0 tabular-nums">
          <span className="text-added">+{stats.added}</span>{" "}
          <span className="text-removed">−{stats.removed}</span>
        </span>
      </div>

      <div className="py-2">
        {DEMO_DIFF.map((line) => {
          const flagged = line.kind === "add" && line.n === FLAGGED_LINE;
          return (
            <div key={`${line.kind}-${line.n}`}>
              <DiffLine line={line} flagged={flagged} className={CODE_TEXT} />
              {flagged ? <CaretAnnotation line={line} /> : null}
            </div>
          );
        })}
      </div>

      <div className="border-t border-border bg-background p-3 animate-land [animation-delay:600ms] sm:p-4">
        <ReviewComment />
      </div>
    </figure>
  );
}
