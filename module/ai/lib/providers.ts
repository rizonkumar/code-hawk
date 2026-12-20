import type { LanguageModel } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { createMistral } from "@ai-sdk/mistral";
import { createOpenAI } from "@ai-sdk/openai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { createXai } from "@ai-sdk/xai";
import type { AiModelOption, AiProviderId } from "../types";

/**
 * Static provider catalog. Model lists are curated (Dec 2026) and short on
 * purpose; any model id the provider accepts can still be saved.
 */
export interface ProviderDefinition {
  id: AiProviderId;
  name: string;
  description: string;
  requiresApiKey: boolean;
  apiKeyUrl?: string;
  /** Server-side env var holding a shared key, if any */
  envKey?: string;
  models: AiModelOption[];
}

export const DEFAULT_PROVIDER: AiProviderId = "google";
export const DEFAULT_GOOGLE_MODEL = "gemini-3.8-flash";

export const PROVIDERS: Record<AiProviderId, ProviderDefinition> = {
  google: {
    id: "google",
    name: "Google Gemini",
    description:
      "Default. Fast, long-context models with a generous free tier in Google AI Studio.",
    requiresApiKey: true,
    apiKeyUrl: "https://aistudio.google.com/app/apikey",
    envKey: "GOOGLE_GENERATIVE_AI_API_KEY",
    models: [
      {
        id: "gemini-3.8-flash",
        label: "Gemini 3.8 Flash",
        description: "Latest Flash model. Best balance of quality and speed.",
        free: true,
        recommended: true,
      },
      {
        id: "gemini-3.6-flash",
        label: "Gemini 3.6 Flash",
        description: "Previous Flash generation.",
        free: true,
      },
      {
        id: "gemini-3.5-flash-lite",
        label: "Gemini 3.5 Flash-Lite",
        description: "Cheapest and fastest. Good for small PRs.",
        free: true,
      },
      {
        id: "gemini-2.5-flash",
        label: "Gemini 2.5 Flash (legacy)",
        description:
          "Deprecated by Google; requests are routed to Gemini 3.5 Flash-Lite.",
        free: true,
      },
    ],
  },
  ollama: {
    id: "ollama",
    name: "Ollama (local)",
    description:
      "Run open models on your own machine. Free and private; quality depends on the model size.",
    requiresApiKey: false,
    // Installed models are discovered at runtime (see ollama.ts).
    models: [],
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    description: "GPT models via the OpenAI API. Bring your own key.",
    requiresApiKey: true,
    apiKeyUrl: "https://platform.openai.com/api-keys",
    envKey: "OPENAI_API_KEY",
    models: [
      {
        id: "gpt-6.3-astra",
        label: "GPT-6.3 Astra",
        description: "Flagship for complex reasoning and coding.",
        recommended: true,
      },
      {
        id: "gpt-6-luna",
        label: "GPT-6 Luna",
        description: "Lowest cost, high volume.",
      },
    ],
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic Claude",
    description: "Claude models via the Anthropic API. Bring your own key.",
    requiresApiKey: true,
    apiKeyUrl: "https://console.anthropic.com/settings/keys",
    envKey: "ANTHROPIC_API_KEY",
    models: [
      {
        id: "claude-sonnet-5-5",
        label: "Claude Sonnet 5.5",
        description: "Strong code reviewer at a moderate price.",
        recommended: true,
      },
      {
        id: "claude-opus-5-5",
        label: "Claude Opus 5.5",
        description: "Most capable. Best for large or subtle changes.",
      },
      {
        id: "claude-haiku-5-5",
        label: "Claude Haiku 5.5",
        description: "Fast and inexpensive.",
      },
    ],
  },
  xai: {
    id: "xai",
    name: "xAI Grok",
    description: "Grok models via the xAI API. Bring your own key.",
    requiresApiKey: true,
    apiKeyUrl: "https://console.x.ai",
    envKey: "XAI_API_KEY",
    models: [
      {
        id: "grok-4.7",
        label: "Grok 4.7",
        description: "Flagship for code and chat.",
        recommended: true,
      },
      {
        id: "grok-4.20-0309-non-reasoning",
        label: "Grok 4.20 (non-reasoning)",
        description: "Lower cost and latency.",
      },
    ],
  },
  mistral: {
    id: "mistral",
    name: "Mistral",
    description: "Mistral models via La Plateforme. Bring your own key.",
    requiresApiKey: true,
    apiKeyUrl: "https://console.mistral.ai/api-keys",
    envKey: "MISTRAL_API_KEY",
    models: [
      {
        id: "mistral-large-latest",
        label: "Mistral Large",
        description: "Flagship model.",
        recommended: true,
      },
      {
        id: "mistral-medium-latest",
        label: "Mistral Medium",
        description: "Balanced cost and quality.",
      },
      {
        id: "mistral-small-latest",
        label: "Mistral Small",
        description: "Fast and inexpensive.",
      },
    ],
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    description: "DeepSeek V4 models. Very low cost. Bring your own key.",
    requiresApiKey: true,
    apiKeyUrl: "https://platform.deepseek.com/api_keys",
    envKey: "DEEPSEEK_API_KEY",
    models: [
      {
        id: "deepseek-v4-pro",
        label: "DeepSeek V4 Pro",
        description: "Most capable DeepSeek model.",
        recommended: true,
      },
      {
        id: "deepseek-flash",
        label: "DeepSeek V4.1 Flash",
        description: "Fast and cheap.",
      },
    ],
  },
  groq: {
    id: "groq",
    name: "Groq",
    description:
      "Open models on very fast inference hardware. Free tier available.",
    requiresApiKey: true,
    apiKeyUrl: "https://console.groq.com/keys",
    envKey: "GROQ_API_KEY",
    models: [
      {
        id: "openai/gpt-oss-120b",
        label: "GPT-OSS 120B",
        description: "Open-weight reasoning model.",
        recommended: true,
        free: true,
      },
      {
        id: "openai/gpt-oss-20b",
        label: "GPT-OSS 20B",
        description: "Fastest and cheapest.",
        free: true,
      },
      {
        id: "llama-3.3-70b-versatile",
        label: "Llama 3.3 70B",
        free: true,
      },
    ],
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    description:
      "One key for hundreds of models from many labs. Paste any OpenRouter model id.",
    requiresApiKey: true,
    apiKeyUrl: "https://openrouter.ai/settings/keys",
    envKey: "OPENROUTER_API_KEY",
    models: [
      {
        id: "openrouter/auto",
        label: "Auto router",
        description: "OpenRouter picks a model for each request.",
        recommended: true,
      },
      {
        id: "anthropic/claude-sonnet-5.5",
        label: "Claude Sonnet 5.5",
      },
      {
        id: "google/gemini-3.8-flash",
        label: "Gemini 3.8 Flash",
      },
    ],
  },
};

