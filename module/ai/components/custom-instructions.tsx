"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AiSettingsView } from "@/module/ai/types";
import { useUpdateAiSettings } from "../hooks/use-ai-settings";

const MAX = 2000;

/** Extra guidance appended to every review prompt. */
export function CustomInstructions({ settings }: { settings: AiSettingsView }) {
  const saved = settings.customInstructions ?? "";
  const [value, setValue] = useState(saved);
  const update = useUpdateAiSettings();
  const dirty = value.trim() !== saved.trim();

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        update.mutate({
          provider: settings.provider,
          model: settings.model,
          customInstructions: value.trim() || null,
        });
      }}
    >
      <Label htmlFor="custom-instructions">Review instructions</Label>
      <p id="custom-instructions-hint" className="text-sm text-muted-foreground">
        Added to every review prompt, whichever model runs it.
      </p>
      <Textarea
        id="custom-instructions"
        aria-describedby="custom-instructions-hint"
        value={value}
        maxLength={MAX}
        onChange={(e) => setValue(e.target.value)}
        placeholder={"Focus on security and data validation.\nWe use Zod for input parsing and Prisma for the database.\nSkip style nits; Prettier handles formatting."}
        className="min-h-32 font-mono text-[13px] leading-relaxed"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {value.length}/{MAX}
        </span>
        <div className="flex gap-2">
          {dirty && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setValue(saved)}>
              Discard
            </Button>
          )}
          <Button type="submit" variant="outline" size="sm" disabled={!dirty || update.isPending}>
            {update.isPending ? "Saving…" : "Save instructions"}
          </Button>
        </div>
      </div>
    </form>
  );
}
