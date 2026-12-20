import { z } from "zod";
import type { IssueCounts, StructuredReview } from "../types";

export const reviewSchema = z.object({
  summary: z
    .string()
    .describe("2-3 sentences on what the PR does and whether it is sound."),
  walkthrough: z
    .array(
      z.object({
        file: z.string().describe("Path of the changed file"),
        change: z.string().describe("One sentence describing the change"),
      })
    )
    .describe("One entry per meaningful changed file."),
  issues: z
    .array(
      z.object({
        severity: z
          .enum(["critical", "major", "minor", "nit"])
          .describe(
            "critical: bugs, security holes, data loss. major: performance, architecture, missing error handling. minor: code smells, maintainability. nit: optional polish."
          ),
        file: z.string(),
        line: z
          .number()
          .int()
          .nullable()
          .optional()
          .describe("Line number in the new file, if known"),
        title: z.string().describe("Short headline for the issue"),
        detail: z.string().describe("What is wrong and why it matters"),
        suggestion: z
          .string()
          .nullable()
          .optional()
          .describe("How to fix it; may include a short code snippet"),
      })
    )
    .describe("Concrete problems only. Empty if there are none."),
  strengths: z
    .array(z.string())
    .describe("What the PR does well, 0-4 short bullets."),
  verdict: z.enum(["APPROVE", "REQUEST_CHANGES", "NEEDS_DISCUSSION"]),
  mermaid: z
    .string()
    .nullable()
    .optional()
    .describe(
      "Optional Mermaid sequenceDiagram body (no code fences) when the change involves meaningful interactions between components; otherwise null."
    ),
}) satisfies z.ZodType<StructuredReview>;

export function countIssues(review: Pick<StructuredReview, "issues">): IssueCounts {
  const counts: IssueCounts = { critical: 0, major: 0, minor: 0, nit: 0 };
  for (const issue of review.issues) counts[issue.severity] += 1;
  return counts;
}
