import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import LoginForm from "@/module/auth/components/login-form";
import { RedirectIfSignedIn } from "@/module/auth/components/redirect-if-signed-in";
import { PermissionList } from "@/module/auth/components/permission-list";
import { ReviewComment } from "@/components/marketing/review-comment";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Caret with GitHub.",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>

      <div className="flex flex-col px-4 py-5 sm:px-8">
        <header className="flex items-center justify-between">
          <Link href="/" aria-label="Caret home" className="-m-1 rounded-md p-1">
            <Logo />
          </Link>
          <ThemeToggle />
        </header>

        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-16">
          <p className="eyebrow">Sign in</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.025em]">
            Reviews start with your GitHub account.
          </h1>
          <p className="mt-3 text-muted-foreground">
            New here? Signing in creates your account. No password to remember.
          </p>

          <div className="mt-8">
            <LoginForm />
          </div>

          <PermissionList />
        </main>

        <footer>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to the homepage
          </Link>
        </footer>
      </div>

      <aside
        aria-label="What a Caret review looks like"
        className="hidden flex-col justify-center gap-6 border-l border-border bg-card/40 px-10 py-16 lg:flex xl:px-16"
      >
        <p className="eyebrow">What lands on your pull request</p>
        <div className="max-w-lg">
          <ReviewComment />
        </div>
        <p className="max-w-lg font-mono text-[12px] leading-5 text-muted-foreground">
          One comment per push. Issues ranked by severity, each pinned to a
          file and line, with a fix you can paste.
        </p>
      </aside>
    </div>
  );
}
