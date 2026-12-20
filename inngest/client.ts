import { Inngest } from "inngest";
import { sentryMiddleware } from "@inngest/middleware-sentry";
import { sentryOptions } from "@/lib/sentry";

export const inngest = new Inngest({
  id: "caret",
  middleware: sentryOptions.enabled ? [sentryMiddleware()] : [],
});
