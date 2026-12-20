"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

/**
 * Light/dark switch. Icons swap with CSS (no mount flash, no hydration mismatch):
 * a sun shows in dark mode (click for light), a moon in light mode.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <Sun className="hidden size-4 dark:block" strokeWidth={1.75} aria-hidden="true" />
      <Moon className="size-4 dark:hidden" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">Toggle light or dark theme</span>
    </button>
  );
}
