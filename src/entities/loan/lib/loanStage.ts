import type { Loan, LoanStatus } from '../model/types'

export type LoanStage = 'no-loan' | 'in-progress' | 'on-track' | 'overdue' | 'finished'

/** Días que la pantalla celebra un préstamo pagado antes de volver a ofrecer uno nuevo. */
export const FINISHED_WINDOW_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

/** Traduce el momento del cliente a la etapa que manda en la pantalla principal. */
export function loanStage(
  loan: Loan | LoanStatus | null | undefined,
  now: Date = new Date(),
): LoanStage {
  if (!loan) return 'no-loan'
  const status = typeof loan === 'string' ? loan : loan.status
  const closedAt = typeof loan === 'string' ? undefined : loan.updatedAt

  switch (status) {
    case 'REJECTED':
    case 'CANCELLED':
      return 'no-loan'
    case 'ACTIVE':
      return 'on-track'
    case 'OVERDUE':
      return 'overdue'
    case 'PAID':
      return isRecent(closedAt, now) ? 'finished' : 'no-loan'
    default:
      // PENDING, EVALUATING, APPROVED, SIGNED, DISBURSED y cualquier estado
      // que el backend añada: la respuesta honesta es que sigue en curso.
      return 'in-progress'
  }
}

/** Sin fecha no se puede medir la ventana: se trata como reciente. */
function isRecent(isoDate: string | undefined, now: Date): boolean {
  if (!isoDate) return true
  const closed = new Date(isoDate).getTime()
  if (Number.isNaN(closed)) return true
  return now.getTime() - closed <= FINISHED_WINDOW_DAYS * DAY_MS
}
