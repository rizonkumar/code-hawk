import Link from "next/link";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/components/app/routes";
import { cn } from "@/lib/utils";

/** Failed review: the raw error, a retry, and the most likely place to fix it. */
export function ReviewFailure({
  error,
  onRetry,
  retrying,
}: {
  error: string | null;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <div role="alert" className="overflow-hidden rounded-lg border border-destructive/30">
      <div className="space-y-1 bg-destructive/5 px-5 py-4">
        <p className="font-medium">This review didn&apos;t finish</p>
        <p className="text-sm text-muted-foreground">
          Nothing was posted on the pull request. Fix the cause below (often a missing API key or an
          unreachable Ollama server), then run it again.
        </p>
      </div>
      <pre className="overflow-x-auto border-t border-destructive/20 bg-card px-5 py-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">
        {error ?? "No error details were recorded."}
      </pre>
      <div className="flex flex-wrap gap-2 border-t border-destructive/20 bg-card px-5 py-3">
        <Button size="sm" onClick={onRetry} disabled={retrying}>
          <RotateCw className={cn("size-3.5", retrying && "animate-spin")} />
          Retry review
        </Button>
        <Button asChild size="sm" variant="ghost">
          <Link href={ROUTES.settingsTab("ai")}>Check AI model settings</Link>
        </Button>
      </div>
    </div>
  );
}
