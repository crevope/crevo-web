import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * Abrir un prestamo costaba cuatro llamadas, y pasar al apartado de Pagos
 * volvia a pedir el mismo saldo y el mismo historial segundos despues. El
 * historial, ademas, preguntaba prestamo por prestamo cada vez que se abria,
 * asi que el gasto crecia con la cartera del cliente.
 */
vi.mock('@/features/request-loan/api/loanRepository', () => ({
  loanRepository: {
    getMyLoans: vi.fn(),
    getLoanById: vi.fn(),
    getLoanBalance: vi.fn(),
    getLoanPayments: vi.fn(),
    getSchedule: vi.fn(),
    payLoan: vi.fn(),
  },
}))

const { loanRepository } = await import('@/features/request-loan/api/loanRepository')
const { useLoanStore } = await import('@/features/request-loan/model/useLoanStore')

type Mock = ReturnType<typeof vi.fn>
const repo = loanRepository as unknown as Record<string, Mock>

const PRESTAMO = { id: 'l1', status: 'ACTIVE' }

describe('useLoanStore — no volver a pedir lo que ya se tiene', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useLoanStore.setState({
      detailsByLoan: {},
      paymentsByLoan: {},
      balanceByLoan: {},
      loans: [],
      isLoading: false,
    })
    repo.getLoanById.mockResolvedValue(PRESTAMO)
    repo.getLoanBalance.mockResolvedValue({ pending: 63.08 })
    repo.getLoanPayments.mockResolvedValue([{ id: 'p1', paidAt: '2026-12-21' }])
    repo.getSchedule.mockResolvedValue([{ id: 'c1' }])
    repo.getMyLoans.mockResolvedValue([PRESTAMO])
  })

  it('el segundo vistazo al mismo prestamo no vuelve a la red', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    expect(repo.getLoanById).toHaveBeenCalledTimes(1)

    await useLoanStore.getState().loadLoanDetails('l1')

    expect(repo.getLoanById).toHaveBeenCalledTimes(1)
    expect(useLoanStore.getState().selectedLoan).toMatchObject({ id: 'l1' })
    expect(useLoanStore.getState().balance).toMatchObject({ pending: 63.08 })
  })

  it('tras cobrar se relee de verdad: el saldo guardado nunca sobrevive a un pago', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    repo.getLoanBalance.mockResolvedValue({ pending: 0 })

    await useLoanStore.getState().payLoan('l1', { amount: 63.08, method: 'BANK_TRANSFER' })

    expect(repo.getLoanById).toHaveBeenCalledTimes(2)
    expect(useLoanStore.getState().balance).toMatchObject({ pending: 0 })
  })

  it('el historial solo pregunta por los prestamos que faltan', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    expect(repo.getLoanPayments).toHaveBeenCalledTimes(1)

    const porPrestamo = await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])

    // l1 ya estaba leido: solo se pregunta por l2.
    expect(repo.getLoanPayments).toHaveBeenCalledTimes(2)
    expect(repo.getLoanPayments).toHaveBeenLastCalledWith('l2')
    expect(porPrestamo.l1).toHaveLength(1)
  })

  it('repetir el historial no vuelve a preguntar por ninguno', async () => {
    await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])
    expect(repo.getLoanPayments).toHaveBeenCalledTimes(2)

    await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])

    expect(repo.getLoanPayments).toHaveBeenCalledTimes(2)
  })

  it('un prestamo que falla no deja hueco: devuelve lista vacia y no rompe el resto', async () => {
    repo.getLoanPayments.mockRejectedValueOnce(new Error('Network Error'))

    const porPrestamo = await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])

    expect(porPrestamo.l1).toEqual([])
    expect(porPrestamo.l2).toHaveLength(1)
  })
})

describe('useLoanStore — dos peticiones a la vez son una sola', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useLoanStore.setState({
      detailsByLoan: {},
      paymentsByLoan: {},
      balanceByLoan: {},
      loans: [],
      isLoading: false,
    })
    repo.getLoanById.mockResolvedValue(PRESTAMO)
    repo.getLoanBalance.mockResolvedValue({ pending: 63.08 })
    repo.getLoanPayments.mockResolvedValue([{ id: 'p1', paidAt: '2026-12-21' }])
    repo.getSchedule.mockResolvedValue([{ id: 'c1' }])
  })

  it('dos pantallas que abren el mismo prestamo a la vez lo piden una vez', async () => {
    await Promise.all([
      useLoanStore.getState().loadLoanDetails('l1'),
      useLoanStore.getState().loadLoanDetails('l1'),
    ])

    expect(repo.getLoanById).toHaveBeenCalledTimes(1)
    expect(useLoanStore.getState().selectedLoan).toMatchObject({ id: 'l1' })
  })

  it('una lectura forzada no se cuelga de la que ya viaja: tras cobrar hay que releer', async () => {
    const enVuelo = useLoanStore.getState().loadLoanDetails('l1')
    const forzada = useLoanStore.getState().loadLoanDetails('l1', { force: true })
    await Promise.all([enVuelo, forzada])

    expect(repo.getLoanById).toHaveBeenCalledTimes(2)
  })

  it('el historial tampoco duplica cuando se pide dos veces seguidas', async () => {
    await Promise.all([
      useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2']),
      useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2']),
    ])

    expect(repo.getLoanPayments).toHaveBeenCalledTimes(2)
  })
})

describe('useLoanStore — el saldo tambien se reutiliza', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useLoanStore.setState({
      detailsByLoan: {},
      paymentsByLoan: {},
      balanceByLoan: {},
      loans: [],
      isLoading: false,
    })
    repo.getLoanById.mockResolvedValue(PRESTAMO)
    repo.getLoanBalance.mockResolvedValue({ pending: 63.08 })
    repo.getLoanPayments.mockResolvedValue([{ id: 'p1', paidAt: '2026-12-21' }])
    repo.getSchedule.mockResolvedValue([{ id: 'c1' }])
    repo.getMyLoans.mockResolvedValue([PRESTAMO])
  })

  it('Pagos aprovecha el saldo que ya trajo el detalle', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    expect(repo.getLoanBalance).toHaveBeenCalledTimes(1)

    const saldo = await useLoanStore.getState().loadBalanceFor('l1')

    expect(repo.getLoanBalance).toHaveBeenCalledTimes(1)
    expect(saldo).toMatchObject({ pending: 63.08 })
  })

  it('tras cobrar, el saldo guardado se tira y se vuelve a preguntar', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    useLoanStore.getState().invalidateLoan('l1')
    repo.getLoanBalance.mockResolvedValue({ pending: 0 })

    const saldo = await useLoanStore.getState().loadBalanceFor('l1')

    expect(saldo).toMatchObject({ pending: 0 })
  })

  it('dos pantallas pidiendo la lista a la vez la piden una sola vez', async () => {
    await Promise.all([
      useLoanStore.getState().loadMyLoans(),
      useLoanStore.getState().loadMyLoans(),
    ])

    expect(repo.getMyLoans).toHaveBeenCalledTimes(1)
  })
})
