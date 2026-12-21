import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StageInProgress } from '@/widgets/dashboard'

const base = {
  status: 'PENDING' as const,
  amount: 300,
  requestedAt: '2026-12-21T10:42:00Z',
  onSign: () => {},
}

describe('StageInProgress', () => {
  it('pinta los cinco pasos del tramite', () => {
    render(<StageInProgress {...base} />)
    expect(screen.getByText('Enviaste tu solicitud')).toBeInTheDocument()
    expect(screen.getByText('Recibes tu dinero')).toBeInTheDocument()
  })

  it('NO ofrece boton mientras solo hay que esperar', () => {
    render(<StageInProgress {...base} status="EVALUATING" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('No tienes que hacer nada ahora')).toBeInTheDocument()
  })

  it('ofrece firmar cuando el prestamo esta aprobado', () => {
    render(<StageInProgress {...base} status="APPROVED" />)
    expect(screen.getByRole('button', { name: 'Revisar y firmar' })).toBeInTheDocument()
  })

  it('un estado desconocido no rompe: muestra el tramite sin boton', () => {
    render(<StageInProgress {...base} status={'UNDER_REVIEW' as never} />)
    expect(screen.getByText('¿Cómo va tu solicitud?')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
