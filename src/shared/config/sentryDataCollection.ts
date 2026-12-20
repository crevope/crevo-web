/**
 * What Sentry is allowed to collect, in one place for all three runtimes.
 *
 * Sentry 11 removed `sendDefaultPii` in favour of `dataCollection` — and its
 * new defaults collect MORE than `sendDefaultPii: false` used to. Dropping
 * the old option without replacing it would have silently widened what
 * leaves this app, which for a lender handling DNI, phone numbers and loan
 * amounts is not an acceptable default.
 *
 * This object is Sentry's own documented equivalent of the previous
 * `sendDefaultPii: false`. The categories that don't apply here (GraphQL,
 * genAI, MCP, queues) are kept anyway: they cost nothing and they mean a
 * future integration can't start shipping payloads just because nobody
 * remembered to come back and close them.
 *
 * The deny lists cover the headers, cookies and query params that commonly
 * carry a caller's IP or identity.
 */
const IDENTITY_TERMS = ['forwarded', '-ip', 'remote-', 'via', '-user']

export const sentryDataCollection = {
  userInfo: false,
  httpBodies: [],
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  filePaths: false,
  httpHeaders: { deny: IDENTITY_TERMS },
  cookies: { deny: IDENTITY_TERMS },
  urlQueryParams: { deny: IDENTITY_TERMS },
}
