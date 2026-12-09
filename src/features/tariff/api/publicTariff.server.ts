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
 * ── Por qué la caché es nuestra y no la de `fetch` ──────────────────────
 *
 * La portada se prerenderizaba en el build y el build no puede llegar al
 * backend: `BACKEND_UPSTREAM_URL` apunta al host interno de Docker
 * (`http://backend-sbx:3000`), que solo resuelve dentro de la red del VPS,
 * y el build corre en un runner de GitHub. El resultado era HTML sin
 * sección de productos ni banda de costos, hasta que ISR regeneraba la
 * página diez minutos después. Diez minutos de portada sin los costos
 * después de cada despliegue, y sin que nadie se entere.
 *
 * Así que la portada se resuelve al servir (`dynamic = 'force-dynamic'`) y
 * el ahorro lo pone este memo: una llamada al backend cada diez minutos
 * por instancia, no una por visita. Bajo `force-dynamic` Next fuerza
 * `no-store` en todos los `fetch`, de modo que su caché no entra en juego
 * y no hay dos mecanismos discutiendo.
 */

const TTL_OK = 10 * 60 * 1000
/** Un fallo no se guarda diez minutos: el backend puede volver en segundos. */
const TTL_FALLO = 30 * 1000
const TIMEOUT_MS = 4000

let memo: { hasta: number; datos: PublicTariff | null } | null = null

/**
 * De dónde leer. En el despliegue con proxy manda `BACKEND_UPSTREAM_URL`
 * (host interno, sin `/api`). En el despliegue por dominios separados esa
 * variable no existe y la buena es `NEXT_PUBLIC_API_URL`, que ya trae el
 * `/api` dentro (`https://api.crevo.pe/api`). Si es relativa (`/api`) no
 * sirve aquí: en el servidor no hay origen al que colgarla.
 */
function endpoint(): string | null {
  const upstream = process.env.BACKEND_UPSTREAM_URL?.replace(/\/+$/, '')
  if (upstream) return `${upstream}/api/tariff`

  const publica = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '')
  if (publica?.startsWith('http')) return `${publica}/tariff`

  return null
}

async function leer(): Promise<PublicTariff | null> {
  const url = endpoint()
  if (!url) return null

  try {
    const res = await fetch(url, {
      cache: 'no-store',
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
  if (memo && Date.now() < memo.hasta) return memo.datos

  const datos = await leer()
  memo = { hasta: Date.now() + (datos ? TTL_OK : TTL_FALLO), datos }
  return datos
}
