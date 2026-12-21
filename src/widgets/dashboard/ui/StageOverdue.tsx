'use client'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency } from '@/shared/lib/utils'
import type { Installment, LoanBalance } from '@/entities/loan'
import { dashboardTexts } from '../lib/texts'
import { InstallmentAlert } from './InstallmentAlert'

export interface StageOverdueProps {
  balance: LoanBalance
  overdueInstallment: Installment
  onPay: () => void
  onContactSupport: () => void
}

/** Cuota vencida. Muestra el número exacto y una salida; sin tono de cobranza:
 *  la fórmula de la mora la calcula el backend, aquí solo se desglosa. */
export function StageOverdue({
  balance,
  overdueInstallment,
  onPay,
  onContactSupport,
}: StageOverdueProps) {
  const t = dashboardTexts.overdue
  const toCatchUp =
    overdueInstallment.amount -
    overdueInstallment.paidAmount +
    balance.moraAccrued +
    balance.collectionFeesAccrued

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
        <p className="mt-1 text-sm text-brand-text-muted">{t.overdueSince(balance.daysOverdue)}</p>
      </div>

      <InstallmentAlert
        amount={toCatchUp}
        dueDate={overdueInstallment.dueDate}
        daysUntilDue={-balance.daysOverdue}
        onPay={onPay}
      />

      <Card className="bg-white dark:bg-brand-card p-5">
        <Row
          label={`${t.installmentRow} ${overdueInstallment.installmentNumber}`}
          value={overdueInstallment.amount - overdueInstallment.paidAmount}
        />
        <Row label={t.moraRow} value={balance.moraAccrued} />
        {balance.collectionFeesAccrued > 0 ? (
          <Row label={t.collectionRow} value={balance.collectionFeesAccrued} />
        ) : null}
      </Card>

      <Card className="bg-white dark:bg-brand-card p-5">
        <p className="text-sm font-semibold text-foreground">{t.helpTitle}</p>
        <p className="mt-1 text-sm text-brand-text-muted">{t.helpBody}</p>
        <Button variant="outline" onClick={onContactSupport} className="mt-4 w-full">
          {t.helpCta}
        </Button>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-brand-border py-2 text-sm last:border-b-0">
      <span className="text-brand-text-muted">{label}</span>
      <span className="font-semibold text-foreground">{formatCurrency(value)}</span>
    </div>
  )
}
