"use server";

import { generateText } from "ai";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/lib/db";
import { encryptSecret, secretHint } from "@/lib/crypto";
import {
  UserFacingError,
  authedAction,
  errorMessage,
  requireUserId,
} from "@/lib/session";
import { loadUserAiSettings, resolveCredential } from "../lib/model";
import { normalizeOllamaBaseUrl } from "../lib/ollama";
import { PROVIDER_IDS, PROVIDERS, createLanguageModel } from "../lib/providers";
import { buildAiSettingsView } from "../lib/settings-view";
import type {
  ActionResult,
  AiProviderId,
  AiSettingsView,
  UpdateAiSettingsInput,
} from "../types";

const SETTINGS_PATH = "/dashboard/settings";
const MAX_MODEL_ID_LENGTH = 200;
const MAX_INSTRUCTIONS_LENGTH = 4_000;
const MIN_API_KEY_LENGTH = 8;
const MAX_API_KEY_LENGTH = 512;
const TEST_TIMEOUT_MS = 30_000;
const TEST_MAX_OUTPUT_TOKENS = 16;

const providerSchema = z.enum(PROVIDER_IDS as [AiProviderId, ...AiProviderId[]]);
const modelSchema = z.string().trim().min(1, "Choose a model").max(MAX_MODEL_ID_LENGTH);

const updateSchema = z.object({
  provider: providerSchema,
  model: modelSchema,
  customInstructions: z
    .string()
    .trim()
    .max(MAX_INSTRUCTIONS_LENGTH, "Custom instructions are too long")
    .nullish(),
});

const apiKeySchema = z
  .string()
  .trim()
  .min(MIN_API_KEY_LENGTH, "That API key looks too short")
  .max(MAX_API_KEY_LENGTH, "That API key looks too long")
  .regex(/^\S+$/, "API keys cannot contain spaces");

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new UserFacingError(result.error.issues[0]?.message ?? "Invalid input");
  }
  return result.data;
}

function requireKeyProvider(provider: unknown): AiProviderId {
  const id = parse(providerSchema, provider);
  if (!PROVIDERS[id].requiresApiKey) {
    throw new UserFacingError(`${PROVIDERS[id].name} does not use an API key`);
  }
  return id;
}

/** Current AI settings plus the status of every provider. */
export async function getAiSettings(): Promise<AiSettingsView> {
  return buildAiSettingsView(await requireUserId());
}

export async function updateAiSettings(
  input: UpdateAiSettingsInput
): Promise<ActionResult<AiSettingsView>> {
  return authedAction(async (userId) => {
    const data = parse(updateSchema, input);
    const fields = {
      provider: data.provider,
      model: data.model,
      ...(data.customInstructions === undefined
        ? {}
        : { customInstructions: data.customInstructions || null }),
    };
    await prisma.aiSettings.upsert({
      where: { userId },
      create: { userId, ...fields },
      update: fields,
    });
    revalidatePath(SETTINGS_PATH);
    return buildAiSettingsView(userId);
  }, "AI settings saved");
}

/** Encrypts and stores a provider API key. The key is never sent back. */
export async function saveProviderApiKey(
  provider: AiProviderId,
  apiKey: string
): Promise<ActionResult> {
  return authedAction(async (userId) => {
    const id = requireKeyProvider(provider);
    const key = parse(apiKeySchema, apiKey);
    const fields = { encryptedKey: encryptSecret(key), keyHint: secretHint(key) };
    await prisma.providerCredential.upsert({
      where: { userId_provider: { userId, provider: id } },
      create: { userId, provider: id, ...fields },
      update: fields,
    });
    revalidatePath(SETTINGS_PATH);
    return undefined;
  }, `${PROVIDERS[provider]?.name ?? "Provider"} key saved`);
}

export async function deleteProviderApiKey(
  provider: AiProviderId
): Promise<ActionResult> {
  return authedAction(async (userId) => {
    const id = requireKeyProvider(provider);
    await prisma.providerCredential.deleteMany({ where: { userId, provider: id } });
    revalidatePath(SETTINGS_PATH);
    return undefined;
  }, "Key removed");
}

/** Sends a tiny prompt to check credentials and model id. */
export async function testAiConnection(
  provider: AiProviderId,
  model: string
): Promise<ActionResult<{ latencyMs: number }>> {
  return authedAction(async (userId) => {
    const id = parse(providerSchema, provider);
    const modelId = parse(modelSchema, model);
    const credential = await resolveCredential(userId, id);
    if (!credential) {
      throw new UserFacingError(`Add a ${PROVIDERS[id].name} API key first`);
    }
    const { ollamaBaseUrl } = await loadUserAiSettings(userId);

    const started = Date.now();
    try {
      await generateText({
        model: createLanguageModel(id, modelId, {
          apiKey: credential.apiKey,
          baseUrl: ollamaBaseUrl,
        }),
        prompt: "Reply with the single word OK.",
        maxOutputTokens: TEST_MAX_OUTPUT_TOKENS,
        maxRetries: 0,
        timeout: TEST_TIMEOUT_MS,
      });
    } catch (error) {
      throw new UserFacingError(
        `${PROVIDERS[id].name} rejected the request: ${errorMessage(error, "unknown error")}`
      );
    }
    return { latencyMs: Date.now() - started };
  }, "Connection works");
}

/**
 * Points Ollama at a different server. An empty string resets to
 * OLLAMA_BASE_URL. In production, custom URLs require
 * OLLAMA_ALLOW_CUSTOM_URL=true because the server will call that address.
 */
export async function setOllamaBaseUrl(baseUrl: string): Promise<ActionResult> {
  return authedAction(async (userId) => {
    const trimmed = parse(z.string().trim().max(MAX_MODEL_ID_LENGTH), baseUrl);
    const allowCustom =
      process.env.NODE_ENV !== "production" ||
      process.env.OLLAMA_ALLOW_CUSTOM_URL === "true";
    if (trimmed && !allowCustom) {
      throw new UserFacingError("Custom Ollama URLs are disabled on this server");
    }

    let ollamaBaseUrl: string | null = null;
    if (trimmed) {
      try {
        ollamaBaseUrl = normalizeOllamaBaseUrl(trimmed);
      } catch (error) {
        throw new UserFacingError(errorMessage(error, "Enter a valid URL"));
      }
    }

    const current = await loadUserAiSettings(userId);
    await prisma.aiSettings.upsert({
      where: { userId },
      create: { userId, provider: current.provider, model: current.model, ollamaBaseUrl },
      update: { ollamaBaseUrl },
    });
    revalidatePath(SETTINGS_PATH);
    return undefined;
  }, "Ollama URL saved");
}
