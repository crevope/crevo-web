'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import {
  simulate,
  type SimulationResult,
  type PaymentFrequency,
} from '@/features/simulator/api/simulatorRepository'
import {
  PLAZOS,
  MONTO_INICIAL,
  PLAZO_INICIAL,
  FRECUENCIA_INICIAL,
} from '@/features/simulator/model/heroDefaults'

/**
 * Simulador compacto del héroe.
 *
 * Es un panel normal, no una ventana falsa: la barra con tres puntos y la
 * miga «Crevo / Simulador» que tenía antes es un tic de plantilla — finge
 * una aplicación que no existe y nadie se lo cree.
 *
 * No duplica el cálculo: pide al mismo endpoint que el simulador completo,
 * por el repositorio compartido. Lo que recorta es la interfaz, porque el
 * simulador entero mide casi mil píxeles y aplasta al texto que tiene al
 * lado; el desglose completo vive en /simulador y en el ejemplo
 * representativo de más abajo.
 *
 * TEA y TCEA salen con el mismo tamaño y peso: la Res. SBS 3274-2017 pide
 * igual prominencia, y cualquier atajo aquí es justo el que mira el
 * regulador.
 */

const MIN = 100
const MAX = 500
const STEP = 25

/** Express y Flex admiten las dos; el backend valida igual. */
const FRECUENCIAS: { id: PaymentFrequency; etiqueta: string }[] = [
  { id: 'QUINCENAL', etiqueta: 'Quincenal' },
  { id: 'MENSUAL', etiqueta: 'Mensual' },
]

const soles = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const fecha = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

interface Props {
  /**
   * La simulación de `PARAMS_INICIALES`, ya calculada en el servidor.
   *
   * Sin esto el panel abría con «Calculando…» durante los 700 ms del
   * retardo más la ida y vuelta a la API — en la primera pantalla y en
   * cada visita— y las cifras no entraban en el HTML.
   */
  inicial: SimulationResult | null
}

