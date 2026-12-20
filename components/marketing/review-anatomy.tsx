import { Section } from "@/components/marketing/section";
import { SampleReview } from "@/components/marketing/sample-review";
import { REVIEW_PARTS } from "@/components/marketing/data/sample-review";

export function ReviewAnatomy() {
  return (
    <Section
      id="the-review"
      index="03"
      label="The review"
      title="Written like a careful senior reviewer, not a linter."
      lede="Every review has the same shape, so you learn where to look. Most PRs take under a minute to read."
    >
      <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <ol className="space-y-6">
          {REVIEW_PARTS.map((part, i) => (
            <li key={part.title} className="grid grid-cols-[2rem_1fr] gap-x-2">
              <span className="font-mono text-[12px] leading-6 text-muted-foreground tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-medium leading-6">{part.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{part.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <SampleReview />
      </div>
    </Section>
  );
}
