import { FolderGit2, LayoutGrid, MessageSquareCode, Settings } from "lucide-react";
import { ROUTES } from "./routes";

export const NAV_ITEMS = [
  { title: "Overview", href: ROUTES.overview, icon: LayoutGrid },
  { title: "Repositories", href: ROUTES.repositories, icon: FolderGit2 },
  { title: "Reviews", href: ROUTES.reviews, icon: MessageSquareCode },
  { title: "Settings", href: ROUTES.settings, icon: Settings },
] as const;

export const isNavActive = (pathname: string, href: string) =>
  href === ROUTES.overview
    ? pathname === href
    : pathname === href || pathname.startsWith(href + "/");
