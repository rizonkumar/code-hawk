"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  CommandPalette,
  CommandPaletteTrigger,
  useCommandPalette,
} from "./command-palette";

const LABELS: Record<string, string> = {
  dashboard: "Overview",
  repository: "Repositories",
  reviews: "Reviews",
  settings: "Settings",
};

function useCrumbs() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  return parts.map((part, i) => ({
    href: "/" + parts.slice(0, i + 1).join("/"),
    label: LABELS[part] ?? (parts[i - 1] === "reviews" ? "Review" : part),
  }));
}

export function AppTopbar() {
  const crumbs = useCrumbs();
  const { open, setOpen } = useCommandPalette();
  // Overview is the root crumb; deeper pages drop it to keep the bar short.
  const visible = crumbs.length > 1 ? crumbs.slice(1) : crumbs;

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4 md:px-6">
      <SidebarTrigger className="-ml-1.5 size-8 text-muted-foreground hover:text-foreground" />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-2 font-mono text-[12px]">
          <li className="hidden text-muted-foreground sm:block" aria-hidden>
            ~
          </li>
          {visible.map((c, i) => {
            const last = i === visible.length - 1;
            return (
              <Fragment key={c.href}>
                <li aria-hidden className="text-muted-foreground/60">/</li>
                <li className="min-w-0 truncate">
                  {last ? (
                    <span aria-current="page" className="text-foreground">
                      {c.label.toLowerCase()}
                    </span>
                  ) : (
                    <Link
                      href={c.href}
                      className="rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {c.label.toLowerCase()}
                    </Link>
                  )}
                </li>
              </Fragment>
            );
          })}
        </ol>
      </nav>
      <CommandPaletteTrigger onOpen={() => setOpen(true)} />
      <CommandPalette open={open} onOpenChange={setOpen} />
    </header>
  );
}
