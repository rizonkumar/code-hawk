import type {
  IssueCounts,
  IssueSeverity,
  ReviewIssue,
  ReviewVerdict,
  StructuredReview,
} from "../types";
import type { PreparedDiff } from "./diff";
import type { GeneratedReview } from "./generate";

/** Hidden marker used to find and update our own PR comment. */
export const REVIEW_COMMENT_MARKER = "<!-- caret-review -->";
/** Markers we recognize when updating an existing comment (includes the pre-rebrand one). */
const LEGACY_COMMENT_MARKER = "<!-- code-hawk-review -->";
export const KNOWN_COMMENT_MARKERS = [REVIEW_COMMENT_MARKER, LEGACY_COMMENT_MARKER];

const SEVERITY_ORDER: IssueSeverity[] = ["critical", "major", "minor", "nit"];

const SEVERITY_LABEL: Record<IssueSeverity, string> = {
  critical: "🔴 Critical",
  major: "🟠 Major",
  minor: "🟡 Minor",
  nit: "🔵 Nit",
};

const VERDICT_LABEL: Record<ReviewVerdict, string> = {
  APPROVE: "✅ Approve",
  REQUEST_CHANGES: "🔄 Request changes",
  NEEDS_DISCUSSION: "💬 Needs discussion",
};

export interface RenderMeta {
  providerName: string;
  modelId: string;
  headSha?: string | null;
  diff: PreparedDiff;
  fallbackReason?: string;
}

const pluralize = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

const escapeCell = (value: string) =>
  value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

function renderIssue(issue: ReviewIssue): string {
  const location = issue.line ? `${issue.file}:${issue.line}` : issue.file;
  const lines = [`- **${issue.title}** — \`${location}\``, `  ${issue.detail}`];
  if (issue.suggestion?.trim()) {
    const suggestion = issue.suggestion.trim();
    lines.push(
      suggestion.includes("```")
        ? `  **Suggestion:**\n\n${suggestion}`
        : `  **Suggestion:** ${suggestion}`
    );
  }
  return lines.join("\n\n");
}

function renderCounts(counts: IssueCounts): string {
  const parts = SEVERITY_ORDER.filter((s) => counts[s] > 0).map(
    (s) => `${counts[s]} ${s}`
  );
  return parts.length ? parts.join(" · ") : "no issues";
}

function renderStructured(review: StructuredReview, counts: IssueCounts): string {
  const out: string[] = [];

  out.push(
    `**Verdict:** ${VERDICT_LABEL[review.verdict]} &nbsp;·&nbsp; ${renderCounts(counts)}`
  );
  out.push(`### Summary\n${review.summary}`);

  if (review.walkthrough.length > 0) {
    const rows = review.walkthrough
      .map((w) => `| \`${escapeCell(w.file)}\` | ${escapeCell(w.change)} |`)
      .join("\n");
    out.push(
      `<details>\n<summary><strong>Walkthrough</strong> (${pluralize(review.walkthrough.length, "file")})</summary>\n\n| File | Change |\n| --- | --- |\n${rows}\n\n</details>`
    );
  }

  const mermaid = review.mermaid
    ?.replace(/^```(?:mermaid)?\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();
  if (mermaid) {
    out.push(
      `<details>\n<summary><strong>Sequence diagram</strong></summary>\n\n\`\`\`mermaid\n${mermaid}\n\`\`\`\n\n</details>`
    );
  }

  if (review.issues.length > 0) {
    const groups = SEVERITY_ORDER.map((severity) => {
      const issues = review.issues.filter((i) => i.severity === severity);
      if (issues.length === 0) return null;
      return `#### ${SEVERITY_LABEL[severity]} (${issues.length})\n\n${issues.map(renderIssue).join("\n\n")}`;
    }).filter(Boolean);
    out.push(`### Issues\n\n${groups.join("\n\n")}`);
  } else {
    out.push("### Issues\nNo issues found.");
  }

  if (review.strengths.length > 0) {
    out.push(
      `### Strengths\n${review.strengths.map((s) => `- ${s}`).join("\n")}`
    );
  }

  return out.join("\n\n");
}

function renderDiffNotes(diff: PreparedDiff): string | null {
  const notes: string[] = [];
  if (diff.truncated.length > 0) {
    notes.push(
      `The diff was too large to review in full. Partially reviewed or skipped: ${diff.truncated
        .map((f) => `\`${f}\``)
        .join(", ")}.`
    );
  }
  if (diff.skipped.length > 0) {
    notes.push(
      `Not reviewed (lockfiles, generated or binary): ${diff.skipped
        .map((f) => `\`${f}\``)
        .join(", ")}.`
    );
  }
  return notes.length ? notes.map((n) => `> [!NOTE]\n> ${n}`).join("\n\n") : null;
}

/** Renders the final PR comment body (also stored on Review.review). */
export function renderReviewComment(
  generated: GeneratedReview,
  meta: RenderMeta
): string {
  const body =
    generated.kind === "structured"
      ? renderStructured(generated.review, generated.issueCounts)
      : generated.markdown;

  const footerBits = [
    `Reviewed by **Caret** with \`${meta.modelId}\` (${meta.providerName})`,
    meta.headSha ? `at \`${meta.headSha.slice(0, 7)}\`` : null,
  ].filter(Boolean);

  return [
    REVIEW_COMMENT_MARKER,
    "## Caret review",
    meta.fallbackReason ? `> [!WARNING]\n> ${meta.fallbackReason}` : null,
    body,
    renderDiffNotes(meta.diff),
    "---",
    `<sub>${footerBits.join(" ")}. AI reviews can be wrong; verify suggestions before applying them.</sub>`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
