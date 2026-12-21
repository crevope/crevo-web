'use client'
import { CircleCheck, Download } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency } from '@/shared/lib/utils'
import { dashboardTexts } from '../lib/texts'

export interface StageFinishedProps {
  totalPaid: number
  numInstallments: number
  paidOnTime: boolean
  /** null mientras /my-limits no ha respondido: no se inventa un monto. */
  availableAmount: number | null
  certificateUrl?: string
  onRequest: () => void
}

/** Préstamo recién terminado. Dura 30 días (FINISHED_WINDOW_DAYS); después el
 *  cliente ve StageNoLoan, porque celebrar algo de hace medio año es ruido. */
export function StageFinished({
  totalPaid,
  numInstallments,
  paidOnTime,
  availableAmount,
  certificateUrl,
  onRequest,
}: StageFinishedProps) {
  const t = dashboardTexts.finished

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">{t.title}</h2>

      <Card className="border-emerald-500/30 bg-emerald-500/5 p-5">
        <div className="flex items-start gap-3">
          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
              {t.totalPaidLabel}
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
              {formatCurrency(totalPaid)}
            </p>
            <p className="mt-1 text-sm text-brand-text-muted">
              {numInstallments} de {numInstallments} cuotas
              {paidOnTime ? ' · ninguna con retraso' : null}
            </p>
          </div>
        </div>
      </Card>

      {availableAmount !== null ? (
        <Card className="border-brand-accent/40 bg-white dark:bg-brand-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
            {t.newAvailableLabel}
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {formatCurrency(availableAmount)}
          </p>
          <p className="mt-2 text-sm text-brand-text-muted">{t.newAvailableBody}</p>
          <Button onClick={onRequest} className="mt-4 w-full">
            {t.cta}
          </Button>
        </Card>
      ) : (
        <Button onClick={onRequest} className="w-full">
          {t.cta}
        </Button>
      )}

      {certificateUrl ? (
        <a
          href={certificateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg border border-brand-border py-2.5 text-sm font-medium text-foreground hover:bg-brand-surface"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {t.certificateCta}
        </a>
      ) : null}
    </div>
  )
}
