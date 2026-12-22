import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InstallmentAlert } from '@/widgets/dashboard'

const base = {
  amount: 118.5,
  dueDate: '2027-01-05T00:00:00Z',
  daysUntilDue: 15,
  onPay: () => {},
}

describe('InstallmentAlert', () => {
  it('muestra el monto y los dias que faltan cuando esta al dia', () => {
    render(<InstallmentAlert {...base} />)
    expect(screen.getByText(/118/)).toBeInTheDocument()
    expect(screen.getByText(/Faltan 15 días/)).toBeInTheDocument()
  })

  it('se enciende cuando la cuota esta vencida', () => {
    const { container } = render(<InstallmentAlert {...base} daysUntilDue={-1} />)
    expect(container.querySelector('[data-overdue="true"]')).toBeInTheDocument()
  })

  it('no se enciende cuando falta un dia', () => {
    const { container } = render(<InstallmentAlert {...base} daysUntilDue={1} />)
    expect(container.querySelector('[data-overdue="true"]')).not.toBeInTheDocument()
  })

  it('avisa al pulsar pagar', async () => {
    const onPay = vi.fn()
    render(<InstallmentAlert {...base} onPay={onPay} />)
    await userEvent.click(screen.getByRole('button', { name: /pagar/i }))
    expect(onPay).toHaveBeenCalledOnce()
  })
})
