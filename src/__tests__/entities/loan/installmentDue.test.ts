/**
 * Lo que la pantalla de Pagos cobra por la cuota.
 *
 * El fallo que esto cierra: la pantalla anunciaba la cuota entera (S/ 113.08)
 * y el boton cobraba otra cosa (S/ 63.08), porque el abono previo no aparecia
 * por ningun lado. Y el calculo de respaldo, min(cuota, saldo del prestamo),
 * solo acierta cuando queda una sola cuota.
 */

import { describe, it, expect } from 'vitest'
import { resolveInstallmentDue } from '@/entities/loan'
import type { LoanBalance } from '@/entities/loan'

const saldo = (over: Partial<LoanBalance> = {}): LoanBalance => ({
  loanId: 'loan-1',
  totalAmount: 355.5,
  totalPaid: 0,
  remaining: 355.5,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: false,
  moraLevel: 0,
  moraAccrued: 0,
  collectionFeesAccrued: 0,
  daysOverdue: 0,
  amountToCatchUp: 0,
  paidOnTime: true,
  ...over,
})

const cuota = (amount: number, paidAmount: number) => ({
  installmentNumber: 1,
  dueDate: '2027-01-05',
  amount,
  paidAmount,
  pendingAmount: Number((amount - paidAmount).toFixed(2)),
  isOverdue: false,
})

describe('resolveInstallmentDue', () => {
  it('sin abono previo cobra la cuota entera y no explica nada', () => {
    const r = resolveInstallmentDue(saldo({ currentInstallment: cuota(118.5, 0) }), 118.5)

    expect(r.due).toBe(118.5)
    expect(r.hasPartialPayment).toBe(false)
    expect(r.amount).toBeNull()
  })

  it('con abono previo cobra lo que queda, no la cuota', () => {
    // El caso de la captura: cuota 113.08, abonados 50, se deben 63.08.
    const r = resolveInstallmentDue(saldo({ currentInstallment: cuota(113.08, 50) }), 113.08)

    expect(r.due).toBe(63.08)
    expect(r.hasPartialPayment).toBe(true)
    expect(r.amount).toBe(113.08)
    expect(r.paidAmount).toBe(50)
  })

  it('en un prestamo de varias cuotas no cobra la cuota entera por un abono parcial', () => {
    // Aqui fallaba el respaldo: remaining 290 y cuota 110 daban 110, cuando
    // de esa cuota solo quedan 60.
    const r = resolveInstallmentDue(
      saldo({ remaining: 290, currentInstallment: cuota(110, 50) }),
      110,
    )

    expect(r.due).toBe(60)
  })

  it('con la ultima cuota, el saldo del prestamo no la infla', () => {
    const r = resolveInstallmentDue(
      saldo({ remaining: 40, currentInstallment: cuota(118.5, 78.5) }),
      118.5,
    )

    expect(r.due).toBe(40)
  })

  it('prestamo saldado: no hay nada que cobrar', () => {
    const r = resolveInstallmentDue(saldo({ remaining: 0, isFullyPaid: true }), 118.5)

    expect(r.due).toBe(0)
    expect(r.hasPartialPayment).toBe(false)
  })

  it('backend aun sin el campo: cae al calculo de antes', () => {
    const r = resolveInstallmentDue(saldo({ remaining: 355.5 }), 118.5)

    expect(r.due).toBe(118.5)
    expect(r.hasPartialPayment).toBe(false)
  })

  it('sin saldo cargado todavia no inventa una cifra', () => {
    expect(resolveInstallmentDue(null, 118.5).due).toBe(118.5)
    expect(resolveInstallmentDue(undefined, undefined).due).toBe(0)
  })
})
