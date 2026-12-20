import { SEQUENCE_ACTORS, SEQUENCE_MESSAGES } from "@/components/marketing/data/sample-review";
import { cn } from "@/lib/utils";

const ACTOR_COUNT = SEQUENCE_ACTORS.length;

/** Column position (as a percentage) of an actor's lifeline center. */
const lifeline = (i: number) => ((i + 0.5) / ACTOR_COUNT) * 100;

/** A small HTML/CSS rendering of the Mermaid sequence diagram a review can include. */
export function SequenceDiagram() {
  return (
    <figure className="rounded-md border border-border bg-background p-4">
      <div className="relative">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${ACTOR_COUNT}, minmax(0, 1fr))` }}>
          {SEQUENCE_ACTORS.map((a) => (
            <span
              key={a}
              className="mx-auto rounded border border-border bg-card px-2 py-1 font-mono text-[11px]"
            >
              {a}
            </span>
          ))}
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-8">
          {SEQUENCE_ACTORS.map((a, i) => (
            <span
              key={a}
              className="absolute inset-y-0 w-px bg-border"
              style={{ left: `${lifeline(i)}%` }}
            />
          ))}
        </div>

        <ol className="relative mt-2 space-y-1 pb-1">
          {SEQUENCE_MESSAGES.map((m) => {
            const left = Math.min(lifeline(m.from), lifeline(m.to));
            const width = Math.abs(lifeline(m.to) - lifeline(m.from));
            const forward = m.to > m.from;
            return (
              <li key={m.label} className="relative h-9">
                <span
                  className="absolute top-1 -translate-x-1/2 whitespace-nowrap font-mono text-[10.5px] text-muted-foreground"
                  style={{ left: `${left + width / 2}%` }}
                >
                  {m.label}
                  <span className="sr-only">
                    {` from ${SEQUENCE_ACTORS[m.from]} to ${SEQUENCE_ACTORS[m.to]}`}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-6 h-px",
                    forward ? "bg-foreground/70" : "border-t border-dashed border-foreground/50",
                  )}
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  <span
                    className={cn(
                      "absolute -top-[3.5px] size-0 border-y-4 border-y-transparent",
                      forward
                        ? "right-0 border-l-[6px] border-l-foreground/70"
                        : "left-0 border-r-[6px] border-r-foreground/50",
                    )}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="mt-2 font-mono text-[10.5px] text-muted-foreground">
        sequenceDiagram · rendered from Mermaid
      </figcaption>
    </figure>
  );
}
