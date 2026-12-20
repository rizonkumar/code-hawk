import { cn } from "@/lib/utils";

export type Severity = "critical" | "major" | "minor" | "nit";

const styles: Record<Severity, string> = {
  critical: "text-sev-critical bg-sev-critical/10 ring-sev-critical/25",
  major: "text-sev-major bg-sev-major/10 ring-sev-major/25",
  minor: "text-sev-minor bg-sev-minor/10 ring-sev-minor/25",
  nit: "text-sev-nit bg-sev-nit/10 ring-sev-nit/25",
};

/** Dot + mono label, per DESIGN.md status-pill pattern. Text carries the meaning, not color alone. */
export function SeverityPill({
  severity,
  className,
}: {
  severity: Severity;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium leading-4 ring-1 ring-inset",
        styles[severity],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}
