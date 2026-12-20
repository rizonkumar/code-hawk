"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { GitHubIcon } from "@/components/ui/github-icon";

const SIGN_IN_ERROR = "Couldn't reach GitHub. Check your connection and try again.";

/** GitHub sign-in button. Stays in its loading state while the browser redirects. */
const LoginForm = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGithubLogin = async () => {
    setIsLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "github",
        callbackURL: "/dashboard",
      });
      if (error) {
        toast.error(error.message || SIGN_IN_ERROR);
        setIsLoading(false);
      }
    } catch {
      toast.error(SIGN_IN_ERROR);
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      size="lg"
      onClick={handleGithubLogin}
      disabled={isLoading}
      aria-busy={isLoading}
      className="group h-11 w-full justify-between bg-foreground px-4 text-[15px] text-background hover:bg-foreground/90"
    >
      <span className="inline-flex items-center gap-2.5">
        {isLoading ? (
          <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden="true" />
        ) : (
          <GitHubIcon />
        )}
        {isLoading ? "Redirecting to GitHub…" : "Continue with GitHub"}
      </span>
      <ArrowRight
        aria-hidden="true"
        className="transition-transform duration-150 group-hover:translate-x-0.5"
      />
    </Button>
  );
};

export default LoginForm;