export function HeroSimulator({ inicial }: Readonly<Props>) {
  const [monto, setMonto] = useState(MONTO_INICIAL)
  const [plazo, setPlazo] = useState(PLAZOS[PLAZO_INICIAL])
  const [frecuencia, setFrecuencia] = useState<PaymentFrequency>(FRECUENCIA_INICIAL)
  const [sim, setSim] = useState<SimulationResult | null>(inicial)
  const [fallo, setFallo] = useState(false)

  const calcular = useCallback(
    async (m: number, p: (typeof PLAZOS)[number], f: PaymentFrequency) => {
      try {
        // Anonimo a proposito: esto lo ve cualquiera que entre a la portada.
        // Con el cliente de sesion, una cookie caducada acabaria redirigiendo
        // al visitante a /login desde la pagina de inicio.
        const r = await simulate(
          {
            amount: m,
            productType: p.producto,
            paymentFrequency: f,
            numInstallments: p.cuotas,
          },
          { anonymous: true },
        )
        setSim(r)
        setFallo(false)
      } catch {
        setFallo(true)
      }
    },
    [],
  )

  /**
   * El primer cálculo ya viene hecho del servidor, así que este efecto se
   * salta su primera pasada. Antes no: el retardo se aplicaba también a la
   * primera vez y el panel pasaba casi un segundo diciendo «Calculando…»
   * sin que nadie hubiera tocado nada.
   */
  const saltarPrimeraPasada = useRef(inicial !== null)

  // 700 ms de espera: el endpoint tiene límite de peticiones y arrastrar el
  // control disparía una por cada paso del monto.
  useEffect(() => {
    if (saltarPrimeraPasada.current) {
      saltarPrimeraPasada.current = false
      return
    }
    const t = setTimeout(() => void calcular(monto, plazo, frecuencia), 700)
    return () => clearTimeout(t)
  }, [monto, plazo, frecuencia, calcular])

  const relleno = ((monto - MIN) / (MAX - MIN)) * 100
  const primerPago = sim?.schedule?.[0]?.dueDate
  const otrosCostos = sim ? sim.techFee + sim.maintenanceFeeTotal + sim.igvAmount : 0

  const botonPlazo = (activo: boolean) =>
    `py-2.5 text-sm font-semibold border transition-colors ${
      activo
        ? 'border-brand-accent bg-brand-accent/10 text-brand-primary dark:text-white'
        : 'border-brand-border text-gray-500 dark:text-gray-400 hover:border-brand-accent'
    }`

  return (
    <div className="@container border border-brand-border bg-brand-card shadow-sm">
      {/* Dos columnas cuando el panel tiene sitio, medido sobre el propio
          panel y no sobre la ventana: así no depende de en qué columna del
          héroe lo pongamos. Lo que eliges a la izquierda, lo que te cobran
          a la derecha. */}
      <div className="grid grid-cols-1 @xl:grid-cols-2">
        {/* ── Lo que eliges ─────────────────────────────────────────── */}
        <div className="p-6 sm:p-7 @xl:border-r border-brand-border">
          {/* La cifra va bajo su etiqueta, no al lado: en una columna
              estrecha las dos se tocaban. */}
          <label
            htmlFor="heroe-monto"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
          >
            Cuánto necesitas
          </label>
          <output
            htmlFor="heroe-monto"
            className="block text-3xl font-semibold text-brand-primary dark:text-white tabular-nums mb-3"
          >
            S/ {soles(monto)}
          </output>

          {/* Mismas clases que el simulador completo, para que el control se
              vea y se comporte igual en los dos sitios. */}
          <input
            id="heroe-monto"
            type="range"
            min={MIN}
            max={MAX}
            step={STEP}
            value={monto}
            onChange={(e) => setMonto(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, var(--crv-fill-color) ${relleno}%, var(--crv-track-color) ${relleno}%)`,
            }}
            className="w-full h-2 rounded-full appearance-none cursor-pointer
              [--crv-fill-color:var(--brand-primary)] [--crv-track-color:var(--brand-border)]
              dark:[--crv-fill-color:var(--brand-secondary)] dark:[--crv-track-color:rgba(255,255,255,0.12)]
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-5
              [&::-webkit-slider-thumb]:h-5
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-brand-primary
              dark:[&::-webkit-slider-thumb]:bg-brand-secondary
              [&::-webkit-slider-thumb]:border-2
              [&::-webkit-slider-thumb]:border-white
              [&::-webkit-slider-thumb]:shadow-md
              [&::-moz-range-thumb]:w-5
              [&::-moz-range-thumb]:h-5
              [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-brand-primary
              dark:[&::-moz-range-thumb]:bg-brand-secondary
              [&::-moz-range-thumb]:border-2
              [&::-moz-range-thumb]:border-white
              [&::-moz-range-thumb]:border-solid"
          />
          <div className="flex justify-between text-xs text-brand-text-muted mb-6">
            <span>S/ {MIN}</span>
            <span>S/ {MAX}</span>
          </div>

          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">En cuántas</p>
          <div className="grid grid-cols-3 gap-2 mb-5" role="group" aria-label="Número de cuotas">
            {PLAZOS.map((p) => (
              <button
                key={p.cuotas}
                type="button"
                aria-pressed={p.cuotas === plazo.cuotas}
                onClick={() => setPlazo(p)}
                className={botonPlazo(p.cuotas === plazo.cuotas)}
              >
                {p.cuotas} {p.cuotas === 1 ? 'cuota' : 'cuotas'}
              </button>
            ))}
          </div>

          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cada cuánto</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Frecuencia de pago">
            {FRECUENCIAS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.id === frecuencia}
                onClick={() => setFrecuencia(f.id)}
                className={botonPlazo(f.id === frecuencia)}
              >
                {f.etiqueta}
              </button>
            ))}
          </div>
        </div>

        {/* ── Lo que te cobran ──────────────────────────────────────── */}
        <div
          className="p-6 sm:p-7 border-t @xl:border-t-0 border-brand-border bg-brand-surface"
          aria-live="polite"
        >
          {sim ? (
            <>
              <dl className="text-sm">
                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">Monto solicitado</dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    S/ {soles(sim.amount)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">Comisión de desembolso</dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    −S/ {soles(sim.disbursementFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2.5 border-y border-brand-border mb-2">
                  <dt className="font-semibold text-brand-primary dark:text-white pr-3">Recibes</dt>
                  <dd className="tabular-nums whitespace-nowrap font-semibold text-brand-primary dark:text-white">
                    S/ {soles(sim.netDisbursed)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">Interés</dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    S/ {soles(sim.totalInterest)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">
                    Mantenimiento, tecnología e IGV
                  </dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    S/ {soles(otrosCostos)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2.5 border-t border-brand-border">
                  <dt className="font-semibold text-brand-primary dark:text-white pr-3">
                    Devuelves
                  </dt>
                  <dd className="tabular-nums whitespace-nowrap font-semibold text-brand-primary dark:text-white">
                    S/ {soles(sim.totalAmount)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 pt-4 border-t border-brand-border text-sm">
                <div className="flex items-baseline justify-between py-1">
                  <span className="text-gray-500 dark:text-gray-400">
                    {plazo.cuotas === 1 ? 'Pago único' : `Cuota (${plazo.cuotas})`}
                  </span>
                  <span className="tabular-nums font-semibold text-brand-primary dark:text-white">
                    S/ {soles(sim.installmentAmount)}
                  </span>
                </div>
                {primerPago && (
                  <div className="flex items-baseline justify-between py-1">
                    <span className="text-gray-500 dark:text-gray-400">Primer pago</span>
                    <span className="tabular-nums text-brand-primary dark:text-white">
                      {fecha(primerPago)}
                    </span>
                  </div>
                )}
                {/* TEA y TCEA con el mismo tamaño y peso: Res. SBS 3274-2017. */}
                <div className="flex items-baseline justify-between py-1">
                  <span className="text-gray-500 dark:text-gray-400">TEA</span>
                  <span className="tabular-nums font-semibold text-brand-primary dark:text-white">
                    {sim.teaPercent}%
                  </span>
                </div>
                <div className="flex items-baseline justify-between py-1">
                  <span className="text-gray-500 dark:text-gray-400">TCEA</span>
                  <span className="tabular-nums font-semibold text-brand-primary dark:text-white">
                    {sim.tceaPercent.toFixed(2)}%
                  </span>
                </div>
              </div>

              <Link
                href="/register"
                className="mt-5 w-full py-3 bg-brand-secondary text-brand-on-secondary font-semibold text-base flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                Solicitar este préstamo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <p className="mt-4 text-xs text-brand-text-muted leading-relaxed">
                Simulación referencial. La TEA definitiva depende de tu evaluación crediticia y se
                confirma en la Hoja Resumen antes de firmar.
              </p>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
              {fallo
                ? 'No pudimos calcular ahora mismo. Mueve el monto para reintentar.'
                : 'Calculando…'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
