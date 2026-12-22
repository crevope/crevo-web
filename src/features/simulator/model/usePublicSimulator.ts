import { useEffect, useState } from 'react'
import { simulate, type SimulateParams, type SimulationResult } from '../api/simulatorRepository'
import { INITIAL_PARAMS } from './publicSimulator'

interface Snapshot {
  params: SimulateParams
  attempt: number
  result: SimulationResult | null
  error: string | null
}

export function usePublicSimulator(initialResult: SimulationResult | null) {
  const [params, setParams] = useState(INITIAL_PARAMS)
  const [attempt, setAttempt] = useState(0)
  const [snapshot, setSnapshot] = useState<Snapshot | null>(
    initialResult
      ? { params: INITIAL_PARAMS, attempt: 0, result: initialResult, error: null }
      : null,
  )
  const current = snapshot?.params === params && snapshot.attempt === attempt

  useEffect(() => {
    if (snapshot?.params === params && snapshot.attempt === attempt) return
    let ignore = false
    // La espera limita peticiones; la limpieza descarta respuestas de entradas anteriores.
    const timer = setTimeout(async () => {
      try {
        const result = await simulate(params, { anonymous: true })
        if (!ignore) setSnapshot({ params, attempt, result, error: null })
      } catch (error: unknown) {
        if (!ignore) {
          setSnapshot({
            params,
            attempt,
            result: null,
            error: error instanceof Error ? error.message : 'Error al calcular',
          })
        }
      }
    }, 250)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [params, attempt, snapshot])

  return {
    params,
    setParams,
    // Se conserva el ultimo calculo mientras llega el nuevo: vaciarlo hacia
    // que la tabla entera desapareciera y volviera a aparecer en cada tiron
    // del deslizador. `loading` basta para atenuarla.
    result: snapshot?.result ?? null,
    error: current ? snapshot.error : null,
    loading: !current,
    retry: () => setAttempt((value) => value + 1),
  }
}
