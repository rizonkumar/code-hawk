import Link from "next/link";
import { Logo } from "@/components/brand/logo";

/**
 * Full-page status screen (404, errors) in the compiler-diagnostic style:
 * a mono status code with amber carets underlining it.
 */
export function StatusScreen({
  code,
  note,
  title,
  body,
  detail,
  children,
}: {
  code: string;
  /** Short annotation printed after the carets. */
  note: string;
  title: string;
  body: string;
  /** Optional mono line, e.g. an error digest. */
  detail?: string;
  /** Actions. */
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col px-4 py-5 sm:px-8">
      <header>
        <Link href="/" aria-label="Caret home" className="-m-1 inline-flex rounded-md p-1">
          <Logo />
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-16">
        <pre aria-hidden="true" className="font-mono text-sm leading-6">
          <span className="text-muted-foreground">{code}</span>
          {"\n"}
          <span className="text-primary">
            {"^".repeat(code.length)} {note}
          </span>
        </pre>
        <h1 className="mt-8 text-balance text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-[52ch] text-pretty text-muted-foreground">{body}</p>
        {detail ? (
          <p className="mt-4 font-mono text-[12px] text-muted-foreground">{detail}</p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>
      </main>
    </div>
  );
}
