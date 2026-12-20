"use client";

import { ErrorState } from "@/module/dashboard/components/states";
import { PageHeader } from "@/module/dashboard/components/page-header";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <PageHeader eyebrow="Error" title="This page didn't load" description="Something failed on our side. Your data is safe." />
      <ErrorState title="Unexpected error" error={error.digest ? `Reference: ${error.digest}` : error} onRetry={reset} />
    </div>
  );
}
