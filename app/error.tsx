"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/brand/status-screen";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="500"
      note="something broke here"
      title="This page failed to load."
      body="It's on our side, not yours. Try again; if it keeps happening, open an issue with the reference below."
      detail={error.digest ? `ref ${error.digest}` : undefined}
    >
      <Button onClick={reset}>
        <RotateCcw aria-hidden="true" />
        Try again
      </Button>
      <Button asChild variant="ghost">
        <Link href="/">Back to the homepage</Link>
      </Button>
    </StatusScreen>
  );
}
