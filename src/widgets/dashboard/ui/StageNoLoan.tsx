'use client'
import { Check, IdCard, Mail } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { formatCurrency } from '@/shared/lib/utils'
import { dashboardTexts } from '../lib/texts'

export interface StageNoLoanProps {
  /** El tope de EXPRESS/FLEX. null = no se pudo saber: no se inventa nada. */
  availableAmount: number | null
  limitsLoading: boolean
  emailVerified: boolean
  kycVerified: boolean
  onRequest: () => void
  onVerifyEmail: () => void
  onVerifyIdentity: () => void
}

/** Sin préstamo en curso. Si falta un requisito, él se lleva la acción en
 *  dorado: ofrecer "pedir" a quien no puede todavía es mandarlo a un error. */
export function StageNoLoan({
  availableAmount,
  limitsLoading,
  emailVerified,
  kycVerified,
  onRequest,
  onVerifyEmail,
  onVerifyIdentity,
}: StageNoLoanProps) {
  const t = dashboardTexts.noLoan
  const blocked = !emailVerified || !kycVerified

  return (
    <div className="space-y-4">
      <p className="text-sm text-brand-text-muted">
        {blocked ? t.pendingRequirements : t.subtitle}
      </p>

      <Card className="border-brand-accent/40 bg-white dark:bg-brand-card p-5">
        {limitsLoading || availableAmount !== null ? (
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
            {t.availableLabel}
          </p>
        ) : null}
        {limitsLoading ? (
          <Skeleton className="mt-2 h-9 w-32" />
        ) : availableAmount !== null ? (
          <p className="mt-1 text-4xl font-bold tracking-tight text-foreground">
            {formatCurrency(availableAmount)}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-brand-text-muted">{t.explainer}</p>

        {!emailVerified ? (
          <Button onClick={onVerifyEmail} className="mt-4 w-full">
            {t.verifyEmail}
          </Button>
        ) : !kycVerified ? (
          <Button onClick={onVerifyIdentity} className="mt-4 w-full">
            {t.verifyIdentity}
          </Button>
        ) : (
          <Button onClick={onRequest} className="mt-4 w-full">
            {t.cta}
          </Button>
        )}
      </Card>

      {/* Con todo verificado esta lista repite el bloque «Primeros pasos»,
          que ya la da arriba. Solo se enseña si falta algo. */}
      {blocked ? (
        <Card className="bg-white dark:bg-brand-card p-4">
          <Requirement icon={Mail} label={t.verifyEmail} done={emailVerified} />
          <Requirement icon={IdCard} label={t.verifyIdentity} done={kycVerified} />
        </Card>
      ) : null}
    </div>
  )
}

function Requirement({
  icon: Icon,
  label,
  done,
}: {
  icon: typeof Mail
  label: string
  done: boolean
}) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="flex items-center gap-2 text-foreground">
        <Icon className="h-4 w-4 text-brand-text-muted" aria-hidden="true" />
        {label}
      </span>
      {done ? (
        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {dashboardTexts.noLoan.done}
        </span>
      ) : null}
    </div>
  )
}
