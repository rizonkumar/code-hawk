import type { LanguageModel } from "ai";
import prisma from "@/lib/db";
import { decryptSecret } from "@/lib/crypto";
import type { AiProviderId } from "../types";
import {
  DEFAULT_GOOGLE_MODEL,
  DEFAULT_PROVIDER,
  PROVIDERS,
  createLanguageModel,
  defaultModelFor,
  defaultOllamaBaseUrl,
  isProviderId,
} from "./providers";

export type CredentialSource = "user" | "server" | "local";

export interface ResolvedCredential {
  apiKey?: string;
  source: CredentialSource;
}

export interface UserAiSettings {
  provider: AiProviderId;
  model: string;
  customInstructions: string | null;
  ollamaBaseUrl: string;
}

export async function loadUserAiSettings(
  userId: string
): Promise<UserAiSettings> {
  const row = await prisma.aiSettings.findUnique({ where: { userId } });
  const provider =
    row && isProviderId(row.provider) ? row.provider : DEFAULT_PROVIDER;
  return {
    provider,
    model: row?.model || defaultModelFor(provider) || DEFAULT_GOOGLE_MODEL,
    customInstructions: row?.customInstructions ?? null,
    ollamaBaseUrl: row?.ollamaBaseUrl || defaultOllamaBaseUrl(),
  };
}

/** Decrypted user key for a provider, or null. Never send this to the client. */
async function getUserApiKey(
  userId: string,
  provider: AiProviderId
): Promise<string | null> {
  const row = await prisma.providerCredential.findUnique({
    where: { userId_provider: { userId, provider } },
    select: { encryptedKey: true },
  });
  if (!row) return null;
  try {
    return decryptSecret(row.encryptedKey);
  } catch (error) {
    console.error(
      `[ai] Could not decrypt the saved ${provider} key for user ${userId}. Was ENCRYPTION_KEY changed?`,
      error
    );
    return null;
  }
}

export function serverApiKey(provider: AiProviderId): string | undefined {
  const envKey = PROVIDERS[provider].envKey;
  return envKey ? process.env[envKey] || undefined : undefined;
}

/**
 * Credential resolution order: user's saved key → server env key → none.
 * Ollama needs no key and resolves to "local".
 */
export async function resolveCredential(
  userId: string,
  provider: AiProviderId
): Promise<ResolvedCredential | null> {
  if (!PROVIDERS[provider].requiresApiKey) return { source: "local" };

  const userKey = await getUserApiKey(userId, provider);
  if (userKey) return { apiKey: userKey, source: "user" };

  const serverKey = serverApiKey(provider);
  if (serverKey) return { apiKey: serverKey, source: "server" };

  return null;
}

export interface ReviewModel {
  model: LanguageModel;
  provider: AiProviderId;
  modelId: string;
  credentialSource: CredentialSource;
  customInstructions: string | null;
  /** Set when the chosen provider was unusable and we fell back to Gemini */
  fallbackReason?: string;
}

/**
 * Returns the language model a user's reviews should run on.
 * Falls back to Gemini when the selected provider has no credentials, and
 * throws a descriptive error when Gemini isn't configured either.
 */
export async function getReviewModel(userId: string): Promise<ReviewModel> {
  const settings = await loadUserAiSettings(userId);
  const { provider, model: modelId, customInstructions } = settings;

  const credential = await resolveCredential(userId, provider);
  if (credential) {
    return {
      model: createLanguageModel(provider, modelId, {
        apiKey: credential.apiKey,
        baseUrl: settings.ollamaBaseUrl,
      }),
      provider,
      modelId,
      credentialSource: credential.source,
      customInstructions,
    };
  }

  const providerName = PROVIDERS[provider].name;
  const google = await resolveCredential(userId, "google");
  if (!google) {
    throw new Error(
      `${providerName} is selected but has no API key, and no Gemini key is available as a fallback. Add a key in Settings → AI.`
    );
  }

  return {
    model: createLanguageModel("google", DEFAULT_GOOGLE_MODEL, {
      apiKey: google.apiKey,
    }),
    provider: "google",
    modelId: DEFAULT_GOOGLE_MODEL,
    credentialSource: google.source,
    customInstructions,
    fallbackReason: `${providerName} has no API key configured, so Gemini was used instead.`,
  };
}

/** API key usable for Gemini embeddings (RAG), or null when RAG must be skipped. */
export async function getEmbeddingApiKey(
  userId: string
): Promise<string | null> {
  const credential = await resolveCredential(userId, "google");
  return credential?.apiKey ?? null;
}