export const PROVIDER_IDS = Object.keys(PROVIDERS) as AiProviderId[];

export function isProviderId(value: string): value is AiProviderId {
  return value in PROVIDERS;
}

export function defaultModelFor(provider: AiProviderId): string | undefined {
  const { models } = PROVIDERS[provider];
  return (models.find((m) => m.recommended) ?? models[0])?.id;
}

export interface ModelCredentials {
  apiKey?: string;
  /** Ollama server root, e.g. http://localhost:11434 */
  baseUrl?: string;
}

/** Instantiates a language model for a provider with explicit credentials. */
export function createLanguageModel(
  provider: AiProviderId,
  modelId: string,
  { apiKey, baseUrl }: ModelCredentials
): LanguageModel {
  switch (provider) {
    case "google":
      return createGoogleGenerativeAI({ apiKey })(modelId);
    case "openai":
      return createOpenAI({ apiKey })(modelId);
    case "anthropic":
      return createAnthropic({ apiKey })(modelId);
    case "xai":
      return createXai({ apiKey })(modelId);
    case "mistral":
      return createMistral({ apiKey })(modelId);
    case "deepseek":
      return createDeepSeek({ apiKey })(modelId);
    case "groq":
      return createGroq({ apiKey })(modelId);
    case "openrouter":
      return createOpenAICompatible({
        name: "openrouter",
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
        supportsStructuredOutputs: true,
        headers: {
          "HTTP-Referer":
            process.env.NEXT_PUBLIC_APP_BASE_URL ?? "http://localhost:3000",
          "X-Title": "Caret",
        },
      })(modelId);
    case "ollama":
      return createOpenAICompatible({
        name: "ollama",
        baseURL: `${baseUrl ?? defaultOllamaBaseUrl()}/v1`,
        supportsStructuredOutputs: true,
      })(modelId);
  }
}

export function defaultOllamaBaseUrl(): string {
  return (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(
    /\/+$/,
    ""
  );
}
