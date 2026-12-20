import { formatDistanceToNowStrict } from "date-fns";

export const PROVIDER_NAMES: Record<string, string> = {
  google: "Gemini",
  ollama: "Ollama",
  openai: "OpenAI",
  anthropic: "Claude",
  xai: "Grok",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq",
  openrouter: "OpenRouter",
};

export function formatModel(provider: string | null, model: string | null) {
  if (!model && !provider) return null;
  if (!model) return PROVIDER_NAMES[provider ?? ""] ?? provider;
  return model;
}

export function formatDuration(ms: number | null) {
  if (ms == null) return null;
  if (ms < 1000) return `${ms}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(s < 10 ? 1 : 0)}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${Math.round(s % 60)}s`;
}

export function relativeTime(date: Date) {
  return formatDistanceToNowStrict(date, { addSuffix: true });
}
