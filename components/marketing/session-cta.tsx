import { Suspense } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { AuthCta } from "@/components/marketing/auth-cta";

type CtaProps = { compact?: boolean; className?: string };

/** Public pages must render even when the DB or auth env is missing. */
async function isSignedIn() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    return Boolean(session);
  } catch {
    return false;
  }
}

async function ResolvedCta(props: CtaProps) {
  return <AuthCta signedIn={await isSignedIn()} {...props} />;
}

/**
 * Session-aware CTA. The page around it stays static (Cache Components);
 * only this hole streams in, showing "Sign in" until the session is known.
 */
export function SessionCta(props: CtaProps) {
  return (
    <Suspense fallback={<AuthCta signedIn={false} {...props} />}>
      <ResolvedCta {...props} />
    </Suspense>
  );
}
