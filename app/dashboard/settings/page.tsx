import type { Metadata } from "next";
import { SETTINGS_TABS, type SettingsTab } from "@/components/app/routes";
import { SettingsView } from "@/module/settings/components/settings-view";

export const metadata: Metadata = { title: "Settings" };

const isTab = (v?: string): v is SettingsTab => SETTINGS_TABS.includes(v as SettingsTab);

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return <SettingsView initialTab={isTab(tab) ? tab : "profile"} />;
}
