import { backendApiBases, seToleraBuildSinBackend } from '@/shared/api/backendEndpoint'
import type { PublicTariff } from './tariffRepository'

/**
 * Tarifario leído EN EL SERVIDOR, para las secciones de la portada.
 *
 * El `apiClient` de `tariffRepository` corre en el navegador y lleva la
 * sesión; esto es otra cosa: una lectura sin credenciales al renderizar,
 * para que el HTML salga con las cifras dentro y sean indexables.
 *
 * No hay copia de respaldo a propósito. Una constante con los montos
 * escritos a mano es exactamente lo que tenía el backend en el tarifario
 * —una tabla de tramos que dejó de coincidir con lo que se cobraba—.
 *
 * ── Qué pasa si el backend no responde ──────────────────────────────────
 *
 * Depende de cuándo:
 *
 *  - **Al construir**, revienta. Un build que no alcanza el tarifario
 *    publicaba antes una portada sin costos, en silencio, y así estuvo
 *    hasta que alguien miró el HTML. Mejor que falle el despliegue.
 *  - **Al regenerar** (ISR), devuelve lo último bueno que leyó. La página
 *    anterior se sigue sirviendo y el siguiente intento reintenta; una
 *    caída de un minuto no tiene por qué tocar la portada.
 *
 * `next: { revalidate: 600 }` y NO `cache: 'no-store'`: un `no-store`
 * explícito en cualquier fetch de la ruta la vuelve dinámica entera, que
 * es como la portada acabó sin caché de CDN (`X-Vercel-Cache: MISS` en
 * cada visita, TTFB ~500 ms). Con esto la ruta se prerenderiza y se
 * regenera cada diez minutos.
 */

const REVALIDADO_S = 600
const TIMEOUT_MS = 4000

/** Lo último que se ley\u00f3 bien, para sobrevivir a un backend intermitente. */
let ultimoBueno: PublicTariff | null = null

async function leer(url: string): Promise<PublicTariff | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate: REVALIDADO_S },
      // Sin esto, un backend colgado cuelga el render de la portada.
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return null
    const body = await res.json()
    const tariff = body?.data
    return tariff && Array.isArray(tariff.products) ? (tariff as PublicTariff) : null
  } catch {
    return null
  }
}

export async function fetchPublicTariff(): Promise<PublicTariff | null> {
  const bases = backendApiBases()

  for (const base of bases) {
    const tariff = await leer(`${base}/tariff`)
    if (tariff) {
      ultimoBueno = tariff
      return tariff
    }
  }

  if (ultimoBueno) return ultimoBueno
  if (seToleraBuildSinBackend()) return null

  throw new Error(
    bases.length
      ? `No se pudo leer el tarifario de ninguna base (${bases.join(', ')}). ` +
          'La portada no se publica sin los costos: revisa BACKEND_PUBLIC_URL.'
      : 'No hay ninguna URL de backend configurada para el servidor. ' +
          'Define BACKEND_UPSTREAM_URL o BACKEND_PUBLIC_URL, o ALLOW_BUILD_WITHOUT_TARIFF=1 si es un build de CI.',
  )
}
