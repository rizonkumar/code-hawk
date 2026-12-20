import type { Metadata } from "next";
import { OverviewView } from "@/module/dashboard/components/overview-view";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return <OverviewView />;
}
