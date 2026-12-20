"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { AiSettingsView } from "@/module/ai/types";
import { useSetOllamaBaseUrl } from "../hooks/use-ai-settings";

/** Ollama has no key: it needs a reachable server. Show status, address and installed models. */
export function OllamaConfig({
  ollama,
  onRecheck,
  rechecking,
}: {
  ollama: AiSettingsView["ollama"];
  onRecheck: () => void;
  rechecking: boolean;
}) {
  const [baseUrl, setBaseUrl] = useState(ollama.baseUrl);
  const save = useSetOllamaBaseUrl();
  const dirty = baseUrl.trim() !== ollama.baseUrl;

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "flex flex-col gap-3 rounded-md border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
          !ollama.reachable && "border-dashed"
        )}
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className={cn("mt-1.5 size-2 shrink-0 rounded-full", ollama.reachable ? "bg-success" : "bg-muted-foreground/40")}
          />
          <div className="space-y-0.5 text-sm">
            <p className="font-medium">
              {ollama.reachable
                ? `Ollama is running · ${ollama.models.length} model${ollama.models.length === 1 ? "" : "s"} installed`
                : "Ollama isn't reachable"}
            </p>
            {!ollama.reachable && (
              <p className="text-muted-foreground">
                Start it with <code className="rounded-sm border bg-muted px-1 font-mono text-xs">ollama serve</code>, then
                pull a model, e.g. <code className="rounded-sm border bg-muted px-1 font-mono text-xs">ollama pull qwen2.5-coder</code>.
              </p>
            )}
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onRecheck} disabled={rechecking} className="self-start sm:self-auto">
          <RotateCw className={cn("size-3.5", rechecking && "animate-spin")} />
          Check again
        </Button>
      </div>

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (dirty) save.mutate(baseUrl.trim());
        }}
      >
        <Label htmlFor="ollama-url">Server address</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="ollama-url"
            type="url"
            inputMode="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="http://localhost:11434"
            className="flex-1 font-mono text-[13px]"
          />
          <Button type="submit" variant="outline" disabled={!dirty || save.isPending}>
            {save.isPending ? "Saving…" : "Save address"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Reviews run on your machine. The diff never leaves it. The server must be able to reach this address.
        </p>
      </form>
    </div>
  );
}
