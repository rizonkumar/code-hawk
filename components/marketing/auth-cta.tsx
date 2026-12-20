import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GitHubIcon } from "@/components/ui/github-icon";
import { cn } from "@/lib/utils";

/** Primary call to action: sign in when logged out, dashboard when logged in. */
export function AuthCta({
  signedIn,
  compact = false,
  className,
}: {
  signedIn: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Button
      asChild
      size={compact ? "sm" : "lg"}
      className={cn(!compact && "h-11 px-5 text-[15px]", className)}
    >
      {signedIn ? (
        <Link href="/dashboard">
          {compact ? "Dashboard" : "Go to dashboard"}
          <ArrowRight aria-hidden="true" />
        </Link>
      ) : (
        <Link href="/login">
          <GitHubIcon />
          {compact ? "Sign in" : "Sign in with GitHub"}
        </Link>
      )}
    </Button>
  );
}
