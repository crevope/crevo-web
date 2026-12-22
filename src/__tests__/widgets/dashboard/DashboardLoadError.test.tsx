import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DashboardLoadError } from '@/widgets/dashboard'

/**
 * Cuando el backend no responde, la lista de prestamos llega vacia y la
 * pantalla concluia que el cliente es nuevo: le ofrecia verificar su
 * identidad y pedir su primer prestamo teniendo uno activo. Este aviso
 * ocupa ese sitio, y lo que no debe hacer es tan importante como lo que
 * dice: no afirmar nada sobre la cuenta.
 */
describe('DashboardLoadError', () => {
  it('dice que el fallo es nuestro y que la cuenta sigue igual', () => {
    render(<DashboardLoadError onRetry={() => {}} />)
    expect(screen.getByText(/No pudimos cargar tu información/i)).toBeInTheDocument()
    expect(screen.getByText(/El problema es nuestro, no de tu cuenta/i)).toBeInTheDocument()
  })

  it('no sugiere verificar identidad ni pedir un primer prestamo', () => {
    render(<DashboardLoadError onRetry={() => {}} />)
    expect(screen.queryByText(/verifica tu identidad/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/primer préstamo/i)).not.toBeInTheDocument()
  })

  it('deja reintentar la carga', async () => {
    const onRetry = vi.fn()
    render(<DashboardLoadError onRetry={onRetry} />)
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('se anuncia como aviso para quien usa lector de pantalla', () => {
    render(<DashboardLoadError onRetry={() => {}} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
