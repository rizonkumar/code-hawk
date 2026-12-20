import type { PreparedDiff } from "./diff";

export interface ReviewPromptInput {
  title: string;
  description: string;
  diff: PreparedDiff;
  context: string[];
  customInstructions: string | null;
}

export const REVIEW_SYSTEM_PROMPT = `You are Caret, a senior software engineer reviewing a GitHub pull request.

Review for correctness, security, performance, error handling, maintainability and tests.
- Report only concrete, actionable issues that are visible in the diff. Do not invent problems or nitpick formatting a linter would catch.
- Reference the file path and, when possible, the line number in the new version of the file.
- Prefer a short suggestion (with a small code snippet when it helps) over a long explanation.
- Acknowledge real strengths briefly; skip generic praise.
- Verdict: APPROVE when there are no critical or major issues; REQUEST_CHANGES when there is at least one critical issue or several major ones; NEEDS_DISCUSSION when the main concern is a design decision rather than a defect.
- Mermaid diagrams are optional. Only include one when the change involves a meaningful flow between components. Use simple participant names and short alphanumeric labels without quotes, braces or parentheses.`;

export function buildReviewPrompt({
  title,
  description,
  diff,
  context,
  customInstructions,
}: ReviewPromptInput): string {
  const sections = [
    `## Pull request\n**Title:** ${title}\n**Description:** ${description.trim() || "No description provided."}`,
  ];

  if (context.length > 0) {
    sections.push(
      `## Related code from the repository (for context only, not part of the change)\n${context
        .map((chunk) => `\`\`\`\n${chunk}\n\`\`\``)
        .join("\n\n")}`
    );
  }

  const notes: string[] = [];
  if (diff.skipped.length > 0) {
    notes.push(
      `Skipped (lockfiles, generated or binary): ${diff.skipped.join(", ")}`
    );
  }
  if (diff.truncated.length > 0) {
    notes.push(
      `Truncated or omitted to fit the context window: ${diff.truncated.join(", ")}. Do not speculate about code you cannot see.`
    );
  }

  sections.push(
    `## Diff${notes.length ? `\n${notes.map((n) => `> ${n}`).join("\n")}` : ""}\n\`\`\`diff\n${diff.diff}\n\`\`\``
  );

  if (customInstructions?.trim()) {
    sections.push(
      `## Additional instructions from the repository owner\n${customInstructions.trim()}`
    );
  }

  return sections.join("\n\n");
}

/** Extra guidance for models that answer in free-form markdown. */
export const MARKDOWN_FORMAT_INSTRUCTIONS = `Respond in GitHub-flavored markdown with exactly these sections:

### Summary
2-3 sentences.

### Walkthrough
A table with columns File | Change.

### Issues
One bullet per issue, starting with the severity in brackets: [critical], [major], [minor] or [nit]; then \`path:line\`, a short title, why it matters and how to fix it. Write "No issues found." if there are none.

### Strengths
Up to 4 short bullets.

### Verdict
One of: APPROVE, REQUEST_CHANGES, NEEDS_DISCUSSION.`;
