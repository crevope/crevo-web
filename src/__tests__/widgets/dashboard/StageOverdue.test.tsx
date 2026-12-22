import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StageOverdue } from '@/widgets/dashboard'
import type { Installment, LoanBalance } from '@/entities/loan'

const balance = {
  loanId: 'l1',
  totalAmount: 355.5,
  totalPaid: 118.5,
  remaining: 237,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: true,
  moraLevel: 1,
  moraAccrued: 4.7,
  collectionFeesAccrued: 0,
  daysOverdue: 1,
  amountToCatchUp: 123.2,
  paidOnTime: false,
} as LoanBalance

const overdueInstallment = {
  id: 'i2',
  loanId: 'l1',
  installmentNumber: 2,
  dueDate: '2026-12-20T00:00:00Z',
  principal: 100,
  interest: 18.5,
  amount: 118.5,
  paidAmount: 0,
  status: 'OVERDUE',
} as Installment

const base = {
  balance,
  overdueInstallment,
  onPay: () => {},
  onContactSupport: () => {},
}

describe('StageOverdue', () => {
  it('enciende la pieza de la cuota', () => {
    const { container } = render(<StageOverdue {...base} />)
    expect(container.querySelector('[data-overdue="true"]')).toBeInTheDocument()
  })

  it('desglosa cuota y mora con los valores del backend', () => {
    render(<StageOverdue {...base} />)
    expect(screen.getByText('Mora')).toBeInTheDocument()
    expect(screen.getByText(/4[.,]70/)).toBeInTheDocument()
  })

  it('no muestra la fila de cobranza cuando el backend manda cero', () => {
    render(<StageOverdue {...base} />)
    expect(screen.queryByText('Gastos de cobranza')).not.toBeInTheDocument()
  })

  it('muestra la fila de cobranza cuando el backend la manda', () => {
    const withFees = { ...balance, collectionFeesAccrued: 10 } as LoanBalance
    render(<StageOverdue {...base} balance={withFees} />)
    expect(screen.getByText('Gastos de cobranza')).toBeInTheDocument()
  })

  it('pinta el importe que manda el backend, sin sumarlo', () => {
    // 123.20 no es la suma de los campos del fixture (118.50 + 4.70 = 123.20 por
    // casualidad aqui): se cambia a proposito para que un componente que sumara
    // en vez de leer amountToCatchUp fallara este test.
    const otro = { ...balance, amountToCatchUp: 999.99 } as LoanBalance
    render(<StageOverdue {...base} balance={otro} />)
    expect(screen.getByText(/999[.,]99/)).toBeInTheDocument()
  })

  it('ofrece una salida a soporte', async () => {
    const onContactSupport = vi.fn()
    render(<StageOverdue {...base} onContactSupport={onContactSupport} />)
    await userEvent.click(screen.getByRole('button', { name: 'Hablar con soporte' }))
    expect(onContactSupport).toHaveBeenCalledOnce()
  })
})
