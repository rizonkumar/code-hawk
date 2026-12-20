import { NextResponse, type NextRequest } from "next/server";
import { findRepositoryByFullName } from "@/lib/repositories";
import { REVIEW_TRIGGER } from "@/module/ai/lib/constants";
import { queueReview } from "@/module/ai/lib/review-queue";
import {
  isPullRequestPayload,
  verifyGithubSignature,
  type PullRequestWebhookPayload,
} from "@/module/github/lib/webhook";

/** PR actions that trigger a review. */
const REVIEW_ACTIONS = new Set([
  "opened",
  "synchronize",
  "reopened",
  "ready_for_review",
]);

const json = (body: Record<string, unknown>, status: number) =>
  NextResponse.json(body, { status });

async function handlePullRequest(payload: PullRequestWebhookPayload) {
  const { action, pull_request: pr, repository } = payload;

  if (!REVIEW_ACTIONS.has(action)) {
    return json({ message: `Ignored pull_request.${action}` }, 200);
  }
  if (pr.draft) return json({ message: "Draft pull request skipped" }, 200);

  const connected = await findRepositoryByFullName(
    repository.owner.login,
    repository.name
  );
  if (!connected) {
    return json({ error: `${repository.full_name} is not connected` }, 404);
  }

  const result = await queueReview({
    repository: connected,
    pullRequestNumber: payload.number,
    title: pr.title,
    url: pr.html_url,
    headSha: pr.head.sha,
    trigger: REVIEW_TRIGGER.WEBHOOK,
  });

  return result.queued
    ? json({ message: "Review queued", reviewId: result.reviewId }, 202)
    : json({ error: result.error, reviewId: result.reviewId }, 429);
}

export async function POST(request: NextRequest) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[webhook] GITHUB_WEBHOOK_SECRET is not set");
    return json({ error: "Webhook secret is not configured" }, 503);
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  if (!verifyGithubSignature(rawBody, signature, secret)) {
    return json({ error: "Invalid signature" }, 401);
  }

  const event = request.headers.get("x-github-event");
  if (event === "ping") return json({ message: "pong" }, 200);
  if (event !== "pull_request") {
    return json({ message: `Ignored ${event ?? "unknown"} event` }, 200);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: "Body is not valid JSON" }, 400);
  }
  if (!isPullRequestPayload(payload)) {
    return json({ error: "Unexpected pull_request payload" }, 400);
  }

  try {
    return await handlePullRequest(payload);
  } catch (error) {
    console.error("[webhook] Failed to handle pull_request event:", error);
    return json({ error: "Internal server error" }, 500);
  }
}
