import { cn } from "@/lib/utils";
import type { AiProviderInfo } from "@/module/ai/types";

const SOURCE_LABEL: Record<NonNullable<AiProviderInfo["credentialSource"]>, string> = {
  server: "server key",
  user: "your key",
  local: "local",
};

function badgeLabel(p: Pick<AiProviderInfo, "configured" | "credentialSource" | "requiresApiKey">) {
  if (p.configured && p.credentialSource) return SOURCE_LABEL[p.credentialSource];
  return p.requiresApiKey ? "needs key" : "not running";
}

/** Dot + mono label: whether a provider can be used right now, and why. */
export function CredentialBadge({
  provider,
  className,
}: {
  provider: Pick<AiProviderInfo, "configured" | "credentialSource" | "requiresApiKey">;
  className?: string;
}) {
  const label = badgeLabel(provider);
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 font-mono text-[11px] leading-none whitespace-nowrap",
        provider.configured ? "text-foreground" : "text-muted-foreground",
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          provider.configured ? "bg-success" : "border border-muted-foreground/60"
        )}
      />
      {label}
    </span>
  );
}
