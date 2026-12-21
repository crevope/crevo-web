import { describe, it, expect } from 'vitest'
import { loanStage, type LoanStage } from '@/entities/loan'
import type { Loan, LoanStatus } from '@/entities/loan'

// Préstamo mínimo: loanStage solo mira status y updatedAt.
const makeLoan = (status: LoanStatus, updatedAt = '2026-12-21T10:00:00Z') =>
  ({ status, updatedAt }) as Loan

const NOW = new Date('2026-12-21T12:00:00Z')

describe('loanStage', () => {
  // Los diez estados del dominio, uno por fila.
  const table: Array<[LoanStatus, LoanStage]> = [
    ['PENDING', 'in-progress'],
    ['EVALUATING', 'in-progress'],
    ['APPROVED', 'in-progress'],
    ['SIGNED', 'in-progress'],
    ['DISBURSED', 'in-progress'],
    ['ACTIVE', 'on-track'],
    ['OVERDUE', 'overdue'],
    ['PAID', 'finished'],
    ['REJECTED', 'no-loan'],
    ['CANCELLED', 'no-loan'],
  ]

  it.each(table)('%s cae en la etapa %s', (status, expected) => {
    expect(loanStage(makeLoan(status), NOW)).toBe(expected)
  })

  it('acepta el estado suelto igual que loanUtils', () => {
    expect(loanStage('ACTIVE', NOW)).toBe('on-track')
  })

  it('sin prestamo es no-loan', () => {
    expect(loanStage(null, NOW)).toBe('no-loan')
    expect(loanStage(undefined, NOW)).toBe('no-loan')
  })

  it('un PAID de hace menos de 30 dias sigue siendo finished', () => {
    const loan = makeLoan('PAID', '2026-12-01T10:00:00Z')
    expect(loanStage(loan, NOW)).toBe('finished')
  })

  it('un PAID de hace mas de 30 dias vuelve a no-loan', () => {
    const loan = makeLoan('PAID', '2026-10-01T10:00:00Z')
    expect(loanStage(loan, NOW)).toBe('no-loan')
  })

  it('un estado desconocido cae en in-progress, no rompe la pantalla', () => {
    expect(loanStage('UNDER_REVIEW' as LoanStatus, NOW)).toBe('in-progress')
  })

  it('un PAID suelto, sin fecha, es finished', () => {
    // Sin updatedAt no se puede medir la ventana: se muestra la celebración.
    expect(loanStage('PAID', NOW)).toBe('finished')
  })
})
