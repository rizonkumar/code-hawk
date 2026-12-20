export type ProviderRow = {
  name: string;
  /** Where inference runs. */
  runs: string;
  cost: string;
  goodFor: string;
  highlight?: "default" | "local";
};

export const PROVIDERS: readonly ProviderRow[] = [
  {
    name: "Google Gemini",
    runs: "Cloud",
    cost: "Free tier",
    goodFor: "The default. Fast, long context, handles large diffs. No key needed to start.",
    highlight: "default",
  },
  {
    name: "Ollama",
    runs: "Your machine",
    cost: "Free",
    goodFor: "Private code. Qwen 2.5 Coder, Llama or DeepSeek Coder on your own hardware.",
    highlight: "local",
  },
  {
    name: "OpenAI",
    runs: "Cloud · your key",
    cost: "Per token",
    goodFor: "Strong all-round reasoning on tricky logic and edge cases.",
  },
  {
    name: "Anthropic Claude",
    runs: "Cloud · your key",
    cost: "Per token",
    goodFor: "Careful, thorough reads of large refactors.",
  },
  {
    name: "xAI Grok",
    runs: "Cloud · your key",
    cost: "Per token",
    goodFor: "Direct, fast feedback with a large context window.",
  },
  {
    name: "Mistral",
    runs: "Cloud · your key",
    cost: "Per token",
    goodFor: "EU-hosted option. Codestral is tuned for code.",
  },
  {
    name: "DeepSeek",
    runs: "Cloud · your key",
    cost: "Low",
    goodFor: "Capable code models at a fraction of the price per review.",
  },
  {
    name: "Groq",
    runs: "Cloud · your key",
    cost: "Low",
    goodFor: "Lowest latency. Open models on dedicated inference hardware.",
  },
  {
    name: "OpenRouter",
    runs: "Cloud · your key",
    cost: "Varies",
    goodFor: "One key, hundreds of models. Good for trying a few side by side.",
  },
];
