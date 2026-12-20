"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AiModelOption } from "@/module/ai/types";

export function ModelSelect({
  id,
  models,
  value,
  onChange,
  disabled,
}: {
  id: string;
  models: AiModelOption[];
  value: string;
  onChange: (model: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Model</Label>
      <Select value={value} onValueChange={onChange} disabled={disabled || models.length === 0}>
        <SelectTrigger id={id} className="h-9 w-full">
          <SelectValue placeholder={models.length ? "Choose a model" : "No models available"} />
        </SelectTrigger>
        <SelectContent>
          {models.map((m) => (
            <SelectItem key={m.id} value={m.id}>
              <span>{m.label}</span>
              <span className="font-mono text-[11px] text-muted-foreground">{m.id}</span>
              {m.recommended && <span className="font-mono text-[10px] text-primary uppercase">recommended</span>}
              {m.free && <span className="font-mono text-[10px] text-success uppercase">free</span>}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
