import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoanStatusBadge } from '@/entities/loan'
import type { LoanStatus } from '@/entities/loan'

const ALL_STATUSES: LoanStatus[] = [
  'PENDING',
  'EVALUATING',
  'APPROVED',
  'REJECTED',
  'SIGNED',
  'DISBURSED',
  'ACTIVE',
  'OVERDUE',
  'PAID',
  'CANCELLED',
]

describe('LoanStatusBadge', () => {
  it.each(ALL_STATUSES)('traduce %s en vez de mostrar el codigo crudo', (status) => {
    const { container } = render(<LoanStatusBadge status={status} />)
    expect(container.textContent).not.toBe(status)
    expect(container.textContent?.trim().length).toBeGreaterThan(0)
  })

  it('muestra EVALUATING con su etiqueta propia', () => {
    render(<LoanStatusBadge status="EVALUATING" />)
    expect(screen.getByText('En evaluación')).toBeInTheDocument()
  })

  // Antes los cinco estados «en curso» compartian la palabra «Activo»: un
  // prestamo vencido se anunciaba igual que uno al dia.
  it('distingue un prestamo vencido de uno activo, en texto y en color', () => {
    const activo = render(<LoanStatusBadge status="ACTIVE" />).container.firstChild
    const vencido = render(<LoanStatusBadge status="OVERDUE" />).container.firstChild
    expect(activo).toHaveTextContent('Activo')
    expect(vencido).toHaveTextContent('Vencido')
    expect((vencido as HTMLElement).className).not.toBe((activo as HTMLElement).className)
  })

  // El cliente no debe nada hasta ACTIVE: ninguna etiqueta previa puede
  // sugerir que el dinero ya esta ni que el prestamo esta en marcha.
  it.each(['PENDING', 'EVALUATING', 'APPROVED', 'SIGNED'] as LoanStatus[])(
    '%s no se anuncia como activo',
    (status) => {
      const { container } = render(<LoanStatusBadge status={status} />)
      expect(container.textContent).not.toMatch(/activo/i)
    },
  )

  it('nombra la espera por lo que toca hacer', () => {
    render(<LoanStatusBadge status="APPROVED" />)
    expect(screen.getByText('Por firmar')).toBeInTheDocument()
  })
})
