// Crash reporting configuration for web (FR-093, FR-094)
// Privacy-respecting defaults: no PII, no analytics without consent.

// Sentry is initialized lazily — only when imported.
// Configure via NEXT_PUBLIC_SENTRY_DSN environment variable.

export function initSentry() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;

  // Dynamic import to avoid bundling Sentry when DSN is not set
  import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({
      dsn,
      // Privacy: no session replay, no profiling, no user tracking
      integrations: [],
      tracesSampleRate: 0,
      // Only capture errors, not breadcrumbs with PII
      beforeBreadcrumb: () => null,
      // Strip any PII from error reports
      beforeSend(event) {
        if (event.user) {
          delete event.user.email;
          delete event.user.ip_address;
          delete event.user.username;
        }
        return event;
      },
    });
  });
}
