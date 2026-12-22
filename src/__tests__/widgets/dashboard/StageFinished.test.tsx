import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StageFinished } from '@/widgets/dashboard'

const base = {
  totalPaid: 355.5,
  numInstallments: 3,
  paidOnTime: true,
  availableAmount: 500,
  certificateUrl: 'https://example.test/constancia.pdf',
  onRequest: () => {},
}

describe('StageFinished', () => {
  it('celebra el prestamo pagado y ofrece pedir otro', () => {
    render(<StageFinished {...base} />)
    expect(screen.getByText('Pagaste todo tu préstamo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir otro préstamo' })).toBeInTheDocument()
  })

  it('no ofrece constancia cuando el backend no manda la URL', () => {
    render(<StageFinished {...base} certificateUrl={undefined} />)
    expect(screen.queryByText('Descargar mi constancia')).not.toBeInTheDocument()
  })

  it('no escribe un monto mientras el limite no ha llegado', () => {
    render(<StageFinished {...base} availableAmount={null} />)
    expect(screen.queryByText('Tu nuevo disponible')).not.toBeInTheDocument()
  })

  it('no afirma que pago a tiempo si hubo retrasos', () => {
    render(<StageFinished {...base} paidOnTime={false} />)
    expect(screen.queryByText(/ninguna con retraso/)).not.toBeInTheDocument()
  })
})
