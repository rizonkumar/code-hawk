"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import {
  FolderGit2,
  MessageSquareCode,
  MonitorCog,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { getConnectedRepositories } from "@/module/settings/actions";
import { useReviews } from "@/module/review/hooks/use-reviews";
import { StatusPill } from "@/module/review/components/status-pill";
import { queryKeys } from "@/hooks/query-keys";
import { NAV_ITEMS } from "@/components/app/nav";
import { ROUTES } from "@/components/app/routes";

const PAGES = [
  ...NAV_ITEMS,
  { title: "AI model settings", href: ROUTES.settingsTab("ai"), icon: Sparkles },
];

export function useCommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return { open, setOpen };
}

export function CommandPaletteTrigger({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex h-8 items-center gap-2 rounded-md border border-input bg-background px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-60"
      aria-label="Search pages, repositories and reviews"
    >
      <Search className="size-4" strokeWidth={1.75} />
      <span className="hidden sm:inline">Jump to…</span>
      <Kbd className="ml-auto hidden sm:inline-flex">⌘K</Kbd>
    </button>
  );
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const { data: repositories } = useQuery({
    queryKey: queryKeys.connectedRepositories,
    queryFn: () => getConnectedRepositories(),
    enabled: open,
    staleTime: 60_000,
  });
  const { data: reviews } = useReviews();

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Jump to"
      description="Search pages, repositories and reviews"
      showCloseButton={false}
    >
      <CommandInput placeholder="Search pages, repositories, pull requests…" />
      <CommandList>
        <CommandEmpty>Nothing matches that.</CommandEmpty>
        <CommandGroup heading="Pages">
          {PAGES.map(({ title, href, icon: Icon }) => (
            <CommandItem key={href} value={`page ${title}`} onSelect={() => go(href)}>
              <Icon strokeWidth={1.75} />
              {title}
            </CommandItem>
          ))}
        </CommandGroup>

        {reviews && reviews.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Recent reviews">
              {reviews.slice(0, 8).map((r) => (
                <CommandItem
                  key={r.id}
                  value={`review ${r.pullRequestTitle} ${r.repository.fullName} ${r.pullRequestNumber}`}
                  onSelect={() => go(ROUTES.review(r.id))}
                >
                  <MessageSquareCode strokeWidth={1.75} />
                  <span className="min-w-0 flex-1 truncate">{r.pullRequestTitle}</span>
                  <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                    {r.repository.name}#{r.pullRequestNumber}
                  </span>
                  <StatusPill status={r.status} className="h-5" />
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {repositories && repositories.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Connected repositories">
              {repositories.map((repo) => (
                <CommandItem
                  key={repo.id}
                  value={`repo ${repo.fullName}`}
                  onSelect={() => go(ROUTES.reviewsForRepository(repo.id))}
                >
                  <FolderGit2 strokeWidth={1.75} />
                  <span className="truncate font-mono text-[13px]">{repo.fullName}</span>
                  <CommandShortcut>reviews</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem value="action connect repository" onSelect={() => go(ROUTES.repositories)}>
            <Plus strokeWidth={1.75} />
            Connect a repository
          </CommandItem>
          <CommandItem
            value="action toggle theme dark light"
            onSelect={() => {
              setTheme(resolvedTheme === "dark" ? "light" : "dark");
              onOpenChange(false);
            }}
          >
            <MonitorCog strokeWidth={1.75} />
            Switch to {resolvedTheme === "dark" ? "light" : "dark"} theme
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
