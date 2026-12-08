import type { PublicTariff } from './tariffRepository'

/**
 * Tarifario leído EN EL SERVIDOR, para las secciones de la portada.
 *
 * El `apiClient` de `tariffRepository` corre en el navegador y lleva la
 * sesión; esto es otra cosa: una lectura sin credenciales que ocurre al
 * renderizar, para que el HTML salga con las cifras dentro y sean
 * indexables.
 *
 * Devuelve null cuando no hay datos, y no hay copia de respaldo a
 * propósito. Una constante con los montos escritos a mano es exactamente
 * lo que tenía el backend en el tarifario —una tabla de tramos que dejó de
 * coincidir con lo que se cobraba—. Si no hay datos, la sección no se
 * pinta: es mejor que enseñar cifras que nadie garantiza.
 *
 * Diez minutos de caché: los parámetros financieros cambian por semestre
 * (el tope del BCRP) o por decisión del negocio, nunca por minuto.
 */
export async function fetchPublicTariff(): Promise<PublicTariff | null> {
  const base = process.env.BACKEND_UPSTREAM_URL?.replace(/\/+$/, '')
  if (!base) return null

  try {
    const res = await fetch(`${base}/api/tariff`, { next: { revalidate: 600 } })
    if (!res.ok) return null
    const body = await res.json()
    const tariff = body?.data
    return tariff && Array.isArray(tariff.products) ? (tariff as PublicTariff) : null
  } catch {
    return null
  }
}
