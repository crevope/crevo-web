/**
 * Where the staff panel lives, derived from the site's own host.
 *
 * The panel is always `panel.<this site's host>` — crevo.pe -> panel.crevo.pe,
 * sandbox.crevo.pe -> panel.sandbox.crevo.pe (see crevo-infra/caddy/Caddyfile).
 * Deriving it beats a NEXT_PUBLIC_* variable here: there is nothing to keep in
 * sync across three deploy targets, and an unset variable would silently drop
 * the link exactly where a stranded staff member needs it.
 *
 * Returns null anywhere else (localhost, Vercel previews): those have no panel,
 * and a dead `panel.localhost` link is worse than no link at all.
 */
const HOSTS_WITH_PANEL = ['crevo.pe', 'sandbox.crevo.pe'] as const

export function getAdminPanelUrl(): string | null {
  if (typeof window === 'undefined') return null
  const host = window.location.hostname.replace(/^www\./, '')
  return (HOSTS_WITH_PANEL as readonly string[]).includes(host) ? `https://panel.${host}` : null
}
