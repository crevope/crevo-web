import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * La raiz del problema que se veia en tres pantallas: una lista de prestamos
 * vacia significaba a la vez "no tiene" y "no pudimos preguntarlo", y el
 * portal elegia siempre la primera. A quien debe una cuota, Pagos le decia
 * que no tenia nada que pagar.
 */
vi.mock('@/features/request-loan/api/loanRepository', () => ({
  loanRepository: { getMyLoans: vi.fn() },
}))

const { loanRepository } = await import('@/features/request-loan/api/loanRepository')
const { useLoanStore } = await import('@/features/request-loan/model/useLoanStore')

const repo = loanRepository as unknown as { getMyLoans: ReturnType<typeof vi.fn> }

describe('useLoanStore — distinguir "no hay" de "no se pudo"', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useLoanStore.setState({ loans: [], activeLoan: null, loadFailed: false, isLoading: false })
  })

  it('una cuenta sin prestamos no marca fallo', async () => {
    repo.getMyLoans.mockResolvedValue([])

    await useLoanStore.getState().loadMyLoans()

    expect(useLoanStore.getState().loans).toEqual([])
    expect(useLoanStore.getState().loadFailed).toBe(false)
  })

  it('un fallo de red si lo marca, y no deja la lista vacia pasar por vacia de verdad', async () => {
    repo.getMyLoans.mockRejectedValue(new Error('Network Error'))

    await expect(useLoanStore.getState().loadMyLoans()).rejects.toThrow('Network Error')

    expect(useLoanStore.getState().loadFailed).toBe(true)
    // El rechazo se sigue propagando: quien lo esperaba no se queda sin el.
  })

  it('una lectura buena despues de un fallo limpia la marca', async () => {
    repo.getMyLoans.mockRejectedValueOnce(new Error('Network Error'))
    await expect(useLoanStore.getState().loadMyLoans()).rejects.toThrow()
    expect(useLoanStore.getState().loadFailed).toBe(true)

    repo.getMyLoans.mockResolvedValue([{ id: 'l1', status: 'ACTIVE' }])
    await useLoanStore.getState().loadMyLoans()

    expect(useLoanStore.getState().loadFailed).toBe(false)
    expect(useLoanStore.getState().activeLoan).toMatchObject({ id: 'l1' })
  })

  it('deja de cargar tambien cuando falla', async () => {
    repo.getMyLoans.mockRejectedValue(new Error('boom'))

    await expect(useLoanStore.getState().loadMyLoans()).rejects.toThrow()

    expect(useLoanStore.getState().isLoading).toBe(false)
  })
})
