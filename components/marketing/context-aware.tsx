import { ArrowDown, ArrowRight } from "lucide-react";
import { Section } from "@/components/marketing/section";
import { RAG_PIPELINE } from "@/components/marketing/data/content";

export function ContextAware() {
  return (
    <Section
      id="context"
      index="04"
      label="Context"
      title="It reads more than the diff."
      lede="When you connect a repository, Caret splits the code into chunks, embeds them and stores the vectors in Pinecone. On each pull request it searches that index with the changed code and gives the model the closest matches: the caller of the function you edited, the type it returns, the test that covers it. That is how a review can say a renamed field breaks a consumer two folders away."
    >
      <ol
        aria-label="How context is retrieved for a review"
        className="flex flex-col items-stretch gap-2 md:flex-row md:items-center"
      >
        {RAG_PIPELINE.map((node, i) => (
          <li key={node.label} className="flex flex-col items-center gap-2 md:flex-1 md:flex-row">
            <div
              className={
                i === RAG_PIPELINE.length - 1
                  ? "w-full rounded-md border border-primary/50 bg-primary/5 px-3 py-2.5"
                  : "w-full rounded-md border border-border bg-card px-3 py-2.5"
              }
            >
              <p className="text-sm font-medium">{node.label}</p>
              <p className="font-mono text-[11px] text-muted-foreground">{node.detail}</p>
            </div>
            {i < RAG_PIPELINE.length - 1 ? (
              <>
                <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 text-muted-foreground md:block" />
                <ArrowDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground md:hidden" />
              </>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="mt-5 font-mono text-[11px] leading-5 text-muted-foreground">
        Optional. Without a Pinecone key, reviews work from the diff alone.
      </p>
    </Section>
  );
}
