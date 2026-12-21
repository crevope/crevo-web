import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StageNoLoan } from '@/widgets/dashboard'

const base = {
  firstName: 'Eros',
  availableAmount: 500,
  emailVerified: true,
  kycVerified: true,
  onRequest: () => {},
  onVerifyEmail: () => {},
  onVerifyIdentity: () => {},
}

describe('StageNoLoan', () => {
  it('saluda y ofrece pedir cuando todo esta verificado', () => {
    render(<StageNoLoan {...base} />)
    expect(screen.getByText('Hola, Eros')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir mi préstamo' })).toBeInTheDocument()
  })

  it('la accion primaria pasa a verificar cuando falta el KYC', () => {
    render(<StageNoLoan {...base} kycVerified={false} />)
    expect(screen.getByRole('button', { name: 'Verifica tu identidad' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pedir mi préstamo' })).not.toBeInTheDocument()
  })

  it('no escribe un monto mientras el limite no ha llegado', () => {
    render(<StageNoLoan {...base} availableAmount={null} />)
    expect(screen.queryByText(/S\/|500/)).not.toBeInTheDocument()
  })

  it('avisa al pedir el prestamo', async () => {
    const onRequest = vi.fn()
    render(<StageNoLoan {...base} onRequest={onRequest} />)
    await userEvent.click(screen.getByRole('button', { name: 'Pedir mi préstamo' }))
    expect(onRequest).toHaveBeenCalledOnce()
  })
})
