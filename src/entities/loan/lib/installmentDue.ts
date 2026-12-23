import type { LoanBalance } from '../model/types'

/** Lo que se va a cobrar por la cuota, y con que texto se explica. */
export interface InstallmentDue {
  /** La cifra que se cobra. */
  due: number
  /** Valor de la cuota, solo cuando hubo un abono previo que explicar. */
  amount: number | null
  /** Lo ya abonado a esta cuota. */
  paidAmount: number
  /** Hubo un abono previo: la cifra que se cobra no es la cuota entera. */
  hasPartialPayment: boolean
}

/**
 * La cifra sale de `currentInstallment`, que el backend ya resolvio. El
 * respaldo —el minimo entre la cuota y el saldo del prestamo— solo cubre un
 * backend aun sin desplegar: con varias cuotas y un abono parcial cobra de
 * mas, que es el fallo que este campo vino a corregir.
 */
export function resolveInstallmentDue(
  balance: LoanBalance | null | undefined,
  installmentAmount: number | null | undefined,
): InstallmentDue {
  const current = balance?.currentInstallment
  if (!current) {
    return {
      due: Math.min(installmentAmount ?? 0, balance?.remaining ?? Infinity),
      amount: null,
      paidAmount: 0,
      hasPartialPayment: false,
    }
  }
  const hasPartialPayment = current.paidAmount > 0
  return {
    due: current.pendingAmount,
    amount: hasPartialPayment ? current.amount : null,
    paidAmount: current.paidAmount,
    hasPartialPayment,
  }
}
