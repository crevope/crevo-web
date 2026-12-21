import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoanStatusBadge } from '@/entities/loan'

describe('LoanStatusBadge', () => {
  it('muestra EVALUATING con su etiqueta propia, no el codigo crudo', () => {
    render(<LoanStatusBadge status="EVALUATING" />)
    expect(screen.getByText('En evaluación')).toBeInTheDocument()
  })

  it('no cae al estilo de CANCELLED cuando el estado es EVALUATING', () => {
    const { container } = render(<LoanStatusBadge status="EVALUATING" />)
    expect(container.firstChild).not.toHaveClass('bg-muted/40')
  })
})
