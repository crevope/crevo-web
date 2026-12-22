'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { useIsClient } from '@/shared/hooks/useIsClient'
import { ArrowRight, Download, Loader2 } from 'lucide-react'
import {
  downloadSummary,
  type SimulationResult,
  type PaymentFrequency,
} from '../api/simulatorRepository'
import { AMOUNT_STEP, PRODUCT_CONFIG } from '../model/publicSimulator'
import { usePublicSimulator } from '../model/usePublicSimulator'

const frequencies: { id: PaymentFrequency; label: string }[] = [
  { id: 'QUINCENAL', label: 'Quincenal' },
  { id: 'MENSUAL', label: 'Mensual' },
]
const fmt = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })
interface Props {
  variant?: 'compact' | 'full'
  initialResult?: SimulationResult | null
}
export function LoanSimulator({ variant = 'full', initialResult = null }: Readonly<Props>) {
  const {
    params,
    setParams,
    result: sim,
    loading,
    error,
    retry,
  } = usePublicSimulator(initialResult)
  const [downloadingSummary, setDownloadingSummary] = useState(false)
  // Los plazos salen de la configuracion del producto, no de una lista a
  // mano: Flex admite de 2 a 6 cuotas y antes solo se ofrecian 3 y 6.
  const installmentOptions = useMemo(() => {
    const config = PRODUCT_CONFIG[params.productType]
    const total = config.maxInstallments - config.minInstallments + 1
    return Array.from({ length: total }, (_, index) => config.minInstallments + index)
  }, [params.productType])
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const mounted = useIsClient()
  const { resolvedTheme } = useTheme()
  const isDark = mounted && resolvedTheme === 'dark'
  const fillColor = isDark ? 'var(--brand-secondary)' : 'var(--brand-primary)'
  const trackColor = isDark ? 'rgba(255,255,255,0.12)' : 'var(--brand-border)'
  const fillPct = ((params.amount - 100) / 400) * 100
  const firstPayment = sim?.schedule?.[0]?.dueDate
  const totalFees = sim ? sim.techFee + sim.maintenanceFeeTotal + sim.igvAmount : 0
  const handleDownloadSummary = async () => {
    setDownloadingSummary(true)
    setSummaryError(null)
    try {
      await downloadSummary(params)
    } catch (err: unknown) {
      setSummaryError(err instanceof Error ? err.message : 'No se pudo generar la Hoja Resumen.')
    } finally {
      setDownloadingSummary(false)
    }
  }

  const optionClassName = (active: boolean) =>
    `py-2.5 text-sm font-semibold border transition-colors ${
      active
        ? 'border-brand-accent bg-brand-accent/10 text-brand-primary dark:text-white'
        : 'border-brand-border text-gray-500 dark:text-gray-400 hover:border-brand-accent'
    }`

  return (
    <div className="@container border border-brand-border bg-brand-card shadow-sm">
      {/* El panel compacto responde al ancho disponible en el héroe. */}
      <div
        className={
          variant === 'compact'
            ? 'grid grid-cols-1 @xl:grid-cols-2'
            : 'grid grid-cols-1 md:grid-cols-2'
        }
      >
        {/* ── Lo que eliges ─────────────────────────────────────────── */}
        <div className="p-6 sm:p-7 border-brand-border">
          {/* La cifra va bajo su label, no al lado: en una columna
              estrecha las dos se tocaban. */}
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Producto</p>
          <div className="grid grid-cols-2 gap-2 mb-5" role="group" aria-label="Producto">
            {(['EXPRESS', 'FLEX'] as const).map((productType) => (
              <button
                key={productType}
                type="button"
                aria-pressed={params.productType === productType}
                className={optionClassName(params.productType === productType)}
                onClick={() =>
                  setParams({
                    ...params,
                    productType,
                    numInstallments: PRODUCT_CONFIG[productType].defaultInstallments,
                  })
                }
              >
                {productType === 'EXPRESS' ? 'Express' : 'Flex'}
              </button>
            ))}
          </div>
          <label
            htmlFor="simulator-amount"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
          >
            Cuánto necesitas
          </label>
          <output
            htmlFor="simulator-amount"
            className="block text-3xl font-semibold text-brand-primary dark:text-white tabular-nums mb-3"
          >
            S/ {fmt(params.amount)}
          </output>

          {/* Mismas clases que el simulador completo, para que el control se
              vea y se comporte igual en los dos sitios. */}
          <input
            id="simulator-amount"
            type="range"
            min={100}
            max={500}
            step={AMOUNT_STEP}
            value={params.amount}
            onChange={(e) => setParams({ ...params, amount: Number(e.target.value) })}
            style={{
              background: `linear-gradient(to right, ${fillColor} ${fillPct}%, ${trackColor} ${fillPct}%)`,
            }}
            className="w-full h-2 rounded-full appearance-none cursor-pointer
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
            <span>S/ {100}</span>
            <span>S/ {500}</span>
          </div>

          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">En cuántas</p>
          <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Número de cuotas">
            {installmentOptions.map((installmentCount) => (
              <button
                key={installmentCount}
                type="button"
                aria-pressed={installmentCount === params.numInstallments}
                onClick={() => setParams({ ...params, numInstallments: installmentCount })}
                className={`flex-1 ${optionClassName(installmentCount === params.numInstallments)}`}
              >
                {installmentCount} {installmentCount === 1 ? 'cuota' : 'cuotas'}
              </button>
            ))}
          </div>

          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cada cuánto</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Frecuencia de pago">
            {frequencies.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.id === params.paymentFrequency}
                onClick={() => setParams({ ...params, paymentFrequency: f.id })}
                className={optionClassName(f.id === params.paymentFrequency)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Lo que te cobran ──────────────────────────────────────── */}
        <div
          className={`p-6 sm:p-7 border-t border-brand-border bg-brand-surface transition-opacity ${loading ? 'opacity-60' : ''}`}
          aria-live="polite"
          aria-busy={loading}
        >
          {error ? (
            <div role="alert">
              <p>No pudimos calcular tu simulación.</p>
              <p>{error}</p>
              <button type="button" className={optionClassName(false)} onClick={retry}>
                Reintentar
              </button>
            </div>
          ) : sim ? (
            <>
              <dl className="text-sm">
                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">Monto solicitado</dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    S/ {fmt(sim.amount)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">Comisión de desembolso</dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    −S/ {fmt(sim.disbursementFee)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2.5 border-y border-brand-border mb-2">
                  <dt className="font-semibold text-brand-primary dark:text-white pr-3">Recibes</dt>
                  <dd className="tabular-nums whitespace-nowrap font-semibold text-brand-primary dark:text-white">
                    S/ {fmt(sim.netDisbursed)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">Interés</dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    S/ {fmt(sim.totalInterest)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2">
                  <dt className="text-gray-500 dark:text-gray-400 pr-3">
                    Mantenimiento, tecnología e IGV
                  </dt>
                  <dd className="tabular-nums whitespace-nowrap text-brand-primary dark:text-white">
                    S/ {fmt(totalFees)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-2.5 border-t border-brand-border">
                  <dt className="font-semibold text-brand-primary dark:text-white pr-3">
                    Devuelves
                  </dt>
                  <dd className="tabular-nums whitespace-nowrap font-semibold text-brand-primary dark:text-white">
                    S/ {fmt(sim.totalAmount)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 pt-4 border-t border-brand-border text-sm">
                <div className="flex items-baseline justify-between py-1">
                  <span className="text-gray-500 dark:text-gray-400">
                    {params.numInstallments === 1
                      ? 'Pago único'
                      : `Cuota (${params.numInstallments})`}
                  </span>
                  <span className="tabular-nums font-semibold text-brand-primary dark:text-white">
                    S/ {fmt(sim.installmentAmount)}
                  </span>
                </div>
                {firstPayment && (
                  <div className="flex items-baseline justify-between py-1">
                    <span className="text-gray-500 dark:text-gray-400">Primer pago</span>
                    <span className="tabular-nums text-brand-primary dark:text-white">
                      {formatDate(firstPayment)}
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
            </>
          ) : (
            <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
              Calculando…
            </p>
          )}
          <Link
            href="/register"
            className="mt-5 w-full py-3 bg-brand-secondary text-brand-on-secondary font-semibold text-base flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            Solicitar este préstamo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleDownloadSummary}
            disabled={downloadingSummary || loading || !sim}
            className="w-full mt-3 py-2.5 px-4 bg-transparent border border-brand-border text-brand-primary dark:text-white hover:bg-brand-accent/10 font-medium rounded-xl transition-colors relative z-10 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {downloadingSummary ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generando PDF…
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Descargar Hoja Resumen (PDF)
              </>
            )}
          </button>
          {summaryError && (
            <p className="mt-2 text-xs text-red-300 text-center relative z-10">{summaryError}</p>
          )}
          <p className="mt-4 text-xs text-brand-text-muted leading-relaxed">
            {variant === 'compact' ? (
              <>
                Simulación referencial. La TEA definitiva depende de tu evaluación crediticia y se
                confirma en la Hoja Resumen antes de firmar.
              </>
            ) : (
              <>
                Simulación referencial. Los valores reales, incluyendo TEA y TCEA, se calcularán en
                base a tu perfil crediticio y serán detallados en tu propuesta oficial antes de
                aceptar el préstamo.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
