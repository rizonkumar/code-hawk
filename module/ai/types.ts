/**
 * Shared contract between the AI engine (module/ai) and the UI (settings, reviews).
 * Server actions that implement these live in module/ai/actions/settings.ts.
 */

export type AiProviderId =
  | "google"
  | "ollama"
  | "openai"
  | "anthropic"
  | "xai"
  | "mistral"
  | "deepseek"
  | "groq"
  | "openrouter";

export interface AiModelOption {
  id: string; // model id passed to the provider, e.g. "gemini-2.5-flash"
  label: string; // human label
  description?: string;
  free?: boolean; // usable on a free tier / locally
  recommended?: boolean;
}

export interface AiProviderInfo {
  id: AiProviderId;
  name: string; // "Google Gemini"
  description: string;
  requiresApiKey: boolean;
  apiKeyUrl?: string; // where the user gets a key
  /** true when the provider can be used right now (server key, user key, or local Ollama reachable) */
  configured: boolean;
  /** the source of credentials when configured */
  credentialSource: "server" | "user" | "local" | null;
  /** last 4 chars of the user's saved key, for display only */
  keyHint?: string | null;
  models: AiModelOption[];
}

export interface AiSettingsView {
  provider: AiProviderId;
  model: string;
  /** extra instructions appended to every review prompt */
  customInstructions: string | null;
  providers: AiProviderInfo[];
  ollama: {
    baseUrl: string;
    reachable: boolean;
    models: AiModelOption[]; // installed local models
  };
}

export interface UpdateAiSettingsInput {
  provider: AiProviderId;
  model: string;
  customInstructions?: string | null;
}

export type ActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };

/*
 * Server actions (module/ai/actions/settings.ts, all "use server", all require auth):
 *
 *   getAiSettings(): Promise<AiSettingsView>
 *   updateAiSettings(input: UpdateAiSettingsInput): Promise<ActionResult<AiSettingsView>>
 *   saveProviderApiKey(provider: AiProviderId, apiKey: string): Promise<ActionResult>
 *   deleteProviderApiKey(provider: AiProviderId): Promise<ActionResult>
 *   testAiConnection(provider: AiProviderId, model: string): Promise<ActionResult<{ latencyMs: number }>>
 *   setOllamaBaseUrl(baseUrl: string): Promise<ActionResult>
 *
 * Review actions (module/ai/actions/index.ts):
 *
 *   rerunReview(reviewId: string): Promise<ActionResult<{ reviewId: string }>>
 *   requestReview(repositoryId: string, pullRequestNumber: number): Promise<ActionResult<{ reviewId: string }>>
 *
 * A re-run creates a new Review record; the GitHub comment is edited in place
 * (found via a hidden marker) rather than posting a new one.
 *
 * Review records gain: provider (string | null), model (string | null), durationMs (int | null),
 * verdict ("APPROVE" | "REQUEST_CHANGES" | "NEEDS_DISCUSSION" | null),
 * issueCounts (Json: { critical, major, minor, nit }), headSha (string | null), error (string | null).
 * status is one of "pending" | "processing" | "completed" | "failed".
 * Also: trigger ("webhook" | "manual" | "rerun") and result (StructuredReview | null, via getReviewById).
 */

/* ------------------------------------------------------------------------ */
/* Review records                                                            */
/* ------------------------------------------------------------------------ */

export type ReviewStatus = "pending" | "processing" | "completed" | "failed";
export type ReviewTrigger = "webhook" | "manual" | "rerun";
export type ReviewVerdict = "APPROVE" | "REQUEST_CHANGES" | "NEEDS_DISCUSSION";
export type IssueSeverity = "critical" | "major" | "minor" | "nit";

export type IssueCounts = Record<IssueSeverity, number>;

export interface ReviewIssue {
  severity: IssueSeverity;
  file: string;
  line?: number | null;
  title: string;
  detail: string;
  suggestion?: string | null;
}

/** Stored on Review.result when the model returned structured output. */
export interface StructuredReview {
  summary: string;
  walkthrough: { file: string; change: string }[];
  issues: ReviewIssue[];
  strengths: string[];
  verdict: ReviewVerdict;
  mermaid?: string | null;
}

/** RAG indexing state of a connected repository. */
export type RepositoryIndexStatus =
  | "idle"
  | "indexing"
  | "ready"
  | "failed"
  /** RAG is not available (no PINECONE_API_KEY or no Google key for embeddings) */
  | "disabled";
