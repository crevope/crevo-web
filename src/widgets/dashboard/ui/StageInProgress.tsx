'use client'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import type { LoanStatus } from '@/entities/loan'
import { dashboardTexts } from '../lib/texts'

export interface StageInProgressProps {
  status: LoanStatus
  amount: number
  requestedAt: string
  onSign: () => void
}

/** Paso del recorrido (1-5) en el que está cada estado del préstamo. */
const STEP_BY_STATUS: Partial<Record<LoanStatus, number>> = {
  PENDING: 1,
  EVALUATING: 2,
  APPROVED: 3,
  SIGNED: 4,
  DISBURSED: 5,
}

export function StageInProgress({ status, amount, requestedAt, onSign }: StageInProgressProps) {
  const t = dashboardTexts.inProgress
  // Un estado que no conocemos se queda en el paso 1: nunca adelanta el recorrido.
  const currentStep = STEP_BY_STATUS[status] ?? 1
  // Solo hay algo que pulsar cuando el préstamo espera la firma del cliente.
  const actionable = status === 'APPROVED'

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
        <p className="mt-1 text-sm text-brand-text-muted">
          {formatCurrency(amount)} · {formatDate(requestedAt)}
        </p>
      </div>

      <Card className="bg-white dark:bg-brand-card p-5">
        <ol className="space-y-1">
          {t.stepLabels.map((label, index) => {
            const step = index + 1
            const done = step < currentStep
            const current = step === currentStep
            return (
              <li
                key={label}
                aria-current={current ? 'step' : undefined}
                className="flex items-start gap-3 py-1.5"
              >
                <span
                  className={`mt-1 h-3 w-3 shrink-0 rounded-full border-2 ${
                    done
                      ? 'border-brand-accent bg-brand-accent'
                      : current
                        ? 'border-brand-primary bg-white dark:bg-brand-card'
                        : 'border-brand-border bg-transparent'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`text-sm ${
                    current
                      ? 'font-semibold text-foreground'
                      : done
                        ? 'text-foreground'
                        : 'text-brand-text-muted'
                  }`}
                >
                  {label}
                  {current && status === 'EVALUATING' ? (
                    <span className="block text-xs font-normal text-brand-text-muted">
                      {t.evaluatingHint}
                    </span>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ol>
      </Card>

      {actionable ? (
        <Card className="border-brand-accent/40 bg-white dark:bg-brand-card p-5">
          <p className="text-sm text-foreground">{t.signPrompt}</p>
          <Button onClick={onSign} className="mt-4 w-full">
            {t.signCta}
          </Button>
        </Card>
      ) : (
        <Card className="border-brand-primary/30 bg-brand-primary/5 p-5">
          <p className="text-sm font-semibold text-foreground">{t.waitingTitle}</p>
          <p className="mt-1 text-sm text-brand-text-muted">{t.waitingBody}</p>
        </Card>
      )}
    </div>
  )
}
