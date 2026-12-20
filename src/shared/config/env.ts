import { z } from 'zod'

/**
 * Validated environment configuration for the Crevo web app.
 *
 * Next.js inlines `NEXT_PUBLIC_*` variables at build time, so we read them
 * via `process.env.NEXT_PUBLIC_X` (NOT bracket notation — Next's swc
 * substitution only matches dot-access syntax).
 *
 * Validation runs at module load on both server and client:
 *   - During `next build` → fails the build with a clear error.
 *   - At runtime in the browser → throws once on first import, surfacing
 *     the misconfiguration immediately instead of producing silent runtime
 *     errors deep inside Firebase / Supabase / API calls.
 */

// ─── Reusable primitives ─────────────────────────────────────────────────────

const httpUrl = z
  .string()
  .trim()
  .min(1, 'must not be empty')
  .url('must be a valid URL')
  .refine((v) => /^https?:\/\//.test(v), {
    message: 'must start with http:// or https://',
  })

/**
 * API URL accepts either:
 *   - A full URL (`http://...`) — the SPA hits that origin directly.
 *   - A relative path starting with `/` (e.g. `/api`) — the SPA hits its own
 *     origin and relies on a reverse proxy / Next.js rewrite to forward to
 *     the backend. This is the recommended setup in development because it
 *     keeps auth cookies same-origin regardless of the LAN IP used.
 */
const apiUrlSchema = z
  .string()
  .trim()
  .min(1, 'must not be empty')
  .refine((v) => /^https?:\/\//.test(v) || v.startsWith('/'), {
    message: 'must be a full URL (http(s)://...) or a relative path starting with "/"',
  })

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => v ?? '')

// ─── Schema ──────────────────────────────────────────────────────────────────

const envSchema = z.object({
  // Required — without these the app cannot work at all.
  NEXT_PUBLIC_API_URL: apiUrlSchema,

  // Supabase client (required — auth and storage rely on it).
  NEXT_PUBLIC_SUPABASE_URL: httpUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().trim().min(1, 'must not be empty'),

  // Optional — payments and push notifications degrade gracefully when missing.
  NEXT_PUBLIC_CULQI_PUBLIC_KEY: optionalString,

  NEXT_PUBLIC_FIREBASE_API_KEY: optionalString,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: optionalString,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: optionalString,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: optionalString,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: optionalString,
  NEXT_PUBLIC_FIREBASE_APP_ID: optionalString,
  NEXT_PUBLIC_FIREBASE_VAPID_KEY: optionalString,

  // Sentry. Optional in the schema because dev and CI legitimately run
  // without it; production is enforced separately by `assertSentryUsable`,
  // which also rejects the .env.example placeholder.
  NEXT_PUBLIC_SENTRY_DSN: optionalString,
})

type EnvSchema = z.infer<typeof envSchema>

// ─── Parse ───────────────────────────────────────────────────────────────────

function parseEnv(): EnvSchema {
  // IMPORTANT: dot-access only. Next.js inlines these at build time;
  // `process.env[...]` with a computed key is NOT replaced.
  const raw = {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_CULQI_PUBLIC_KEY: process.env.NEXT_PUBLIC_CULQI_PUBLIC_KEY,
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    NEXT_PUBLIC_FIREBASE_VAPID_KEY: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  }

  const result = envSchema.safeParse(raw)

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  ✗ ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n')
    const message =
      '\n[env] Invalid environment configuration:\n' +
      issues +
      '\n\nSet the missing variables in .env.local (dev) or in your hosting provider (prod). See .env.example.\n'

    // Surface the issue in the browser console too, then throw.
    if (typeof window !== 'undefined') {
      console.error(message)
    } else {
      console.error(message)
    }
    throw new Error('Invalid environment configuration. See logs above.')
  }

  return result.data
}

/**
 * A production build without a usable Sentry DSN must fail loudly.
 *
 * This exists because of a real incident: `crevo.pe` and `sandbox.crevo.pe`
 * were both shipping with `dsn: undefined`, so the SDK loaded, reported
 * `environment: "production"`, and built no transport at all — it could not
 * send a single event. Nothing failed, no test went red, and the only
 * symptom was an empty Sentry dashboard, which looks exactly like "no errors
 * happened". The DSN had never been set in Vercel, and the value in
 * `.env.local` was the `xxxx` placeholder copied from `.env.example`.
 *
 * So the placeholder is rejected too: having it present was precisely what
 * made the gap invisible locally.
 *
 * Only runs server-side. In the browser the DSN is already inlined (or not)
 * and throwing there would take the site down for a monitoring problem,
 * which is the wrong trade: the build is where this must be caught.
 *
 * `ALLOW_BUILD_WITHOUT_SENTRY=1` is the escape hatch for CI, mirroring
 * `ALLOW_BUILD_WITHOUT_TARIFF`. Deploy environments must NOT set it.
 */
function assertSentryUsable(dsn: string | undefined): void {
  if (typeof window !== 'undefined') return
  if (process.env.NODE_ENV !== 'production') return
  if (process.env.ALLOW_BUILD_WITHOUT_SENTRY === '1') return

  const esPlaceholder = dsn !== undefined && /xxxx/.test(dsn)
  if (dsn && !esPlaceholder) return

  const motivo = esPlaceholder
    ? 'NEXT_PUBLIC_SENTRY_DSN is still the .env.example placeholder (contains "xxxx")'
    : 'NEXT_PUBLIC_SENTRY_DSN is not set'

  throw new Error(
    `\n[env] ${motivo}.\n\n` +
      'A production build without it ships an app that cannot report a single\n' +
      'error: the SDK loads but builds no transport, and the Sentry dashboard\n' +
      'stays empty in a way that is indistinguishable from having no errors.\n\n' +
      'Set the real DSN in the hosting provider (Vercel project settings for\n' +
      'crevo.pe, repository secret for the sandbox deploy workflow).\n' +
      'For a CI build that only checks compilation, set ALLOW_BUILD_WITHOUT_SENTRY=1.\n',
  )
}

const parsed = parseEnv()

assertSentryUsable(parsed.NEXT_PUBLIC_SENTRY_DSN)

// ─── Public env shape ────────────────────────────────────────────────────────

export const env = {
  apiUrl: parsed.NEXT_PUBLIC_API_URL,

  supabase: {
    url: parsed.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },

  culqi: {
    publicKey: parsed.NEXT_PUBLIC_CULQI_PUBLIC_KEY,
  },

  firebase: {
    apiKey: parsed.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: parsed.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: parsed.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: parsed.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: parsed.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: parsed.NEXT_PUBLIC_FIREBASE_APP_ID,
    vapidKey: parsed.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  },

  sentry: {
    dsn: parsed.NEXT_PUBLIC_SENTRY_DSN,
  },
} as const

/** True when at least the minimum Firebase config is present to initialize the app. */
export const hasFirebaseConfig =
  !!env.firebase.apiKey && !!env.firebase.projectId && !!env.firebase.appId
