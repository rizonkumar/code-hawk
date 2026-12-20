import { cn } from "@/lib/utils";

/**
 * Editorial section: a narrow "margin note" column (index + label) beside the content.
 * On small screens the note sits above the content.
 */
export function Section({
  id,
  index,
  label,
  title,
  lede,
  children,
  className,
}: {
  id: string;
  index: string;
  label: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("border-t border-border", className)}
    >
      <div className="mx-auto grid max-w-[1200px] gap-x-10 gap-y-6 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-3">
          <p className="eyebrow flex items-center gap-3 lg:sticky lg:top-24">
            <span className="tabular-nums text-foreground">{index}</span>
            <span aria-hidden="true" className="h-px w-6 bg-border" />
            <span>{label}</span>
          </p>
        </div>
        <div className="min-w-0 lg:col-span-9">
          <h2
            id={headingId}
            className="max-w-[22ch] text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] sm:text-4xl"
          >
            {title}
          </h2>
          {lede ? (
            <p className="mt-5 max-w-[60ch] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {lede}
            </p>
          ) : null}
          <div className="mt-12">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("mx-auto max-w-[1200px] px-4 sm:px-6", className)}>
      {children}
    </div>
  );
}

export const REPO_URL = "https://github.com/rizonkumar/code-hawk";
