'use client'
import { AlertTriangle, CalendarClock } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { dashboardTexts } from '../lib/texts'

export interface InstallmentAlertProps {
  amount: number
  dueDate: string
  /** Negativo cuando la cuota ya venció. */
  daysUntilDue: number
  onPay: () => void
}

/** La cuota del cliente. La misma pieza al día y en mora: en mora se enciende
 *  (rojo, borde grueso, icono de aviso) en vez de ser otra pantalla. */
export function InstallmentAlert({ amount, dueDate, daysUntilDue, onPay }: InstallmentAlertProps) {
  const overdue = daysUntilDue < 0
  const Icon = overdue ? AlertTriangle : CalendarClock
  const texts = dashboardTexts

  return (
    <Card
      data-overdue={overdue || undefined}
      className={
        overdue
          ? 'border-2 border-destructive/40 bg-destructive/5 p-5'
          : 'border-brand-accent/40 bg-white dark:bg-brand-card p-5'
      }
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`h-5 w-5 shrink-0 ${overdue ? 'text-destructive' : 'text-brand-accent'}`}
          aria-hidden="true"
        />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
            {overdue ? texts.overdue.toCatchUpLabel : texts.onTrack.nextInstallmentLabel}
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
            {formatCurrency(amount)}
          </p>
          <p className="mt-1 text-sm text-brand-text-muted">
            {overdue
              ? texts.overdue.overdueSince(Math.abs(daysUntilDue))
              : `${formatDate(dueDate)} · ${texts.onTrack.dueIn(daysUntilDue)}`}
          </p>
        </div>
      </div>
      <Button onClick={onPay} className="mt-4 w-full">
        {overdue ? texts.overdue.payCta : texts.onTrack.payCta}
      </Button>
    </Card>
  )
}
