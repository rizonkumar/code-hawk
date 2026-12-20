import { Logo } from "@/components/brand/logo";
import { REPO_URL } from "@/components/marketing/section";

const FOOTER_LINKS = [
  { href: REPO_URL, label: "Source" },
  { href: `${REPO_URL}/issues`, label: "Issues" },
  { href: "https://github.com/rizonkumar", label: "Rizon Kumar Rahi" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="font-mono text-[11px] text-muted-foreground">
            Open source under the MIT license. Built by Rizon Kumar Rahi.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
