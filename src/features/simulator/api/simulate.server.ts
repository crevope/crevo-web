import { backendApiBases, seToleraBuildSinBackend } from '@/shared/api/backendEndpoint'
import type { SimulateParams, SimulationResult } from './simulatorRepository'

/**
 * Simulación calculada EN EL SERVIDOR, al renderizar la portada.
 *
 * Existe por dos motivos, y el segundo pesa más que el primero.
 *
 * **Velocidad.** El simulador del héroe y el ejemplo representativo
 * calculaban en el cliente, dentro de un `useEffect`. El héroe además
 * arrastraba los 700 ms de espera que existen para no freír el endpoint
 * al arrastrar el control — y se aplicaban también a la primera vez. El
 * resultado era un «Calculando…» y unos esqueletos en la primera pantalla
 * durante casi un segundo, en cada visita.
 *
 * **Cumplimiento.** El ejemplo representativo lo exige la Res. SBS
 * 3274-2017: TEA y TCEA con igual prominencia. Si solo existe después de
 * que corra el JavaScript, esas cifras no están en el documento que ve un
 * rastreador ni quien tenga el JS caído. Ahora salen en el HTML.
 *
 * Y de paso el endpoint, que tiene límite de peticiones, pasa de una
 * llamada por visitante a una por regeneración: diez minutos.
 *
 * Misma política que el tarifario ante un backend caído: al construir
 * revienta, al regenerar devuelve lo último bueno. Ver
 * `publicTariff.server.ts`.
 */

const TIMEOUT_MS = 6000
const INTENTOS = 3

/** Última respuesta buena por juego de parámetros. */
const ultimoBueno = new Map<string, SimulationResult>()

async function pedir(url: string, params: SimulateParams): Promise<SimulationResult | null> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return null
    const body = await res.json()
    const sim = body?.data
    return typeof sim?.tceaPercent === 'number' ? (sim as SimulationResult) : null
  } catch {
    return null
  }
}

export async function fetchSimulation(params: SimulateParams): Promise<SimulationResult | null> {
  const clave = JSON.stringify(params)
  const bases = backendApiBases()

  // Reintenta: este endpoint tiene límite de peticiones y un build no
  // debería caerse por haber coincidido con la ventana equivocada.
  for (let intento = 0; intento < INTENTOS; intento++) {
    for (const base of bases) {
      const sim = await pedir(`${base}/loans/simulate`, params)
      if (sim) {
        ultimoBueno.set(clave, sim)
        return sim
      }
    }
    if (intento < INTENTOS - 1) {
      await new Promise((listo) => setTimeout(listo, 400 * (intento + 1)))
    }
  }

  const previo = ultimoBueno.get(clave)
  if (previo) return previo
  if (seToleraBuildSinBackend()) return null

  throw new Error(
    `No se pudo calcular la simulación ${clave} contra ninguna base (${bases.join(', ') || 'ninguna configurada'}). ` +
      'El ejemplo representativo es obligatorio (Res. SBS 3274-2017): la portada no se publica sin él.',
  )
}
