import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { GitHubIcon } from "@/components/ui/github-icon";
import { SessionCta } from "@/components/marketing/session-cta";
import { REPO_URL } from "@/components/marketing/section";

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#models", label: "Models" },
  { href: "#the-review", label: "The review" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-6 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="Caret home"
          className="-m-1 rounded-md p-1"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden size-9 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground sm:inline-flex"
          >
            <GitHubIcon />
            <span className="sr-only">Caret on GitHub (opens in a new tab)</span>
          </a>
          <ThemeToggle />
          <SessionCta compact className="ml-2" />
        </div>
      </div>
    </header>
  );
}
