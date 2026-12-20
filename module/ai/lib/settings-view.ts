import prisma from "@/lib/db";
import type { AiProviderInfo, AiSettingsView } from "../types";
import { loadUserAiSettings, serverApiKey } from "./model";
import { discoverOllama, type OllamaStatus } from "./ollama";
import { PROVIDER_IDS, PROVIDERS, type ProviderDefinition } from "./providers";

function resolveCredentialSource(
  definition: ProviderDefinition,
  keyHint: string | undefined
): AiProviderInfo["credentialSource"] {
  if (keyHint) return "user";
  if (serverApiKey(definition.id)) return "server";
  return null;
}

function providerInfo(
  definition: ProviderDefinition,
  keyHint: string | undefined,
  ollama: OllamaStatus
): AiProviderInfo {
  const base = {
    id: definition.id,
    name: definition.name,
    description: definition.description,
    requiresApiKey: definition.requiresApiKey,
    apiKeyUrl: definition.apiKeyUrl,
    keyHint: keyHint ?? null,
  };

  if (!definition.requiresApiKey) {
    return {
      ...base,
      configured: ollama.reachable,
      credentialSource: ollama.reachable ? "local" : null,
      models: ollama.models,
    };
  }

  const credentialSource = resolveCredentialSource(definition, keyHint);
  return {
    ...base,
    configured: credentialSource !== null,
    credentialSource,
    models: definition.models,
  };
}

/** Builds the settings view for the UI. Never includes raw API keys. */
export async function buildAiSettingsView(userId: string): Promise<AiSettingsView> {
  const settings = await loadUserAiSettings(userId);
  const [credentials, ollama] = await Promise.all([
    prisma.providerCredential.findMany({
      where: { userId },
      select: { provider: true, keyHint: true },
    }),
    discoverOllama(settings.ollamaBaseUrl),
  ]);
  const hints = new Map(credentials.map((c) => [c.provider, c.keyHint]));

  return {
    provider: settings.provider,
    model: settings.model,
    customInstructions: settings.customInstructions,
    providers: PROVIDER_IDS.map((id) =>
      providerInfo(PROVIDERS[id], hints.get(id), ollama)
    ),
    ollama,
  };
}
