"use client";

import { useState } from "react";
import { ArrowUpRight, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AiProviderInfo } from "@/module/ai/types";
import { useDeleteApiKey, useSaveApiKey } from "../hooks/use-ai-settings";

/** Save / replace / delete the user's own key for one provider. The key is never read back. */
export function ApiKeyField({ provider }: { provider: AiProviderInfo }) {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const save = useSaveApiKey();
  const remove = useDeleteApiKey();
  const inputId = `api-key-${provider.id}`;
  const hasUserKey = provider.credentialSource === "user" && !!provider.keyHint;

  const idleLabel = hasUserKey ? "Replace key" : "Save key";
  const submitLabel = save.isPending ? "Saving…" : idleLabel;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const apiKey = value.trim();
    if (!apiKey) return;
    save.mutate({ provider: provider.id, apiKey }, { onSuccess: () => setValue("") });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={inputId}>API key</Label>
        {provider.apiKeyUrl && (
          <a
            href={provider.apiKeyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Get a key <ArrowUpRight className="size-3" />
          </a>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Input
            id={inputId}
            type={visible ? "text" : "password"}
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={hasUserKey ? `Saved key ••••${provider.keyHint}. Paste to replace` : "Paste your key"}
            className="pr-9 font-mono text-[13px]"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={visible ? "Hide key" : "Show key"}
          >
            {visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        </div>
        <Button type="submit" variant="outline" disabled={!value.trim() || save.isPending}>
          {submitLabel}
        </Button>
        {hasUserKey && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => remove.mutate(provider.id)}
            disabled={remove.isPending}
            aria-label={`Delete saved ${provider.name} key`}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {provider.credentialSource === "server"
          ? "This server already has a key for this provider. Add your own to use your quota instead."
          : "Encrypted at rest with AES-256-GCM. Only the last four characters are ever shown."}
      </p>
    </form>
  );
}
