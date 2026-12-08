'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import {
  simulate,
  type SimulationResult,
  type LoanProductType,
  type PaymentFrequency,
} from '@/features/simulator/api/simulatorRepository'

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

/** 1 cuota es Express; 3 y 6, Flex. Son los productos reales del backend. */
const PLAZOS: { cuotas: number; producto: LoanProductType }[] = [
  { cuotas: 1, producto: 'EXPRESS' },
  { cuotas: 3, producto: 'FLEX' },
  { cuotas: 6, producto: 'FLEX' },
]

/** Express y Flex admiten las dos; el backend valida igual. */
const FRECUENCIAS: { id: PaymentFrequency; etiqueta: string }[] = [
  { id: 'QUINCENAL', etiqueta: 'Quincenal' },
  { id: 'MENSUAL', etiqueta: 'Mensual' },
]

const soles = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const fecha = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

export function HeroSimulator() {
  const [monto, setMonto] = useState(300)
  const [plazo, setPlazo] = useState(PLAZOS[1])
  const [frecuencia, setFrecuencia] = useState<PaymentFrequency>('MENSUAL')
  const [sim, setSim] = useState<SimulationResult | null>(null)
  const [fallo, setFallo] = useState(false)

  const calcular = useCallback(
    async (m: number, p: (typeof PLAZOS)[number], f: PaymentFrequency) => {
      try {
        const r = await simulate({
          amount: m,
          productType: p.producto,
          paymentFrequency: f,
          numInstallments: p.cuotas,
        })
        setSim(r)
        setFallo(false)
      } catch {
        setFallo(true)
      }
    },
    [],
  )

  // 700 ms de espera: el endpoint tiene límite de peticiones y arrastrar el
  // control dispararía una por cada paso del monto.
  useEffect(() => {
    const t = setTimeout(() => void calcular(monto, plazo, frecuencia), 700)
    return () => clearTimeout(t)
  }, [monto, plazo, frecuencia, calcular])

  const relleno = ((monto - MIN) / (MAX - MIN)) * 100

  return (
    <div className="border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1E293B] shadow-sm">
      <div className="p-6 sm:p-7">
        {/* ── Monto ───────────────────────────────────────────────────── */}
        <div className="flex items-baseline justify-between mb-3">
          <label
            htmlFor="heroe-monto"
            className="text-sm font-semibold text-gray-700 dark:text-gray-300"
          >
            Cuánto necesitas
          </label>
          <output
            htmlFor="heroe-monto"
            className="text-2xl font-semibold text-[#0A192F] dark:text-white tabular-nums"
          >
            S/ {soles(monto)}
          </output>
        </div>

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
            [--crv-fill-color:#0A192F] [--crv-track-color:#E5E7EB]
            dark:[--crv-fill-color:#D4AF37] dark:[--crv-track-color:rgba(255,255,255,0.12)]
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-[#0A192F]
            dark:[&::-webkit-slider-thumb]:bg-[#D4AF37]
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white
            [&::-webkit-slider-thumb]:shadow-md
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-[#0A192F]
            dark:[&::-moz-range-thumb]:bg-[#D4AF37]
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white
            [&::-moz-range-thumb]:border-solid"
        />
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mb-6">
          <span>S/ {MIN}</span>
          <span>S/ {MAX}</span>
        </div>

        {/* ── Cuotas ──────────────────────────────────────────────────── */}
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">En cuántas</p>
        <div className="grid grid-cols-3 gap-2 mb-5" role="group" aria-label="Número de cuotas">
          {PLAZOS.map((p) => {
            const activo = p.cuotas === plazo.cuotas
            return (
              <button
                key={p.cuotas}
                type="button"
                aria-pressed={activo}
                onClick={() => setPlazo(p)}
                className={`py-2.5 text-sm font-semibold border transition-colors ${
                  activo
                    ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#0A192F] dark:text-white'
                    : 'border-gray-200 dark:border-[#334155] text-gray-500 dark:text-gray-400 hover:border-[#00E5FF]'
                }`}
              >
                {p.cuotas} {p.cuotas === 1 ? 'cuota' : 'cuotas'}
              </button>
            )
          })}
        </div>

        {/* ── Frecuencia ──────────────────────────────────────────────── */}
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cada cuánto</p>
        <div className="grid grid-cols-2 gap-2 mb-6" role="group" aria-label="Frecuencia de pago">
          {FRECUENCIAS.map((f) => {
            const activo = f.id === frecuencia
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={activo}
                onClick={() => setFrecuencia(f.id)}
                className={`py-2.5 text-sm font-semibold border transition-colors ${
                  activo
                    ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#0A192F] dark:text-white'
                    : 'border-gray-200 dark:border-[#334155] text-gray-500 dark:text-gray-400 hover:border-[#00E5FF]'
                }`}
              >
                {f.etiqueta}
              </button>
            )
          })}
        </div>

        {/* ── Cronograma ──────────────────────────────────────────────── */}
        <div aria-live="polite">
          {sim ? (
            <>
              <ul className="border-t border-gray-200 dark:border-white/10">
                {sim.schedule.map((c) => (
                  <li
                    key={c.installmentNumber}
                    className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-white/6 text-sm"
                  >
                    <span className="text-gray-400 dark:text-gray-500 tabular-nums w-8">
                      #{c.installmentNumber}
                    </span>
                    <span className="font-semibold text-[#0A192F] dark:text-white tabular-nums">
                      S/ {soles(c.amount)}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 w-20 text-right">
                      {fecha(c.dueDate)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Resumen. TEA y TCEA con el mismo tamaño y peso. */}
              {/* En oscuro el #0F172A es casi el fondo de página, así que el
                  bloque necesita borde para leerse como bloque. */}
              <div className="mt-6 bg-[#0A192F] dark:bg-[#0F172A] dark:border dark:border-white/10 text-white p-5">
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-sm text-gray-300">Devuelves en total</span>
                  <span className="text-2xl font-semibold tabular-nums">
                    S/ {soles(sim.totalAmount)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between text-sm border-t border-white/15 pt-3 mb-5">
                  <span className="text-gray-300">
                    TEA <b className="font-semibold text-white tabular-nums">{sim.teaPercent}%</b>
                  </span>
                  <span className="text-gray-300">
                    TCEA{' '}
                    <b className="font-semibold text-white tabular-nums">
                      {sim.tceaPercent.toFixed(2)}%
                    </b>
                  </span>
                </div>
                <Link
                  href="/register"
                  className="w-full py-3 bg-[#D4AF37] text-[#0A192F] font-semibold text-base flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  Solicitar este préstamo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
              {fallo
                ? 'No pudimos calcular ahora mismo. Mueve el monto para reintentar.'
                : 'Calculando tu cronograma…'}
            </p>
          )}
        </div>

        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
          Simulación referencial. La TEA definitiva depende de tu evaluación crediticia y se
          confirma en la Hoja Resumen antes de firmar.
        </p>
      </div>
    </div>
  )
}
