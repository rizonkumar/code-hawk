"use client";

import { useState } from "react";
import { Check, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AiProviderInfo, AiSettingsView } from "@/module/ai/types";
import { useTestConnection, useUpdateAiSettings } from "../hooks/use-ai-settings";
import { ApiKeyField } from "./api-key-field";
import { CredentialBadge } from "./credential-badge";
import { ModelSelect } from "./model-select";
import { OllamaConfig } from "./ollama-config";

const initialModel = (provider: AiProviderInfo, settings: AiSettingsView, models: AiProviderInfo["models"]) => {
  if (settings.provider === provider.id) return settings.model;
  return (models.find((m) => m.recommended) ?? models[0])?.id ?? "";
};

/** Everything about one provider: credentials, model, connection test, make default. */
export function ProviderPanel({
  provider,
  settings,
  onRecheck,
  rechecking,
}: {
  provider: AiProviderInfo;
  settings: AiSettingsView;
  onRecheck: () => void;
  rechecking: boolean;
}) {
  const isOllama = provider.id === "ollama";
  const models = isOllama ? settings.ollama.models : provider.models;
  const [model, setModel] = useState(() => initialModel(provider, settings, models));
  const test = useTestConnection();
  const update = useUpdateAiSettings();

  const isDefault = settings.provider === provider.id && settings.model === model;
  const canUse = provider.configured && !!model;

  return (
    <section
      id="provider-panel"
      role="tabpanel"
      aria-labelledby={`provider-tab-${provider.id}`}
      className="rounded-lg border bg-card"
    >
      <header className="flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h3 className="font-medium">{provider.name}</h3>
          <p className="max-w-[56ch] text-sm text-muted-foreground">{provider.description}</p>
        </div>
        <CredentialBadge provider={provider} />
      </header>

      <div className="space-y-6 px-5 py-5">
        {isOllama ? (
          <OllamaConfig ollama={settings.ollama} onRecheck={onRecheck} rechecking={rechecking} />
        ) : (
          provider.requiresApiKey && <ApiKeyField provider={provider} />
        )}

        <ModelSelect id={`model-${provider.id}`} models={models} value={model} onChange={setModel} />

        {test.data && test.variables?.model === model && (
          <p className="flex items-center gap-2 font-mono text-xs text-success" aria-live="polite">
            <Check className="size-3.5" />
            {model} answered in {test.data.latencyMs}ms
          </p>
        )}
      </div>

      <footer className="flex flex-col-reverse gap-2 border-t px-5 py-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          variant="ghost"
          size="sm"
          disabled={!canUse || test.isPending}
          onClick={() => test.mutate({ provider: provider.id, model })}
        >
          <Plug className={cn("size-3.5", test.isPending && "animate-pulse")} />
          {test.isPending ? "Testing…" : "Test connection"}
        </Button>
        <Button
          size="sm"
          disabled={!canUse || isDefault || update.isPending}
          onClick={() =>
            update.mutate({ provider: provider.id, model, customInstructions: settings.customInstructions })
          }
        >
          {isDefault ? (
            <>
              <Check className="size-3.5" /> Default for reviews
            </>
          ) : (
            "Use for reviews"
          )}
        </Button>
      </footer>
    </section>
  );
}
