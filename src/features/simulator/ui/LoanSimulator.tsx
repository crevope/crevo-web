'use client'

import { useState } from 'react'
import { useTheme } from 'next-themes'
import { Zap, TrendingUp, Star, Info, Download, Loader2, Lock } from 'lucide-react'
import { Skeleton } from '@/shared/ui/skeleton'
import Link from 'next/link'
import { useIsClient } from '@/shared/hooks/useIsClient'
import {
  downloadSummary,
  type SimulationResult,
  type LoanProductType,
  type PaymentFrequency,
} from '../api/simulatorRepository'
import { AMOUNT_STEP, PRODUCT_CONFIG } from '../model/publicSimulator'
import { usePublicSimulator } from '../model/usePublicSimulator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

function fmt(n: number) {
  return n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function range(min: number, max: number): number[] {
  const result: number[] = []
  for (let i = min; i <= max; i++) result.push(i)
  return result
}

// ─── Component ───────────────────────────────────────────────────────────────

interface Props {
  variant?: 'compact' | 'full'
  initialResult?: SimulationResult | null
}

export function LoanSimulator({ variant = 'full', initialResult = null }: Readonly<Props>) {
  const { params, setParams, result, loading, error, retry } = usePublicSimulator(initialResult)
  const {
    amount,
    productType: product,
    paymentFrequency: frequency,
    numInstallments: installments,
  } = params
  const [downloadingSummary, setDownloadingSummary] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const mounted = useIsClient()
  const { resolvedTheme } = useTheme()
  const compact = variant === 'compact'
  const cfg = PRODUCT_CONFIG[product]

  const setAmount = (amount: number) => setParams({ ...params, amount })
  const setFrequency = (paymentFrequency: PaymentFrequency) =>
    setParams({ ...params, paymentFrequency })
  const setInstallments = (numInstallments: number) => setParams({ ...params, numInstallments })
  const handleProductChange = (productType: LoanProductType) => {
    const config = PRODUCT_CONFIG[productType]
    setParams({
      amount: config.defaultAmount,
      productType,
      paymentFrequency: config.defaultFrequency,
      numInstallments: config.defaultInstallments,
    })
  }

  // ── Descarga de Hoja Resumen preliminar ────────────────────────────────
  // La Res. SBS 3274-2017 Art. 13 exige que el cliente reciba la Hoja Resumen
  // "de manera previa a la contratación". Este handler habilita la descarga
  // desde el simulador antes incluso de solicitar el préstamo; el endpoint
  // acepta sesión opcional (nombre/DNI si hay auth, anónimo si no).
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

  const isDark = mounted && resolvedTheme === 'dark'
  // var() es valido dentro de linear-gradient, asi que el color sale de los
  // tokens igual que en el resto del sitio y no hay que repetir los hexes.
  const fillColor = isDark ? 'var(--brand-secondary)' : 'var(--brand-primary)'
  const trackColor = isDark ? 'rgba(255,255,255,0.12)' : 'var(--brand-border)'
  const fillPct = ((amount - cfg.minAmount) / (cfg.maxAmount - cfg.minAmount)) * 100
  const rangeStyle = {
    background: `linear-gradient(to right, ${fillColor} ${fillPct}%, ${trackColor} ${fillPct}%)`,
  }
  const totalFees = result ? result.techFee + result.maintenanceFeeTotal + result.igvAmount : null
  // «mensual» y «quincenal» acaban en -l, asi que su plural es -es, no -s.
  // El resumen pegaba una 's' suelta y salia «3 cuotas mensuals» (y lo mismo
  // «quincenals»), en el bloque mas leido del sitio. RepresentativeExample ya
  // lo hacia bien; aqui se habia colado.
  const freqLabel = frequency === 'MENSUAL' ? 'mensual' : 'quincenal'
  const freqLabelPlural = `${freqLabel}es`

  return (
    <>
      <div
        className={
          compact ? '@container border border-brand-border bg-brand-card shadow-sm' : undefined
        }
      >
        <div
          className={
            compact ? 'grid grid-cols-1 @xl:grid-cols-2' : 'grid grid-cols-1 md:grid-cols-2 gap-12'
          }
        >
          {/* ── Controls ───────────────────────────────────────────────── */}
          <div className={compact ? 'p-6 sm:p-7 space-y-4' : 'space-y-8'}>
            {/* Producto */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Producto
              </label>
              <div className={compact ? 'grid grid-cols-3 gap-2' : 'flex gap-3'}>
                <button
                  type="button"
                  aria-pressed={product === 'EXPRESS'}
                  onClick={() => handleProductChange('EXPRESS')}
                  className={`flex-1 py-3 px-3 rounded-xl border-2 font-semibold text-sm transition-all flex items-center justify-center gap-1.5 ${
                    product === 'EXPRESS'
                      ? 'border-brand-accent bg-brand-accent/10 text-brand-primary dark:text-white'
                      : 'border-brand-border text-gray-500 hover:border-brand-accent hover:text-brand-accent'
                  }`}
                >
                  {!compact && <Zap className="h-4 w-4 text-brand-accent shrink-0" />}
                  Express
                </button>
                <button
                  type="button"
                  aria-pressed={product === 'FLEX'}
                  onClick={() => handleProductChange('FLEX')}
                  className={`flex-1 py-3 px-3 rounded-xl border-2 font-semibold text-sm transition-all flex items-center justify-center gap-1.5 ${
                    product === 'FLEX'
                      ? 'border-brand-secondary bg-brand-secondary/10 text-brand-primary dark:text-white'
                      : 'border-brand-border text-gray-500 hover:border-brand-secondary hover:text-brand-secondary'
                  }`}
                >
                  {!compact && <TrendingUp className="h-4 w-4 shrink-0" />}
                  Flex
                </button>
                <button
                  type="button"
                  aria-pressed={product === 'PLUS'}
                  onClick={() => handleProductChange('PLUS')}
                  className={`flex-1 py-3 px-3 rounded-xl border-2 font-semibold text-sm transition-all flex items-center justify-center gap-1.5 ${
                    product === 'PLUS'
                      ? 'border-purple-400 bg-purple-400/10 text-brand-primary dark:text-white'
                      : 'border-brand-border text-gray-500 hover:border-purple-400 hover:text-purple-400'
                  }`}
                >
                  {!compact && <Star className="h-4 w-4 shrink-0" />}
                  Plus
                </button>
              </div>

              {/* Plus badge */}
              {product === 'PLUS' && (
                <p className="text-xs text-purple-400 dark:text-purple-300 mt-2 flex items-center gap-1.5">
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  Disponible para clientes con 10+ préstamos pagados
                </p>
              )}
            </div>

            {/* Monto */}
            <div>
              <div className={compact ? 'mb-3' : 'flex justify-between items-end mb-3'}>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  ¿Cuánto necesitas?
                </label>
                <span className="block text-2xl font-bold text-brand-primary dark:text-white">
                  S/ {fmt(amount)}
                </span>
              </div>
              <input
                type="range"
                aria-label="Monto del préstamo"
                title="Slider de monto"
                min={cfg.minAmount}
                max={cfg.maxAmount}
                step={AMOUNT_STEP}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                style={rangeStyle}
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
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-moz-range-thumb]:w-5
                [&::-moz-range-thumb]:h-5
                [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:bg-brand-primary
                dark:[&::-moz-range-thumb]:bg-brand-secondary
                [&::-moz-range-thumb]:border-2
                [&::-moz-range-thumb]:border-white
                [&::-moz-range-thumb]:border-solid
                [&::-moz-range-thumb]:shadow-md
                [&::-moz-range-thumb]:cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>S/ {cfg.minAmount}</span>
                <span>S/ {cfg.maxAmount}</span>
              </div>
            </div>

            {/* Frecuencia + Cuotas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="frequency"
                  className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5"
                >
                  Frecuencia
                </label>
                {/* PLUS: solo mensual — mostrar como texto fijo */}
                {product === 'PLUS' ? (
                  <div className="w-full h-10 rounded-md border border-brand-border bg-gray-50 dark:bg-brand-surface flex items-center px-3 text-sm text-gray-500 dark:text-gray-400 opacity-70">
                    Mensual
                  </div>
                ) : (
                  <Select
                    value={frequency}
                    onValueChange={(val) => setFrequency(val as PaymentFrequency)}
                  >
                    <SelectTrigger
                      aria-label="Frecuencia"
                      className="w-full h-10 rounded-md border-brand-border bg-white dark:bg-brand-surface text-gray-700 dark:text-white px-3 text-sm"
                    >
                      <SelectValue>
                        {{ MENSUAL: 'Mensual', QUINCENAL: 'Quincenal' }[frequency]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="QUINCENAL">Quincenal</SelectItem>
                      <SelectItem value="MENSUAL">Mensual</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div>
                <label
                  htmlFor="numInstallments"
                  className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5"
                >
                  Cuotas
                </label>
                {/* EXPRESS: solo 1 cuota, sin selector */}
                {product === 'EXPRESS' ? (
                  <div className="w-full h-10 rounded-md border border-brand-border bg-gray-50 dark:bg-brand-surface flex items-center px-3 text-sm text-gray-500 dark:text-gray-400 opacity-70">
                    1 cuota
                  </div>
                ) : (
                  <Select
                    value={String(installments)}
                    onValueChange={(val) => setInstallments(Number(val))}
                  >
                    <SelectTrigger
                      aria-label="Cuotas"
                      className="w-full h-10 rounded-md border-brand-border bg-white dark:bg-brand-surface text-gray-700 dark:text-white px-3 text-sm"
                    >
                      <SelectValue>
                        {installments} cuota{installments > 1 ? 's' : ''}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {range(cfg.minInstallments, cfg.maxInstallments).map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n} cuota{n > 1 ? 's' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          </div>

          {/* ── Summary Card (navy) ────────────────────────────────────── */}
          <div
            aria-live="polite"
            aria-busy={loading}
            data-surface="dark"
            className="bg-brand-primary dark:bg-brand-surface rounded-2xl p-6 sm:p-7 text-white flex flex-col justify-between shadow-lg relative overflow-hidden border border-gray-700/30"
          >
            <div className={compact ? 'relative z-10 flex-1 text-sm' : 'relative z-10 flex-1'}>
              <h3 className="text-lg font-semibold text-gray-300 mb-6 border-b border-gray-700 pb-4">
                Resumen de tu préstamo
              </h3>

              {/* El error va PRIMERO. Al fallar, el catch deja result en null, asi
                que `!result` tapaba el aviso con el esqueleto y el visitante
                se quedaba mirando una carga que no terminaba nunca. */}
              {error ? (
                <div className="py-4" role="alert">
                  <p className="text-sm text-white/90">No pudimos calcular tu simulación.</p>
                  <p className="mt-1 text-sm text-white/60">{error}</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-3 rounded-lg border border-white/25 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                  >
                    Reintentar
                  </button>
                </div>
              ) : loading || !result ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex justify-between items-center">
                      <Skeleton className="h-4 w-32 bg-white/10" />
                      <Skeleton className="h-4 w-20 bg-white/10" />
                    </div>
                  ))}
                  <div className="w-full h-px bg-gray-700 my-1" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-5 w-28 bg-white/10" />
                    <Skeleton className="h-5 w-24 bg-white/10" />
                  </div>
                  <Skeleton className="h-16 w-full rounded-xl bg-white/10 mt-2" />
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Monto solicitado</span>
                      <span className="font-semibold">S/ {fmt(result.amount)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Comisión de desembolso</span>
                      <span className="font-semibold">−S/ {fmt(result.disbursementFee)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Recibes</span>
                      <span className="font-semibold">S/ {fmt(result.netDisbursed)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Plazo</span>
                      <span className="font-semibold">
                        {result.numInstallments} cuota{result.numInstallments > 1 ? 's' : ''}{' '}
                        {result.numInstallments > 1 ? freqLabelPlural : freqLabel}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Interés</span>
                      <span className="font-semibold">S/ {fmt(result.totalInterest)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Comisiones e IGV</span>
                      <span className="font-semibold">S/ {fmt(totalFees!)}</span>
                    </div>

                    {/* ── Tasas (transparencia SBS Res. 3274-2017) ─────────────
                      TEA y TCEA se muestran con igual prominencia. La TEA es
                      la tasa compensatoria; la TCEA incluye además comisiones,
                      portes e IGV y permite comparar costo total entre ofertas. */}
                    <div className="w-full h-px bg-gray-700/60 my-2" />
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300 font-medium">TEA</span>
                      <span className="font-semibold text-brand-secondary">
                        {result.teaPercent.toFixed(2)}% anual
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300 font-medium">TCEA</span>
                      <span className="font-semibold text-brand-secondary">
                        {result.tceaPercent.toFixed(2)}% anual
                      </span>
                    </div>

                    <div className="w-full h-px bg-gray-700 my-2" />
                    <div className="flex justify-between items-center text-lg">
                      <span className="font-bold">Total a devolver</span>
                      <span className="font-bold text-brand-accent">
                        S/ {fmt(result.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {result.schedule[0]?.dueDate && (
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-gray-300">Primer pago</span>
                      <span className="font-semibold">
                        {new Date(`${result.schedule[0].dueDate}T12:00:00`).toLocaleDateString(
                          'es-PE',
                          { day: 'numeric', month: 'short' },
                        )}
                      </span>
                    </div>
                  )}

                  <div className="bg-white/5 rounded-xl p-3 mb-4 border border-white/10 backdrop-blur-sm">
                    <div className="text-center">
                      <span className="block text-sm text-gray-300 mb-1">
                        Tu cuota {freqLabel} será de
                      </span>
                      <span className="text-3xl font-bold text-white">
                        S/ {fmt(result.installmentAmount)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <Link
              href="/register"
              className="w-full py-3 bg-brand-secondary text-brand-on-secondary font-bold rounded-xl hover:bg-brand-secondary-hover transition-colors relative z-10 text-center block mt-2"
            >
              Solicitar ahora
            </Link>

            {/* ── Hoja Resumen preliminar (Res. SBS 3274-2017) ─────────────────
              Descarga el PDF con el desglose de tasas, comisiones e IGV
              exactos para el escenario simulado. Es preliminar (sujeto a
              evaluación crediticia) pero permite comparar ofertas antes de
              firmar. */}
            <button
              type="button"
              onClick={handleDownloadSummary}
              disabled={downloadingSummary || loading || !result}
              className="w-full mt-3 py-2.5 px-4 bg-transparent border border-white/20 text-gray-200 hover:bg-white/5 hover:border-white/40 font-medium rounded-xl transition-colors relative z-10 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 text-xs text-gray-500 text-center flex items-start justify-center gap-2">
        <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
        {compact ? (
          <p className="max-w-2xl">
            Simulación referencial. La TEA definitiva depende de tu evaluación crediticia y se
            confirma en la Hoja Resumen antes de firmar.
          </p>
        ) : (
          <p className="max-w-2xl">
            Simulación referencial. Los valores reales, incluyendo TEA y TCEA, se calcularán en base
            a tu perfil crediticio y serán detallados en tu propuesta oficial antes de aceptar el
            préstamo. Crevo Plus requiere mínimo 10 préstamos cancelados.
          </p>
        )}
      </div>
    </>
  )
}
