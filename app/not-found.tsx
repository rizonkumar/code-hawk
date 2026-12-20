import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/brand/status-screen";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      note="nothing at this address"
      title="This page doesn't exist."
      body="The link may be old, or the repository or review it pointed to was removed."
    >
      <Button asChild>
        <Link href="/dashboard">Open dashboard</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/">Back to the homepage</Link>
      </Button>
    </StatusScreen>
  );
}
