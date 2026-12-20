import type { ActionResult } from "@/module/ai/types";

/** Turn a server action's ActionResult into data or a thrown Error (for TanStack Query). */
export function unwrap<T>(result: ActionResult<T>): T {
  if (!result.success) throw new Error(result.error);
  return result.data;
}
