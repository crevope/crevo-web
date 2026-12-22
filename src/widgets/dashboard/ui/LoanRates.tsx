'use client'
import Link from 'next/link'
import { Card } from '@/shared/ui/card'
import type { Loan } from '@/entities/loan'

export interface LoanRatesProps {
  loan: Loan
}

/** Tasas del prestamo activo — transparencia SBS Res. 3274-2017.
 *  TEA y TCEA se muestran con igual prominencia, como exige la norma. El
 *  detalle completo esta en /loans/[id]. Pieza legal: se reubica al rediseniar
 *  el dashboard, nunca se sustituye ni se reduce. */
export function LoanRates({ loan }: LoanRatesProps) {
  return (
    <Card className="bg-white dark:bg-brand-card p-5">
      <div className="flex gap-2.5">
        <div className="flex-1 rounded-lg bg-brand-primary/5 p-3 dark:bg-brand-surface">
          <p className="mb-0.5 text-[11px] text-brand-text-muted">TEA</p>
          <p className="text-sm font-bold text-foreground">
            {(loan.interestRate * 100).toFixed(2)}%
          </p>
        </div>
        <div className="flex-1 rounded-lg bg-brand-primary/5 p-3 dark:bg-brand-surface">
          <p className="mb-0.5 text-[11px] text-brand-text-muted">TCEA</p>
          <p className="text-sm font-bold text-foreground">{(loan.tcea * 100).toFixed(2)}%</p>
        </div>
      </div>
      <Link
        href={`/loans/${loan.id}`}
        className="mt-3 inline-block text-sm font-medium text-brand-secondary hover:underline dark:text-brand-accent"
      >
        Ver el detalle de tu préstamo
      </Link>
    </Card>
  )
}
