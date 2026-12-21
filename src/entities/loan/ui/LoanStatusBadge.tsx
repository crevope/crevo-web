import { LOAN_STATUS_LABELS } from '@/shared/lib/constants'
import type { LoanStatus } from '../model/types'

/**
 * El color agrupa por lo que significan, no por el nombre del estado: cian
 * mientras lo decide Crevo, dorado mientras el prestamo avanza, rojo cuando
 * hay un atraso, verde al cerrarse y gris cuando no hubo prestamo. Antes
 * ACTIVE y OVERDUE compartian familia y un prestamo vencido no se
 * distinguia de uno al dia.
 */
const PALETTE = {
  decision: 'bg-brand-accent/10 text-cyan-700 dark:text-brand-accent',
  inFlight: 'bg-brand-secondary/10 text-yellow-700 dark:text-brand-secondary',
  late: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
  done: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400',
  closed: 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400',
} as const

const STATUS_CLASSES: Record<LoanStatus, string> = {
  PENDING: PALETTE.decision,
  EVALUATING: PALETTE.decision,
  APPROVED: PALETTE.inFlight,
  SIGNED: PALETTE.inFlight,
  DISBURSED: PALETTE.inFlight,
  ACTIVE: PALETTE.inFlight,
  OVERDUE: PALETTE.late,
  PAID: PALETTE.done,
  REJECTED: PALETTE.closed,
  CANCELLED: PALETTE.closed,
}

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ${STATUS_CLASSES[status] ?? PALETTE.closed}`}
    >
      {LOAN_STATUS_LABELS[status] ?? 'En proceso'}
    </span>
  )
}
