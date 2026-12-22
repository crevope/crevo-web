'use client'
import { useState } from 'react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency } from '@/shared/lib/utils'
import type { Installment, LoanBalance } from '@/entities/loan'
import { dashboardTexts } from '../lib/texts'
import { InstallmentAlert } from './InstallmentAlert'

export interface StageOnTrackProps {
  loanAmount: number
  numInstallments: number
  balance: LoanBalance
  nextInstallment: Installment
  onPay: () => void
  onSeeSchedule: () => void
  /** Las tasas TEA/TCEA, que viajan en la misma tarjeta (pieza legal SBS). */
  rates?: React.ReactNode
}

const DAY_MS = 24 * 60 * 60 * 1000

export function StageOnTrack({
  loanAmount,
  numInstallments,
  balance,
  nextInstallment,
  onPay,
  onSeeSchedule,
  rates,
}: StageOnTrackProps) {
  const t = dashboardTexts.onTrack
  // Se fija al montar: Date.now() en el render es impuro (react-hooks/purity) y
  // ademas haria que los dias cambiaran en cada repintado.
  const [now] = useState(() => Date.now())
  const daysUntilDue = Math.ceil((new Date(nextInstallment.dueDate).getTime() - now) / DAY_MS)
  const progress =
    balance.totalAmount > 0 ? Math.round((balance.totalPaid / balance.totalAmount) * 100) : 0
  const paidCount = nextInstallment.installmentNumber - 1

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">{t.title}</h2>
        <p className="mt-1 text-sm text-brand-text-muted">
          {formatCurrency(loanAmount)} · {numInstallments} cuotas
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <InstallmentAlert
          amount={nextInstallment.amount}
          dueDate={nextInstallment.dueDate}
          daysUntilDue={daysUntilDue}
          onPay={onPay}
        />

        <Card className="bg-white dark:bg-brand-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
            {t.paidLabel}
          </p>
          <p className="mt-1 text-xl font-bold text-foreground">
            {formatCurrency(balance.totalPaid)}
            <span className="ml-1.5 text-sm font-normal text-brand-text-muted">
              de {formatCurrency(balance.totalAmount)}
            </span>
          </p>

          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.paidLabel}
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-brand-border"
          >
            <div
              className="h-full rounded-full bg-brand-primary"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Con una sola cuota esta linea decia «0 de 1 cuotas» justo al
                lado de lo ya pagado: cierto por dentro, contradictorio al
                leerlo. La barra ya cuenta el avance. */}
          {numInstallments > 1 && (
            <p className="mt-2 text-sm text-brand-text-muted">
              {paidCount} de {numInstallments} cuotas pagadas
            </p>
          )}

          {/* `outline` pinta bg-background —el navy de fondo— sobre una
              tarjeta mas clara, asi que en oscuro se abria un bloque negro
              que pesaba mas que el boton de pagar. Transparente con borde
              queda por debajo de la accion principal, que es su sitio. */}
          <Button
            variant="ghost"
            onClick={onSeeSchedule}
            className="mt-4 w-full border border-brand-border"
          >
            {t.scheduleCta}
          </Button>
        </Card>
      </div>

      {rates}

      <p className="text-center text-xs text-brand-text-muted">{t.noEarlyFee}</p>
    </div>
  )
}
