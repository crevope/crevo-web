import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StageOnTrack } from '@/widgets/dashboard'
import type { Installment, LoanBalance } from '@/entities/loan'

const balance = {
  loanId: 'l1',
  totalAmount: 355.5,
  totalPaid: 118.5,
  remaining: 237,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: false,
  moraLevel: 0,
  moraAccrued: 0,
  collectionFeesAccrued: 0,
  daysOverdue: 0,
} as LoanBalance

const nextInstallment = {
  id: 'i2',
  loanId: 'l1',
  installmentNumber: 2,
  dueDate: '2027-01-05T00:00:00Z',
  principal: 100,
  interest: 18.5,
  amount: 118.5,
  paidAmount: 0,
  status: 'PENDING',
} as Installment

const base = {
  loanAmount: 300,
  numInstallments: 3,
  balance,
  nextInstallment,
  onPay: () => {},
  onSeeSchedule: () => {},
}

describe('StageOnTrack', () => {
  it('muestra la cuota proxima con su monto', () => {
    render(<StageOnTrack {...base} />)
    expect(screen.getByText('Tu próxima cuota')).toBeInTheDocument()
  })

  it('muestra cuanto lleva pagado del total', () => {
    render(<StageOnTrack {...base} />)
    expect(screen.getByText('Llevas pagado')).toBeInTheDocument()
  })

  it('la barra de avance refleja la proporcion pagada', () => {
    const { container } = render(<StageOnTrack {...base} />)
    const bar = container.querySelector('[role="progressbar"]')
    expect(bar).toHaveAttribute('aria-valuenow', '33')
  })

  it('la cuota NO aparece encendida cuando esta al dia', () => {
    const { container } = render(<StageOnTrack {...base} />)
    expect(container.querySelector('[data-overdue="true"]')).not.toBeInTheDocument()
  })
})
