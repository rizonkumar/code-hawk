import { Section } from "@/components/marketing/section";
import { STEPS, type MetaTone, type Step } from "@/components/marketing/data/content";
import { cn } from "@/lib/utils";

const TONE: Record<MetaTone, string> = {
  muted: "text-muted-foreground",
  added: "text-added",
  removed: "text-removed",
  critical: "text-sev-critical",
  major: "text-sev-major",
  minor: "text-sev-minor",
};

const stepNumber = (i: number) => String(i + 1).padStart(2, "0");

export function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      index="01"
      label="How it works"
      title="Three steps, and you already do two of them."
    >
      <ol className="border-t border-border">
        {STEPS.map((step, i) => (
          <StepRow key={step.title} step={step} n={stepNumber(i)} />
        ))}
      </ol>
    </Section>
  );
}

function StepRow({ step, n }: { step: Step; n: string }) {
  return (
    <li className="grid gap-x-8 gap-y-4 border-b border-border py-8 sm:grid-cols-[5rem_1fr] md:grid-cols-[5rem_1fr_16.5rem]">
      <span
        aria-hidden="true"
        className="font-mono text-4xl leading-none tracking-tight text-muted-foreground/60 tabular-nums"
      >
        {n}
      </span>
      <div>
        <h3 className="text-lg font-semibold tracking-[-0.01em]">
          <span className="sr-only">Step {n}: </span>
          {step.title}
        </h3>
        <p className="mt-2 max-w-[52ch] leading-relaxed text-muted-foreground">{step.body}</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 self-start rounded-md border border-border bg-card px-3 py-2.5 font-mono text-[12px] leading-5 sm:col-start-2 md:col-start-auto">
        {step.receipt.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="flex flex-wrap gap-x-1.5">
              {row.parts.map((part) => (
                <span key={part.text} className={cn(part.tone && TONE[part.tone])}>
                  {part.text}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
