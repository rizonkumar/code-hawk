import { ArrowUpRight } from "lucide-react";
import { SessionCta } from "@/components/marketing/session-cta";
import { PrReviewDemo } from "@/components/marketing/pr-review-demo";
import { REPO_URL } from "@/components/marketing/section";

const HERO_FACTS = [
  { value: "~1 min", label: "diff to comment" },
  { value: "9", label: "model providers" },
  { value: "$0", label: "with Gemini or Ollama" },
] as const;

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] items-center gap-x-12 gap-y-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-12 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-5">
          <p className="eyebrow">
            Open-source pull request reviews for GitHub
          </p>
          <h1
            id="hero-title"
            className="mt-5 text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl"
          >
            Reviews that point at the exact line.
          </h1>
          <p className="mt-6 max-w-[46ch] text-pretty text-lg leading-relaxed text-muted-foreground">
            Open a pull request and, about a minute later, Caret comments on
            it: issues ranked by severity, each pinned to a file and line, with
            a fix you can paste. Use Gemini for free, run a model locally with
            Ollama, or bring your own key.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <SessionCta />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-[15px] font-medium text-foreground underline decoration-border underline-offset-[6px] transition-colors duration-150 hover:decoration-foreground"
            >
              View on GitHub
              <ArrowUpRight
                className="size-4 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px"
                aria-hidden="true"
              />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
            {HERO_FACTS.map(({ value, label }) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-mono text-lg tabular-nums text-foreground">
                  {value}
                </dd>
                <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <PrReviewDemo />
        </div>
      </div>
    </section>
  );
}
