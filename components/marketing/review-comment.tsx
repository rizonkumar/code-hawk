import { MessageSquare } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { SeverityPill } from "@/components/marketing/severity-pill";
import { DiffLine } from "@/components/marketing/diff-line";
import { DEMO_COMMENT, DEMO_SUGGESTION } from "@/components/marketing/data/demo-diff";

/** Caret's comment as it appears in the PR conversation. */
export function ReviewComment() {
  return (
    <div className="rounded-md border border-border bg-card">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border px-3 py-2 text-[13px]">
        <span className="inline-flex size-5 items-center justify-center rounded bg-foreground text-background">
          <LogoMark className="size-3.5" />
        </span>
        <span className="font-medium">caret</span>
        <span className="rounded border border-border px-1 font-mono text-[10px] leading-4 text-muted-foreground">
          bot
        </span>
        <span className="text-muted-foreground">reviewed just now</span>
        <SeverityPill severity="critical" className="ml-auto" />
      </div>

      <div className="space-y-3 px-3 py-3 text-[13px] leading-relaxed">
        <p className="flex flex-wrap items-baseline gap-x-2 font-medium">
          {DEMO_COMMENT.title}
          <span className="font-mono text-[11px] font-normal text-muted-foreground">
            {DEMO_COMMENT.where}
          </span>
        </p>
        <p className="text-muted-foreground">{DEMO_COMMENT.body}</p>

        <div className="overflow-hidden rounded border border-border">
          <p className="border-b border-border bg-muted/50 px-2.5 py-1 text-[11px] text-muted-foreground">
            Suggested change
          </p>
          {DEMO_SUGGESTION.map((line) => (
            <DiffLine
              key={line.code}
              line={line}
              showNumber={false}
              className="text-[11.5px] leading-5"
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5 font-mono text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare className="size-3" aria-hidden="true" />
            {DEMO_COMMENT.footer}
          </span>
          <span>{DEMO_COMMENT.model}</span>
        </div>
      </div>
    </div>
  );
}
