'use client'
import { ShieldCheck } from 'lucide-react'
import { portalCardCls } from '@/shared/ui'
import { Skeleton } from '@/shared/ui/skeleton'
import type { Loan } from '@/entities/loan'

export interface CrevoHistoryCardProps {
  loans: Loan[]
  isLoading: boolean /** Retardo de entrada, para que las tres no aparezcan a la vez. */
  delayMs?: number
}

/**
 * Lo que el cliente ha hecho con Crevo, contado desde sus propios prestamos.
 * Hoy, con uno en curso, dice poco; en seis meses es la tarjeta que mas pesa,
 * y por eso cuenta tambien el que esta pagando.
 */
export function CrevoHistoryCard({ loans, isLoading, delayMs = 0 }: CrevoHistoryCardProps) {
  if (isLoading) {
    return (
      <div className={`${portalCardCls} p-6`}>
        <Skeleton className="h-5 w-44" />
        <div className="mt-5 grid grid-cols-2 gap-4">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      </div>
    )
  }

  if (loans.length === 0) return null

  const paid = loans.filter((l) => l.status === 'PAID').length
  const inProgress = loans.filter((l) => l.status === 'ACTIVE' || l.status === 'OVERDUE').length

  return (
    <div
      className={`${portalCardCls} animate-fade-up p-6`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
        <h3 className="text-base font-semibold text-brand-primary dark:text-white">
          Tu historial con Crevo
        </h3>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-brand-primary/5 p-4 dark:bg-brand-surface">
          <p className="text-2xl font-bold text-brand-primary dark:text-white">{paid}</p>
          <p className="mt-0.5 text-xs text-brand-text-muted">
            {paid === 1 ? 'préstamo pagado' : 'préstamos pagados'}
          </p>
        </div>
        <div className="rounded-lg bg-brand-primary/5 p-4 dark:bg-brand-surface">
          <p className="text-2xl font-bold text-brand-primary dark:text-white">{inProgress}</p>
          <p className="mt-0.5 text-xs text-brand-text-muted">
            {inProgress === 1 ? 'en curso' : 'en curso'}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm text-brand-text-muted">
        {paid > 0
          ? 'Cada préstamo que terminas de pagar mejora tus condiciones.'
          : 'Al terminar de pagar este préstamo mejorarás tus condiciones.'}
      </p>
    </div>
  )
}
