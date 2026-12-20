import {
  APICallError,
  Output,
  RetryError,
  generateText,
  type LanguageModel,
} from "ai";
import type { IssueCounts, ReviewVerdict, StructuredReview } from "../types";
import { MARKDOWN_FORMAT_INSTRUCTIONS, REVIEW_SYSTEM_PROMPT } from "./prompt";
import { countIssues, reviewSchema } from "./review-schema";

const GENERATION_TIMEOUT_MS = 5 * 60_000;
/** Auth, missing model and rate-limit errors: retrying as text won't help. */
const FATAL_STATUS_CODES = new Set([401, 403, 404, 429]);
const SERVER_ERROR_STATUS = 500;

interface GeneratedReviewBase {
  verdict: ReviewVerdict | null;
  issueCounts: IssueCounts;
}

export type GeneratedReview = GeneratedReviewBase &
  (
    | { kind: "structured"; review: StructuredReview }
    | { kind: "markdown"; markdown: string }
  );

/** Errors that a second, plain-text attempt will not fix. */
function isFatalProviderError(error: unknown): boolean {
  const apiError = RetryError.isInstance(error) ? error.lastError : error;
  if (!APICallError.isInstance(apiError)) return false;
  const status = apiError.statusCode ?? 0;
  return FATAL_STATUS_CODES.has(status) || status >= SERVER_ERROR_STATUS;
}

/**
 * Asks the model for a structured review. Models without structured output
 * support (common with small local models) fall back to markdown, from which
 * the verdict and issue counts are recovered heuristically.
 */
export async function generateReview(
  model: LanguageModel,
  prompt: string
): Promise<GeneratedReview> {
  try {
    const { output } = await generateText({
      model,
      instructions: REVIEW_SYSTEM_PROMPT,
      prompt,
      output: Output.object({
        schema: reviewSchema,
        name: "code_review",
        description: "A structured pull request review",
      }),
      timeout: GENERATION_TIMEOUT_MS,
    });
    return {
      kind: "structured",
      review: output,
      verdict: output.verdict,
      issueCounts: countIssues(output),
    };
  } catch (error) {
    if (isFatalProviderError(error)) throw error;
    console.error("[ai] Structured review failed; retrying as markdown:", error);
  }

  const { text } = await generateText({
    model,
    instructions: `${REVIEW_SYSTEM_PROMPT}\n\n${MARKDOWN_FORMAT_INSTRUCTIONS}`,
    prompt,
    timeout: GENERATION_TIMEOUT_MS,
  });

  if (!text.trim()) throw new Error("The model returned an empty review");

  return {
    kind: "markdown",
    markdown: text.trim(),
    verdict: parseVerdict(text),
    issueCounts: countMarkdownIssues(text),
  };
}

function parseVerdict(text: string): ReviewVerdict | null {
  const verdictSection = text.split(/#+\s*verdict/i).pop() ?? text;
  const normalized = verdictSection.toUpperCase().replace(/[\s-]+/g, "_");
  if (normalized.includes("REQUEST_CHANGES")) return "REQUEST_CHANGES";
  if (normalized.includes("NEEDS_DISCUSSION")) return "NEEDS_DISCUSSION";
  if (normalized.includes("APPROVE")) return "APPROVE";
  return null;
}

function countMarkdownIssues(text: string): IssueCounts {
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0;
  return {
    critical: count(/\[critical\]/gi),
    major: count(/\[major\]/gi),
    minor: count(/\[minor\]/gi),
    nit: count(/\[nit(pick)?\]/gi),
  };
}
