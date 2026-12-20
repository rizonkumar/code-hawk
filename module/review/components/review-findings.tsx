"use client";

import { cn } from "@/lib/utils";
import type { ReviewIssue, StructuredReview } from "../hooks/types";
import { ReviewMarkdown } from "./review-markdown";
import { SEVERITIES } from "./severity";

function SeverityTag({ severity }: { severity: ReviewIssue["severity"] }) {
  const s = SEVERITIES.find((x) => x.key === severity)!;
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-sm px-1.5 font-mono text-[11px] leading-none",
        s.text,
        s.soft
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", s.dot)} />
      {severity}
    </span>
  );
}

function IssueItem({ issue, index }: { issue: ReviewIssue; index: number }) {
  return (
    <li className="grid gap-3 px-4 py-4 sm:grid-cols-[2.5rem_1fr] sm:px-5">
      <span className="hidden pt-0.5 font-mono text-xs text-muted-foreground tabular-nums sm:block">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <SeverityTag severity={issue.severity} />
          <code className="min-w-0 truncate font-mono text-xs text-muted-foreground">
            {issue.file}
            {issue.line ? <span className="text-foreground/80">:{issue.line}</span> : null}
          </code>
        </div>
        <p className="font-medium text-foreground text-pretty">{issue.title}</p>
        {issue.detail && (
          <ReviewMarkdown content={issue.detail} className="text-sm [&_p]:my-1.5 text-muted-foreground" />
        )}
        {issue.suggestion && (
          <div className="pt-1">
            <p className="eyebrow pb-1">Suggestion</p>
            <ReviewMarkdown content={issue.suggestion} className="text-sm [&_p]:my-1.5" />
          </div>
        )}
      </div>
    </li>
  );
}

const ORDER = { critical: 0, major: 1, minor: 2, nit: 3 } as const;

export function ReviewFindings({ result }: { result: StructuredReview }) {
  const issues = [...result.issues].sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);

  return (
    <div className="space-y-8">
      <section aria-labelledby="summary-h" className="space-y-3">
        <h2 id="summary-h" className="eyebrow">Summary</h2>
        <ReviewMarkdown content={result.summary} className="[&>*:first-child]:mt-0" />
      </section>

      <section aria-labelledby="issues-h" className="space-y-3">
        <h2 id="issues-h" className="eyebrow">
          Findings <span className="tabular-nums">({issues.length})</span>
        </h2>
        {issues.length === 0 ? (
          <p className="rounded-lg border px-5 py-4 text-sm text-muted-foreground">
            Nothing to flag in this diff.
          </p>
        ) : (
          <ol className="divide-y overflow-hidden rounded-lg border bg-card">
            {issues.map((issue, i) => (
              <IssueItem key={`${issue.file}-${issue.line}-${i}`} issue={issue} index={i} />
            ))}
          </ol>
        )}
      </section>

      {result.walkthrough.length > 0 && (
        <section aria-labelledby="walk-h" className="space-y-3">
          <h2 id="walk-h" className="eyebrow">Walkthrough</h2>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40">
                <tr>
                  <th scope="col" className="eyebrow h-9 px-4 text-left font-normal">File</th>
                  <th scope="col" className="eyebrow h-9 px-4 text-left font-normal">Change</th>
                </tr>
              </thead>
              <tbody>
                {result.walkthrough.map((w, i) => (
                  <tr key={`${w.file}-${i}`} className="border-b align-top last:border-b-0">
                    <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-foreground">
                      {w.file}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{w.change}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {result.strengths.length > 0 && (
        <section aria-labelledby="strengths-h" className="space-y-3">
          <h2 id="strengths-h" className="eyebrow">What&apos;s good</h2>
          <ul className="space-y-2 text-sm">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-success" />
                <span className="text-foreground/90">{s}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.mermaid && (
        <section aria-labelledby="diagram-h" className="space-y-3">
          <h2 id="diagram-h" className="eyebrow">Change diagram</h2>
          <ReviewMarkdown content={"```mermaid\n" + result.mermaid.trim() + "\n```"} />
        </section>
      )}
    </div>
  );
}
