/** Shared Sentry options. Sentry stays disabled unless a DSN is configured. */
const PRODUCTION_TRACE_RATE = 0.1;

export const sentryDsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

export const sentryOptions = {
  dsn: sentryDsn,
  enabled: Boolean(sentryDsn),
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === "production" ? PRODUCTION_TRACE_RATE : 1,
};
