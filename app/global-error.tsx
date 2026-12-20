"use client";

import "./globals.css";

/**
 * Last-resort boundary: replaces the root layout, so it renders its own <html>
 * and avoids providers, fonts and components that might be what failed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-dvh items-center justify-center bg-background px-4 font-sans text-foreground antialiased">
        <main className="w-full max-w-xl">
          <pre aria-hidden="true" className="font-mono text-sm leading-6">
            <span className="text-muted-foreground">500</span>
            {"\n"}
            <span className="text-primary">^^^ caret could not start</span>
          </pre>
          <h1 className="mt-8 text-3xl font-semibold tracking-[-0.025em]">
            Something went wrong loading Caret.
          </h1>
          <p className="mt-3 text-muted-foreground">
            Reload the page. If it keeps failing, the server may be restarting.
          </p>
          {error.digest ? (
            <p className="mt-4 font-mono text-[12px] text-muted-foreground">ref {error.digest}</p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="mt-8 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
