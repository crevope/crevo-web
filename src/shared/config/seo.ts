/**
 * Single source of truth for SEO-relevant constants.
 *
 * Imported by:
 *   - src/app/layout.tsx          (default metadata, OG, Twitter)
 *   - src/app/sitemap.ts          (canonical URL base)
 *   - src/app/robots.ts           (sitemap reference)
 *   - src/app/manifest.ts         (PWA name, theme color)
 *   - src/app/opengraph-image.tsx (siteName, tagline)
 *   - src/app/icon.tsx            (brand colors)
 *
 * Update HERE when the company changes. Never hardcode the URL or social
 * handles in individual files.
 */

/** Canonical production URL. NO trailing slash. */
export const SITE_URL = 'https://crevo.pe' as const

/** Brand identity. Stays consistent across every <title>, OG, manifest. */
export const SITE = {
  name: 'Crevo',
  /** Title-safe descriptor. Goes after the page title in `<title>`. */
  shortDescription: 'Préstamos online en Perú',
  /** Long-form description for OG, meta description fallback. */
  // El rango es el real del backend: Express y Flex prestan de S/ 100 a
  // S/ 500, y sólo Plus llega a S/ 2.000, con diez préstamos pagados detrás.
  // Tampoco decimos «regulado»: Crevo no está inscrita en la SBS como
  // empresa de crédito, aunque aplique sus formatos de transparencia.
  description:
    'Préstamos personales online en Perú. Tu primer préstamo va de S/ 100 a S/ 500, ' +
    'con la cuota y la TCEA a la vista antes de firmar. Desembolso a tu cuenta bancaria.',
  /** Tagline shown in OG cards. Punchy, < 60 chars. */
  tagline: 'Préstamos rápidos, seguros y 100% digitales',
  locale: 'es_PE',
  /** ISO 639-1 / IETF — used in <html lang="..."> and OG locale. */
  lang: 'es-PE',
  country: 'PE',
} as const

/** Default Open Graph image. Generated dynamically by
 *  `src/app/opengraph-image.tsx` and served at `/opengraph-image`.
 *
 *  We reference it as an ABSOLUTE URL because some social scrapers
 *  (LinkedIn especially) refuse to follow relative og:image paths or
 *  fall back to inferring images from page content when the meta tag
 *  is missing or malformed. The metadataBase auto-resolution Next.js
 *  performs only kicks in when the path looks like a file URL — for
 *  the dynamic-route convention we have to spell it out. */
export const OG_IMAGE_URL = `${SITE_URL}/opengraph-image` as const
export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630
export const OG_IMAGE_ALT = `${SITE.name} — ${SITE.tagline}`

/** Brand color tokens — kept in sync with globals.css. Used by Satori
 *  (ImageResponse) which can't read CSS variables, only literal values. */
/**
 * La paleta de docs/marca-colores.md, repetida aqui por necesidad: estos
 * valores pintan imagenes —favicon, iconos PWA, la tarjeta social— que se
 * generan en el servidor, donde no hay CSS ni variables que leer.
 *
 * Es el unico duplicado permitido de la paleta. Si cambia un color de marca,
 * cambia en globals.css y AQUI. Los pesos son los claros porque todo esto se
 * pinta sobre el petroleo.
 */
export const BRAND_COLORS = {
  primary: '#042F2E', // petroleo
  primaryHover: '#0B3B38',
  secondary: '#2DD4BF', // jade, en su peso para fondo oscuro
  secondaryHover: '#5EEAD4',
  accent: '#E3C88F', // arena
  surface: '#F8FAFC',
  text: '#042F2E',
  textMuted: '#64748B',
  white: '#FFFFFF',
} as const

/** Social handles for Schema.org `sameAs` and OG `article:author`.
 *  Add Instagram / LinkedIn / X here when accounts go live. */
export const SOCIAL = {
  facebook: 'https://www.facebook.com/crevoperu', // TODO: replace with vanity URL when set
  instagram: null as string | null,
  linkedin: null as string | null,
  x: null as string | null,
} as const

/** Keywords seed list. Used in default metadata.keywords + as content
 *  guidance. Don't go crazy — Google ignores meta keywords for ranking,
 *  but Bing still uses them lightly and they document intent for the team. */
export const SEO_KEYWORDS = [
  'préstamos online perú',
  'mini préstamos digitales',
  'crevo',
  'préstamos rápidos perú',
  'préstamos por internet',
  'crédito rápido lima',
  'fintech perú',
  'préstamos personales online',
  'préstamos sin papeleo',
  'préstamos inmediatos perú',
] as const

/** Pages exposed to search engines. KEEP IN SYNC WITH src/app/sitemap.ts.
 *  Anything not in this list is implicitly disallowed for crawlers. */
export const PUBLIC_ROUTES = [
  '/',
  '/tarifas',
  '/libro-de-reclamaciones',
  '/terminos-y-condiciones',
  '/politica-de-privacidad',
  '/politica-de-cookies',
  '/politica-de-cobranza',
  '/derechos-del-usuario',
] as const

/** Routes that must NEVER be indexed (auth flows, private app, internal
 *  tooling). robots.ts emits Disallow for these. */
export const PRIVATE_ROUTE_PREFIXES = [
  '/api/',
  '/dashboard',
  '/loans',
  '/profile',
  '/kyc',
  '/payments',
  '/notifications',
  '/request-loan',
  '/my-complaints',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
] as const

/** Search engine verification tokens.
 *
 *  Read from env vars (public — they're rendered as <meta> tags, no secret).
 *  Steps to obtain each one are in `docs/SEO.md`. Until they're set the
 *  corresponding `<meta name="google-site-verification">` /
 *  `<meta name="msvalidate.01">` tag is omitted, which is fine — the
 *  alternative DNS-record verification still works.
 */
export const VERIFICATION = {
  google:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION &&
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.length > 0
      ? process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      : undefined,
  bing:
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION &&
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION.length > 0
      ? process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      : undefined,
}

/** Facebook App ID — optional. Emits `<meta property="fb:app_id">` when set,
 *  which unlocks:
 *    - Facebook Insights (analytics on URL shares/comments/reactions)
 *    - Official `Like` button integration
 *    - Domain ownership claim in Facebook Business Manager
 *
 *  NOT required for link previews to work correctly. If unset, Facebook's
 *  debugger shows a warning but the preview card still renders fine.
 *
 *  To obtain: https://developers.facebook.com/apps/ → Create App →
 *  Business type → copy the App ID (15–16 digits). Then add it as the
 *  env var NEXT_PUBLIC_FB_APP_ID (public because it's rendered client-side
 *  in a meta tag — no secret involved).
 */
export const FB_APP_ID =
  process.env.NEXT_PUBLIC_FB_APP_ID && process.env.NEXT_PUBLIC_FB_APP_ID.length > 0
    ? process.env.NEXT_PUBLIC_FB_APP_ID
    : undefined
