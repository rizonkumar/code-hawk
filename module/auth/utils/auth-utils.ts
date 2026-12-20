import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

const LOGIN_PATH = "/login";
const HOME_PATH = "/dashboard";

const getSession = async () => auth.api.getSession({ headers: await headers() });

/** Returns the session or redirects to the login page. */
export const requireAuth = async () => {
  const session = await getSession();
  if (!session) redirect(LOGIN_PATH);
  return session;
};

/** Redirects signed-in users to the dashboard. */
export const requireNoAuth = async () => {
  const session = await getSession();
  if (session) redirect(HOME_PATH);
  return session;
};
