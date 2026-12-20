"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/module/dashboard/components/states";
import { SectionHeading } from "@/module/dashboard/components/page-header";
import type { AiProviderId } from "@/module/ai/types";
import { useAiSettings } from "../hooks/use-ai-settings";
import { ProviderList } from "./provider-list";
import { ProviderPanel } from "./provider-panel";
import { CustomInstructions } from "./custom-instructions";

function AiSettingsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]" aria-busy>
      <Skeleton className="h-[420px] w-full" />
      <Skeleton className="h-[420px] w-full" />
    </div>
  );
}

/** Settings → AI model: pick the provider and model that review your pull requests. */
export function AiModelSettings() {
  const { data, isLoading, error, refetch, isRefetching } = useAiSettings();
  const [selected, setSelected] = useState<AiProviderId | null>(null);

  if (isLoading) return <AiSettingsSkeleton />;
  if (error || !data) {
    return <ErrorState title="Couldn't load AI settings" error={error} onRetry={() => refetch()} retrying={isRefetching} />;
  }

  const current = selected ?? data.provider;
  const provider = data.providers.find((p) => p.id === current) ?? data.providers[0];

  return (
    <div className="space-y-10">
      <section>
        <SectionHeading
          title="Provider and model"
          action={
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3" /> Keys encrypted at rest
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
          <ProviderList
            providers={data.providers}
            selected={provider.id}
            defaultProvider={data.provider}
            onSelect={setSelected}
          />
          <ProviderPanel
            key={provider.id}
            provider={provider}
            settings={data}
            onRecheck={() => refetch()}
            rechecking={isRefetching}
          />
        </div>
      </section>
      <section>
        <SectionHeading title="Instructions" />
        <CustomInstructions key={data.customInstructions ?? ""} settings={data} />
      </section>
    </div>
  );
}
