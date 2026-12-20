import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  done: boolean;
  href?: string;
  cta?: string;
}

/** Shown to new users until every step is done, then it disappears. */
export function OnboardingChecklist({ steps }: { steps: OnboardingStep[] }) {
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;
  const next = steps.find((s) => !s.done);

  return (
    <section aria-labelledby="onboarding-h" className="rounded-lg border bg-card">
      <header className="flex items-center justify-between gap-4 border-b px-5 py-3">
        <h2 id="onboarding-h" className="text-sm font-medium">Get your first review</h2>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {done}/{steps.length} done
        </span>
      </header>
      <ol className="divide-y">
        {steps.map((step, i) => (
          <li key={step.id} className="flex items-center gap-4 px-5 py-3">
            <span
              aria-hidden
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px]",
                step.done ? "border-success/40 bg-success/10 text-success" : "text-muted-foreground",
                step === next && "border-primary text-primary"
              )}
            >
              {step.done ? <Check className="size-3.5" strokeWidth={2.25} /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm", step.done ? "text-muted-foreground line-through decoration-border" : "font-medium")}>
                {step.title}
                <span className="sr-only">{step.done ? " (done)" : " (to do)"}</span>
              </p>
              {!step.done && <p className="text-sm text-muted-foreground">{step.description}</p>}
            </div>
            {!step.done && step.href && (
              <Link
                href={step.href}
                className={cn(
                  "shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  step === next ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {step.cta}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
