"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SettingsTab } from "@/components/app/routes";
import { PageHeader } from "@/module/dashboard/components/page-header";
import { AiModelSettings } from "@/module/ai/components/ai-model-settings";
import { ProfileForm } from "./profile-form";
import { RepositoryList } from "./repository-list";
import { UsagePanel } from "./usage-panel";

const TABS: { value: SettingsTab; label: string }[] = [
  { value: "profile", label: "Profile" },
  { value: "ai", label: "AI model" },
  { value: "repositories", label: "Repositories" },
  { value: "usage", label: "Usage" },
];

export function SettingsView({ initialTab }: { initialTab: SettingsTab }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<SettingsTab>(initialTab);

  const onTabChange = (value: string) => {
    setTab(value as SettingsTab);
    router.replace(`${pathname}?tab=${value}`, { scroll: false });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Settings"
        description="Your profile, the model that reviews your code, connected repositories and plan usage."
      />
      <Tabs value={tab} onValueChange={onTabChange} className="gap-8">
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="profile">
          <ProfileForm />
        </TabsContent>
        <TabsContent value="ai">
          <AiModelSettings />
        </TabsContent>
        <TabsContent value="repositories">
          <RepositoryList />
        </TabsContent>
        <TabsContent value="usage">
          <UsagePanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
