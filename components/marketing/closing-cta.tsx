import { SessionCta } from "@/components/marketing/session-cta";
import { LogoMark } from "@/components/brand/logo";

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-border">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-8 px-4 py-20 sm:px-6 md:flex-row md:items-end md:justify-between lg:py-28">
        <div>
          <LogoMark className="size-10" />
          <h2
            id="cta-title"
            className="mt-6 max-w-[18ch] text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl"
          >
            Point it at a repo and open a PR.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Setup takes about two minutes. The first review takes one.
          </p>
          <p className="mt-8 max-w-[52ch] border-l border-border pl-4 font-mono text-[12px] leading-5 text-muted-foreground">
            <span className="text-foreground">caret</span> (n.) ^ — the
            proofreader&rsquo;s mark for &ldquo;something belongs here&rdquo;.
            Also the text cursor. Caret marks the spot in your diff that needs
            attention.
          </p>
        </div>
        <SessionCta />
      </div>
    </section>
  );
}
