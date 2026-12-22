import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StageNoLoan } from '@/widgets/dashboard'

const base = {
  availableAmount: 500,
  limitsLoading: false,
  emailVerified: true,
  kycVerified: true,
  onRequest: () => {},
  onVerifyEmail: () => {},
  onVerifyIdentity: () => {},
}

describe('StageNoLoan', () => {
  it('ofrece pedir cuando todo esta verificado', () => {
    render(<StageNoLoan {...base} />)
    expect(screen.getByText('Puedes pedir tu préstamo ahora')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir mi préstamo' })).toBeInTheDocument()
  })

  // El saludo es de la cabecera: si vuelve aqui, la pagina tendria dos h1.
  it('no saluda: de eso se encarga la cabecera', () => {
    render(<StageNoLoan {...base} />)
    expect(screen.queryByText(/Hola,/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('la accion primaria pasa a verificar cuando falta el KYC', () => {
    render(<StageNoLoan {...base} kycVerified={false} />)
    expect(screen.getByRole('button', { name: 'Verifica tu identidad' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pedir mi préstamo' })).not.toBeInTheDocument()
  })

  it('no escribe un monto mientras el limite no ha llegado', () => {
    render(<StageNoLoan {...base} availableAmount={null} limitsLoading />)
    expect(screen.queryByText(/S\/|500/)).not.toBeInTheDocument()
  })

  // Si /my-limits falla, un hueco eterno es peor que no decir nada: cae la
  // etiqueta entera y el cliente sigue pudiendo pedir.
  it('esconde el bloque del monto si el limite no se pudo saber', () => {
    render(<StageNoLoan {...base} availableAmount={null} limitsLoading={false} />)
    expect(screen.queryByText('Tienes disponible')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir mi préstamo' })).toBeInTheDocument()
  })

  it('avisa al pedir el prestamo', async () => {
    const onRequest = vi.fn()
    render(<StageNoLoan {...base} onRequest={onRequest} />)
    await userEvent.click(screen.getByRole('button', { name: 'Pedir mi préstamo' }))
    expect(onRequest).toHaveBeenCalledOnce()
  })
})
