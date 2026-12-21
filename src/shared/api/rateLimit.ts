import type { AxiosError } from 'axios'

/**
 * El 429 contado en cristiano, para los dos clientes HTTP.
 *
 * Vivia dentro de `client.ts`, asi que el cliente publico nacio sin el y
 * enseñaba "Request failed with status code 429" en la portada. Un visitante
 * no sabe que es un 429; lo que necesita saber es cuanto esperar.
 */
export function parseRateLimitReset(headers: Record<string, unknown>): number | null {
  // draft-7 combined header: "limit=5, remaining=0, reset=900"
  const combined = headers['ratelimit']
  if (typeof combined === 'string') {
    const match = combined.match(/reset=(\d+)/i)
    if (match) {
      const v = Number.parseInt(match[1], 10)
      if (Number.isFinite(v)) return v
    }
  }

  // draft-6 split header
  const split = headers['ratelimit-reset']
  if (typeof split === 'string' || typeof split === 'number') {
    const v = Number.parseInt(String(split), 10)
    if (Number.isFinite(v)) return v
  }

  // Last resort: standard Retry-After (seconds OR HTTP-date)
  const retryAfter = headers['retry-after']
  if (typeof retryAfter === 'string' || typeof retryAfter === 'number') {
    const v = Number.parseInt(String(retryAfter), 10)
    if (Number.isFinite(v)) return v
  }

  return null
}

/** Formats a retry-after value in seconds into a friendly Spanish string. */
export function formatRetryAfter(seconds: number): string {
  if (seconds < 60) return `${seconds} segundos`
  const minutes = Math.ceil(seconds / 60)
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
  const hours = Math.ceil(minutes / 60)
  return `${hours} ${hours === 1 ? 'hora' : 'horas'}`
}

/** El mensaje del backend mas el tiempo que queda, cuando las cabeceras lo dicen. */
export function rateLimitMessage(error: AxiosError): string {
  const base =
    (error.response?.data as { message?: string } | undefined)?.message ||
    'Demasiadas solicitudes. Intenta de nuevo en unos minutos.'
  const seconds = parseRateLimitReset(error.response?.headers ?? {})
  return seconds !== null && seconds > 0
    ? `${base} (puedes reintentar en ${formatRetryAfter(seconds)})`
    : base
}
