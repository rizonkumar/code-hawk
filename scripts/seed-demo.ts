/**
 * Seeds a local database with a demo user, repositories and reviews, and prints a
 * signed session cookie so the dashboard can be opened without GitHub OAuth.
 *
 *   DATABASE_URL=postgresql://localhost:5432/caret_demo bun run db:seed-demo
 *
 * Refuses to run against anything but a local database.
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import prisma from "../lib/db";
import { renderReviewComment } from "../module/ai/lib/render";
import type {
  IssueCounts,
  ReviewVerdict,
  StructuredReview,
} from "../module/ai/types";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const DEMO_USER_ID = "demo-user";
const DEMO_OWNER = "northwind-labs";
const SESSION_DAYS = 7;
const DAY_MS = 86_400_000;
const SESSION_COOKIE = "better-auth.session_token";

function assertLocalDatabase(): void {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const { hostname } = new URL(url);
  if (!LOCAL_HOSTS.has(hostname)) {
    throw new Error(`Refusing to seed a non-local database (${hostname})`);
  }
}

const REPOSITORIES = [
  { name: "checkout-service", language: "TypeScript", description: "Payments and order checkout API", files: 412 },
  { name: "mobile-app", language: "Kotlin", description: "Android client for the Northwind store", files: 655 },
  { name: "design-tokens", language: "CSS", description: "Shared tokens for every Northwind surface", files: 58 },
  { name: "ingest-pipeline", language: "Go", description: "Event ingestion and fan-out workers", files: 233 },
] as const;

const SQL_REVIEW: StructuredReview = {
  summary:
    "Adds coupon redemption to checkout. The flow is clear and well tested, but the coupon lookup builds SQL from user input and the discount is applied before the order total is locked.",
  walkthrough: [
    { file: "src/coupons/redeem.ts", change: "New redeemCoupon handler that validates and applies a coupon to a cart." },
    { file: "src/coupons/repository.ts", change: "Adds findByCode, which queries coupons by their public code." },
    { file: "src/checkout/total.ts", change: "Applies the coupon discount while computing the order total." },
    { file: "test/coupons.test.ts", change: "Covers expired, used-up and valid coupons." },
  ],
  issues: [
    {
      severity: "critical",
      file: "src/coupons/repository.ts",
      line: 18,
      title: "SQL injection in coupon lookup",
      detail: "The coupon code from the request body is interpolated straight into the query string, so a crafted code can read or change any table.",
      suggestion: "```ts\nconst rows = await db.query(\n  \"SELECT * FROM coupons WHERE code = $1\",\n  [code]\n);\n```",
    },
    {
      severity: "major",
      file: "src/checkout/total.ts",
      line: 42,
      title: "Discount applied before the total is locked",
      detail: "Two concurrent requests can both redeem a single-use coupon because the usage counter is checked and incremented in separate statements.",
      suggestion: "Increment usage with a conditional UPDATE ... WHERE uses < max_uses RETURNING id inside the checkout transaction.",
    },
    {
      severity: "minor",
      file: "src/coupons/redeem.ts",
      line: 7,
      title: "Error message leaks coupon state",
      detail: "Returning \"coupon already used by another account\" tells an attacker which codes exist.",
      suggestion: "Return one generic \"This code can't be applied\" message for every failure.",
    },
    {
      severity: "nit",
      file: "test/coupons.test.ts",
      line: 3,
      title: "Unused fixture import",
      detail: "makeCart is imported but never used.",
    },
  ],
  strengths: [
    "Tests cover the expired and used-up paths, not just the happy path.",
    "Money is handled in integer cents throughout.",
    "The handler is small and keeps validation separate from persistence.",
  ],
  verdict: "REQUEST_CHANGES",
  mermaid:
    "sequenceDiagram\n  participant Client\n  participant Checkout\n  participant Coupons\n  participant DB\n  Client->>Checkout: POST /checkout with code\n  Checkout->>Coupons: redeemCoupon\n  Coupons->>DB: findByCode\n  DB-->>Coupons: coupon\n  Coupons-->>Checkout: discount\n  Checkout-->>Client: order total",
};

const CLEAN_REVIEW: StructuredReview = {
  summary:
    "Moves spacing and radius values into tokens and replaces hard-coded values across components. A tidy refactor with no behavior change.",
  walkthrough: [
    { file: "tokens/spacing.css", change: "Introduces a 4px spacing scale as custom properties." },
    { file: "tokens/radius.css", change: "Adds radius tokens for cards, inputs and pills." },
    { file: "components/button.css", change: "Uses the new tokens instead of literal values." },
  ],
  issues: [
    {
      severity: "nit",
      file: "tokens/radius.css",
      line: 4,
      title: "Token name doesn't match the scale",
      detail: "--radius-xl is smaller than --radius-lg.",
      suggestion: "Swap the two values or rename them.",
    },
  ],
  strengths: [
    "Every replaced value maps one-to-one, so the visual diff is empty.",
    "Tokens are documented inline.",
  ],
  verdict: "APPROVE",
  mermaid: null,
};

const DISCUSSION_REVIEW: StructuredReview = {
  summary:
    "Switches the ingestion workers from polling to a push-based queue. The direction makes sense, but retry and back-pressure behavior changed in ways worth agreeing on first.",
  walkthrough: [
    { file: "internal/queue/consumer.go", change: "New consumer that receives events from the broker." },
    { file: "internal/worker/pool.go", change: "Worker pool now sized from config instead of CPU count." },
  ],
  issues: [
    {
      severity: "major",
      file: "internal/queue/consumer.go",
      line: 88,
      title: "Messages are acked before processing finishes",
      detail: "If a worker crashes mid-event, the message is lost because it was acknowledged on receipt.",
      suggestion: "Ack after the handler returns successfully, and nack with requeue on error.",
    },
    {
      severity: "minor",
      file: "internal/worker/pool.go",
      line: 21,
      title: "No upper bound on pool size",
      detail: "A typo in config could start thousands of goroutines.",
    },
  ],
  strengths: ["Clear separation between transport and handlers.", "Good structured logging with event ids."],
  verdict: "NEEDS_DISCUSSION",
  mermaid: null,
};

interface DemoReview {
  repo: number;
  pr: number;
  title: string;
  status: "completed" | "failed" | "processing" | "pending";
  provider: string;
  providerName: string;
  model: string;
  daysAgo: number;
  durationMs?: number;
  review?: StructuredReview;
  error?: string;
}

const REVIEWS: DemoReview[] = [
  { repo: 0, pr: 214, title: "Add coupon redemption to checkout", status: "completed", provider: "google", providerName: "Google Gemini", model: "gemini-3.8-flash", daysAgo: 0, durationMs: 18_400, review: SQL_REVIEW },
  { repo: 2, pr: 57, title: "Move spacing and radius to tokens", status: "completed", provider: "ollama", providerName: "Ollama", model: "llama3.2", daysAgo: 1, durationMs: 9_200, review: CLEAN_REVIEW },
  { repo: 3, pr: 131, title: "Switch workers to push-based queue", status: "completed", provider: "anthropic", providerName: "Anthropic", model: "claude-sonnet-5-5", daysAgo: 2, durationMs: 24_700, review: DISCUSSION_REVIEW },
  { repo: 0, pr: 216, title: "Retry failed webhooks with backoff", status: "processing", provider: "google", providerName: "Google Gemini", model: "gemini-3.8-flash", daysAgo: 0 },
  { repo: 1, pr: 902, title: "Cache product images on device", status: "completed", provider: "openai", providerName: "OpenAI", model: "gpt-6-luna", daysAgo: 3, durationMs: 15_100, review: CLEAN_REVIEW },
  { repo: 1, pr: 899, title: "Upgrade Compose to the latest BOM", status: "failed", provider: "xai", providerName: "xAI", model: "grok-4.7", daysAgo: 4, error: "The xAI API key was rejected (401). Update it in Settings → AI model and re-run the review." },
  { repo: 3, pr: 128, title: "Batch inserts in the event writer", status: "completed", provider: "google", providerName: "Google Gemini", model: "gemini-3.8-flash", daysAgo: 6, durationMs: 12_900, review: SQL_REVIEW },
  { repo: 0, pr: 209, title: "Validate currency codes at the edge", status: "completed", provider: "ollama", providerName: "Ollama", model: "gemma3", daysAgo: 34, durationMs: 31_000, review: CLEAN_REVIEW },
  { repo: 2, pr: 55, title: "Add dark theme surface tokens", status: "completed", provider: "google", providerName: "Google Gemini", model: "gemini-3.8-flash", daysAgo: 52, durationMs: 8_800, review: CLEAN_REVIEW },
  { repo: 1, pr: 887, title: "Fix crash when cart is empty", status: "completed", provider: "deepseek", providerName: "DeepSeek", model: "deepseek-flash", daysAgo: 75, durationMs: 14_300, review: DISCUSSION_REVIEW },
  { repo: 0, pr: 188, title: "Store prices in integer cents", status: "completed", provider: "google", providerName: "Google Gemini", model: "gemini-3.8-flash", daysAgo: 108, durationMs: 11_600, review: CLEAN_REVIEW },
  { repo: 1, pr: 840, title: "Paginate the order history screen", status: "completed", provider: "groq", providerName: "Groq", model: "llama-3.3-70b-versatile", daysAgo: 141, durationMs: 4_100, review: DISCUSSION_REVIEW },
  { repo: 3, pr: 120, title: "Expose Prometheus metrics", status: "pending", provider: "google", providerName: "Google Gemini", model: "gemini-3.8-flash", daysAgo: 0 },
];

function countIssues(review: StructuredReview): IssueCounts {
  const counts: IssueCounts = { critical: 0, major: 0, minor: 0, nit: 0 };
  for (const issue of review.issues) counts[issue.severity] += 1;
  return counts;
}

async function signSessionToken(token: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(token));
  return encodeURIComponent(`${token}.${Buffer.from(signature).toString("base64")}`);
}

async function seedUser() {
  await prisma.user.deleteMany({ where: { id: DEMO_USER_ID } });
  await prisma.user.create({
    data: {
      id: DEMO_USER_ID,
      name: "Demo Developer",
      email: "demo@caret.local",
      emailVerified: true,
      accounts: {
        create: { id: "demo-account", accountId: "0", providerId: "github", accessToken: "demo" },
      },
      aiSettings: {
        create: {
          provider: "google",
          model: "gemini-3.8-flash",
          customInstructions: "We use Zod for validation and Prisma for data access. Flag missing input validation.",
        },
      },
    },
  });
}

async function seedRepositories(): Promise<string[]> {
  const ids: string[] = [];
  for (const [index, repo] of REPOSITORIES.entries()) {
    const id = `demo-repo-${index}`;
    ids.push(id);
    await prisma.repository.create({
      data: {
        id,
        githubId: BigInt(9_000_000 + index),
        name: repo.name,
        owner: DEMO_OWNER,
        fullName: `${DEMO_OWNER}/${repo.name}`,
        url: `https://github.com/${DEMO_OWNER}/${repo.name}`,
        description: repo.description,
        language: repo.language,
        userId: DEMO_USER_ID,
        indexStatus: index === 3 ? "indexing" : "ready",
        indexedFiles: index === 3 ? 0 : repo.files,
        indexedAt: index === 3 ? null : new Date(Date.now() - (index + 1) * DAY_MS),
      },
    });
  }
  return ids;
}

async function seedReviews(repoIds: string[]): Promise<void> {
  for (const item of REVIEWS) {
    const repo = REPOSITORIES[item.repo];
    const headSha = randomBytes(20).toString("hex");
    const createdAt = new Date(Date.now() - item.daysAgo * DAY_MS - item.pr * 60_000);
    const issueCounts = item.review ? countIssues(item.review) : null;
    const markdown = item.review
      ? renderReviewComment(
          { kind: "structured", review: item.review, verdict: item.review.verdict, issueCounts: issueCounts! },
          {
            providerName: item.providerName,
            modelId: item.model,
            headSha,
            diff: { diff: "", files: item.review.walkthrough.map((w) => w.file), skipped: [], truncated: [] },
          }
        )
      : "";

    await prisma.review.create({
      data: {
        repositoryId: repoIds[item.repo],
        pullRequestNumber: item.pr,
        pullRequestTitle: item.title,
        pullRequestURL: `https://github.com/${DEMO_OWNER}/${repo.name}/pull/${item.pr}`,
        review: markdown,
        status: item.status,
        provider: item.provider,
        model: item.model,
        durationMs: item.durationMs ?? null,
        verdict: (item.review?.verdict ?? null) as ReviewVerdict | null,
        issueCounts: issueCounts ?? undefined,
        result: item.review ? (item.review as object) : undefined,
        headSha,
        error: item.error ?? null,
        createdAt,
      },
    });
  }
}

async function createSession(): Promise<string> {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set");
  const token = randomBytes(24).toString("base64url");
  await prisma.session.create({
    data: {
      id: `demo-session-${Date.now()}`,
      token,
      userId: DEMO_USER_ID,
      expiresAt: new Date(Date.now() + SESSION_DAYS * DAY_MS),
    },
  });
  return signSessionToken(token, secret);
}

async function main() {
  assertLocalDatabase();
  await seedUser();
  const repoIds = await seedRepositories();
  await seedReviews(repoIds);
  const cookie = await createSession();
  console.info(`Seeded ${REPOSITORIES.length} repositories and ${REVIEWS.length} reviews.`);
  console.info(`Session cookie (${SESSION_COOKIE}):\n${cookie}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
