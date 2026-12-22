import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoadError } from '@/shared/ui/LoadError'

describe('LoadError', () => {
  it('no afirma nada sobre el dinero del cliente', () => {
    render(<LoadError />)

    // Lo que dice.
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/el problema es nuestro/i)).toBeInTheDocument()

    // Y lo que NO: nada que suene a que la cuenta esta vacia o se perdio algo.
    expect(screen.queryByText(/no tienes/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/sin evaluación/i)).not.toBeInTheDocument()
  })

  it('acepta textos propios de cada pantalla', () => {
    render(
      <LoadError
        title="No pudimos cargar tus préstamos"
        description="Si tienes una cuota por pagar, sigue ahí."
      />,
    )

    expect(screen.getByText('No pudimos cargar tus préstamos')).toBeInTheDocument()
    expect(screen.getByText(/sigue ahí/i)).toBeInTheDocument()
  })

  it('sin onRetry no ofrece un boton que no hace nada', () => {
    render(<LoadError />)

    expect(screen.queryByRole('button', { name: /reintentar/i })).not.toBeInTheDocument()
  })

  it('con onRetry, reintenta', async () => {
    const onRetry = vi.fn()
    render(<LoadError onRetry={onRetry} />)

    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
