import type { AiModelOption } from "../types";
import { defaultOllamaBaseUrl } from "./providers";

const DISCOVERY_TIMEOUT_MS = 1500;

interface OllamaTagsResponse {
  models?: {
    name: string;
    size?: number;
    details?: { parameter_size?: string; family?: string };
  }[];
}

export interface OllamaStatus {
  baseUrl: string;
  reachable: boolean;
  models: AiModelOption[];
}

/** Normalizes a user-supplied Ollama URL; throws on anything but http(s). */
export function normalizeOllamaBaseUrl(raw: string): string {
  const url = new URL(raw.trim());
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Ollama URL must start with http:// or https://");
  }
  url.pathname = url.pathname.replace(/\/(v1|api)?\/*$/, "");
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/+$/, "");
}

/**
 * Lists models installed on an Ollama server via GET /api/tags.
 * Never throws: an unreachable server yields `reachable: false`.
 */
export async function discoverOllama(
  baseUrl: string = defaultOllamaBaseUrl()
): Promise<OllamaStatus> {
  try {
    const response = await fetch(`${baseUrl}/api/tags`, {
      signal: AbortSignal.timeout(DISCOVERY_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return { baseUrl, reachable: false, models: [] };

    const data = (await response.json()) as OllamaTagsResponse;
    const models = (data.models ?? [])
      .map<AiModelOption>((model) => ({
        id: model.name,
        label: model.name.replace(/:latest$/, ""),
        description: [model.details?.family, model.details?.parameter_size]
          .filter(Boolean)
          .join(" · ") || undefined,
        free: true,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));

    return { baseUrl, reachable: true, models };
  } catch {
    return { baseUrl, reachable: false, models: [] };
  }
}
