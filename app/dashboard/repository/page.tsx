import type { Metadata } from "next";
import { RepositoriesView } from "@/module/repository/components/repositories-view";

export const metadata: Metadata = { title: "Repositories" };

export default function RepositoryPage() {
  return <RepositoriesView />;
}
