'use client'
import Link from 'next/link'
import { TrendingUp } from 'lucide-react'
import { portalCardCls } from '@/shared/ui'
import { Skeleton } from '@/shared/ui/skeleton'
import { healthLabel, SCORE_MAX, type CreditScore } from '@/entities/credit-score'

export interface CreditHealthCardProps {
  score: CreditScore | null
  isLoading: boolean /** Retardo de entrada, para que las tres no aparezcan a la vez. */
  delayMs?: number
}

/**
 * Lo que el cliente puede hacer con su historial, no como lo clasifica el
 * motor: el nivel va en palabras suyas y el riesgo interno no sale de aqui.
 * Los factores los redacta el backend —«Base Crevo: 500», «Antigüedad de
 * cuenta ≥ 3 meses: +30»— y son lo unico que explica el numero.
 */
export function CreditHealthCard({ score, isLoading, delayMs = 0 }: CreditHealthCardProps) {
  if (isLoading) {
    return (
      <div className={`${portalCardCls} p-6`}>
        <Skeleton className="h-5 w-40" />
        <div className="mt-5 flex items-center gap-5">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    )
  }

  // Sin KYC no hay evaluacion todavia: la tarjeta no se inventa una.
  if (!score) return null

  const pct = Math.min(100, Math.max(0, (score.internalScore / SCORE_MAX) * 100))

  return (
    <div
      className={`${portalCardCls} animate-fade-up p-6`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-brand-accent" aria-hidden="true" />
        <h3 className="text-base font-semibold text-brand-primary dark:text-white">
          Tu salud crediticia
        </h3>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90" aria-hidden="true">
            <circle
              cx="18"
              cy="18"
              r="15.9"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-gray-200 dark:text-white/10"
            />
            <circle
              cx="18"
              cy="18"
              r="15.9"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray={`${pct} 100`}
              strokeLinecap="round"
              className="text-brand-accent transition-[stroke-dasharray] duration-700 ease-out motion-reduce:transition-none"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-brand-primary dark:text-white">
            {score.internalScore}
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-lg font-bold text-brand-primary dark:text-white">
            {healthLabel(score.riskLevel)}
          </p>
          <p className="mt-0.5 text-xs text-brand-text-muted">
            {score.internalScore} de {SCORE_MAX} puntos
          </p>
        </div>
      </div>

      {score.factors && score.factors.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-brand-border pt-4">
          {score.factors.map((factor) => (
            <li key={factor} className="flex items-start gap-2 text-sm text-brand-text-muted">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-secondary"
                aria-hidden="true"
              />
              {factor}
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/profile"
        className="mt-4 inline-block text-sm font-medium text-brand-secondary hover:underline dark:text-brand-accent"
      >
        Ver tu perfil crediticio
      </Link>
    </div>
  )
}
