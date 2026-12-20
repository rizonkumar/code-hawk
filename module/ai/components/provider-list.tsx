"use client";

import { cn } from "@/lib/utils";
import type { AiProviderId, AiProviderInfo } from "@/module/ai/types";
import { CredentialBadge } from "./credential-badge";

/**
 * Left rail of providers. Behaves like a listbox of tabs: one selected panel,
 * the current default marked with an amber "default" tag.
 */
export function ProviderList({
  providers,
  selected,
  defaultProvider,
  onSelect,
}: {
  providers: AiProviderInfo[];
  selected: AiProviderId;
  defaultProvider: AiProviderId;
  onSelect: (id: AiProviderId) => void;
}) {
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const index = providers.findIndex((p) => p.id === selected);
    const next = providers[(index + step + providers.length) % providers.length];
    onSelect(next.id);
    document.getElementById(`provider-tab-${next.id}`)?.focus();
  };

  return (
    <div onKeyDown={onKeyDown} role="tablist" aria-label="AI providers" aria-orientation="vertical" className="flex flex-col divide-y overflow-hidden rounded-lg border bg-card">
      {providers.map((p) => {
        const active = p.id === selected;
        return (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={`provider-tab-${p.id}`}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            aria-controls="provider-panel"
            onClick={() => onSelect(p.id)}
            className={cn(
              "flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              active ? "bg-accent" : "hover:bg-accent/50"
            )}
          >
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                {p.name}
                {p.id === defaultProvider && (
                  <span className="rounded-sm border border-primary/40 px-1 font-mono text-[10px] leading-4 tracking-[0.06em] text-primary uppercase">
                    default
                  </span>
                )}
              </span>
            </span>
            <CredentialBadge provider={p} />
          </button>
        );
      })}
    </div>
  );
}
