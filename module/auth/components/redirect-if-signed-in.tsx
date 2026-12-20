import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Sends signed-in visitors to the dashboard. Renders nothing. Fails open if auth is unavailable. */
export async function RedirectIfSignedIn() {
  let signedIn = false;
  try {
    signedIn = Boolean(await auth.api.getSession({ headers: await headers() }));
  } catch {
    signedIn = false;
  }
  if (signedIn) redirect("/dashboard");
  return null;
}
