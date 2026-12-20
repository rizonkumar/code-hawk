import { LogoMark } from "@/components/brand/logo";
import { SeverityPill } from "@/components/marketing/severity-pill";
import { SequenceDiagram } from "@/components/marketing/sequence-diagram";
import {
  SAMPLE_ISSUES,
  SAMPLE_SUMMARY,
  SAMPLE_WALKTHROUGH,
} from "@/components/marketing/data/sample-review";

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="border-b border-border pb-2 text-[13px] font-semibold tracking-[-0.005em]">
      {children}
    </h4>
  );
}

/** A complete review as it appears on the PR, condensed. */
export function SampleReview() {
  return (
    <article
      aria-label="Sample Caret review"
      className="overflow-hidden rounded-lg border border-border bg-card"
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-5 py-3">
        <LogoMark className="size-5" />
        <p className="text-sm font-medium">Caret review</p>
        <p className="font-mono text-[11px] text-muted-foreground">acme/billing-api#142</p>
        <p className="ml-auto font-mono text-[11px] text-muted-foreground">
          claude-sonnet · 52s
        </p>
      </header>

      <div className="space-y-7 px-5 py-6 text-sm leading-relaxed">
        <section className="space-y-3">
          <Heading>Summary</Heading>
          <p className="text-muted-foreground">{SAMPLE_SUMMARY}</p>
          <ul className="divide-y divide-border rounded-md border border-border">
            {SAMPLE_WALKTHROUGH.map((w) => (
              <li key={w.file} className="grid gap-1 px-3 py-2 sm:grid-cols-[13rem_1fr] sm:gap-4">
                <span className="truncate font-mono text-[12px]">{w.file}</span>
                <span className="text-[13px] text-muted-foreground">{w.change}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <Heading>Issues</Heading>
          <ul className="space-y-2.5">
            {SAMPLE_ISSUES.map((i) => (
              <li key={i.where} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-3">
                <SeverityPill severity={i.severity} className="justify-self-start" />
                <p className="text-[13px]">
                  {i.title}{" "}
                  <span className="font-mono text-[11px] text-muted-foreground">{i.where}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <Heading>Flow</Heading>
          <SequenceDiagram />
        </section>

        <section className="flex flex-wrap items-center gap-3 rounded-md border border-sev-critical/30 bg-sev-critical/5 px-4 py-3">
          <span className="eyebrow text-sev-critical">Verdict</span>
          <p className="font-medium">Request changes</p>
          <p className="basis-full text-[13px] text-muted-foreground">
            Fix the comparison before merging. The rest can follow in this PR or the next.
          </p>
        </section>
      </div>
    </article>
  );
}
