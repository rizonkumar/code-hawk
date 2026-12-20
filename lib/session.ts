import { headers } from "next/headers";
import type { ActionResult } from "@/module/ai/types";
import { auth } from "./auth";

class UnauthorizedError extends Error {
  constructor() {
    super("You must be signed in to do that");
    this.name = "UnauthorizedError";
  }
}

/** An expected, user-caused failure (validation, limits). Not logged as an error. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

/** Returns the signed-in user's id or throws. */
export async function requireUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new UnauthorizedError();
  return session.user.id;
}

export function errorMessage(error: unknown, fallback = "Something went wrong") {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Shared guard for server actions: resolves the signed-in user, runs the
 * action and converts thrown errors into an ActionResult failure.
 */
export async function authedAction<T>(
  action: (userId: string) => Promise<T>,
  successMessage?: string
): Promise<ActionResult<T>> {
  try {
    const userId = await requireUserId();
    const data = await action(userId);
    return successMessage
      ? { success: true, data, message: successMessage }
      : { success: true, data };
  } catch (error) {
    if (!(error instanceof UnauthorizedError) && !(error instanceof UserFacingError)) {
      console.error("[action]", error);
    }
    return { success: false, error: errorMessage(error) };
  }
}
