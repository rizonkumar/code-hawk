import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies GitHub's `X-Hub-Signature-256` header (HMAC-SHA256 of the raw
 * request body) with a constant-time comparison.
 */
export function verifyGithubSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader?.startsWith("sha256=")) return false;

  const expected = Buffer.from(
    `sha256=${createHmac("sha256", secret).update(rawBody, "utf8").digest("hex")}`,
    "utf8"
  );
  const received = Buffer.from(signatureHeader, "utf8");

  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  );
}

/** The subset of the `pull_request` webhook payload Caret uses. */
export interface PullRequestWebhookPayload {
  action: string;
  number: number;
  pull_request: {
    title: string;
    html_url: string;
    draft?: boolean;
    state: string;
    head: { sha: string };
  };
  repository: {
    id: number;
    name: string;
    full_name: string;
    owner: { login: string };
  };
}

export function isPullRequestPayload(
  value: unknown
): value is PullRequestWebhookPayload {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Partial<PullRequestWebhookPayload>;
  return (
    typeof v.action === "string" &&
    typeof v.number === "number" &&
    typeof v.pull_request?.head?.sha === "string" &&
    typeof v.repository?.full_name === "string"
  );
}
