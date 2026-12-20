"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ChevronsUpDown, LogOut, Settings, Sparkles, SunMoon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar";
import { signOut, useSession } from "@/lib/auth-client";
import { ROUTES } from "./routes";

const initialsOf = (name?: string | null) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "?";

/** Avatar button at the bottom of the sidebar: theme, settings, sign out. */
export function UserMenu() {
  const router = useRouter();
  const { data: session } = useSession();
  const { isMobile, setOpenMobile } = useSidebar();
  const { resolvedTheme, setTheme } = useTheme();
  const user = session?.user;
  const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

  const closeOnMobile = () => isMobile && setOpenMobile(false);
  const handleSignOut = () =>
    signOut({ fetchOptions: { onSuccess: () => router.push(ROUTES.login) } });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          tooltip={user?.name ?? "Account"}
          className="data-[state=open]:bg-sidebar-accent"
          aria-label="Open account menu"
        >
          <Avatar className="size-8 rounded-md border">
            <AvatarImage src={user?.image ?? undefined} alt="" />
            <AvatarFallback className="rounded-md font-mono text-[11px]">
              {initialsOf(user?.name)}
            </AvatarFallback>
          </Avatar>
          <span className="grid min-w-0 flex-1 text-left leading-tight">
            <span className="truncate text-sm font-medium">{user?.name ?? "Loading…"}</span>
            <span className="truncate font-mono text-[11px] text-muted-foreground">
              {user?.email ?? ""}
            </span>
          </span>
          <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" sideOffset={8} className="w-60">
        <DropdownMenuLabel className="font-normal">
          <span className="eyebrow">Signed in with GitHub</span>
        </DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => setTheme(nextTheme)}>
          <SunMoon className="size-4" strokeWidth={1.75} />
          {nextTheme === "light" ? "Light" : "Dark"} theme
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={ROUTES.settingsTab("ai")} onClick={closeOnMobile}>
            <Sparkles className="size-4" strokeWidth={1.75} />
            AI model
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={ROUTES.settings} onClick={closeOnMobile}>
            <Settings className="size-4" strokeWidth={1.75} />
            Account settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleSignOut} variant="destructive">
          <LogOut className="size-4" strokeWidth={1.75} />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
