import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * Abrir un prestamo costaba cuatro llamadas. Ahora el backend devuelve la
 * pantalla entera en una (GET /loans/:id/details), y lo que no puede perderse
 * es lo demas: no volver a pedir lo ya leido, no duplicar lo que ya viaja, y
 * tirar lo guardado en cuanto se cobra.
 */
vi.mock('@/features/request-loan/api/loanRepository', () => ({
  loanRepository: {
    getMyLoans: vi.fn(),
    getLoanDetails: vi.fn(),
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

const LOAN = { id: 'l1', status: 'ACTIVE' }
const PAYMENT = { id: 'p1', paidAt: '2026-12-21' }

const details = (over: Record<string, unknown> = {}) => ({
  loan: LOAN,
  balance: { pending: 63.08 },
  payments: [PAYMENT],
  installments: [{ id: 'c1' }],
  ...over,
})

const reset = () => {
  vi.clearAllMocks()
  useLoanStore.setState({
    detailsByLoan: {},
    paymentsByLoan: {},
    balanceByLoan: {},
    loans: [],
    isLoading: false,
  })
  repo.getLoanDetails.mockResolvedValue(details())
  repo.getLoanById.mockResolvedValue(LOAN)
  repo.getLoanBalance.mockResolvedValue({ pending: 63.08 })
  repo.getLoanPayments.mockResolvedValue([PAYMENT])
  repo.getSchedule.mockResolvedValue([{ id: 'c1' }])
  repo.getMyLoans.mockResolvedValue([LOAN])
}

describe('useLoanStore — una sola llamada por prestamo', () => {
  beforeEach(reset)

  it('abrir un prestamo es una peticion, no cuatro', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')

    expect(repo.getLoanDetails).toHaveBeenCalledTimes(1)
    expect(repo.getLoanById).not.toHaveBeenCalled()
    expect(repo.getLoanBalance).not.toHaveBeenCalled()
    expect(repo.getLoanPayments).not.toHaveBeenCalled()
    expect(repo.getSchedule).not.toHaveBeenCalled()
    expect(useLoanStore.getState().installments).toHaveLength(1)
  })

  it('si el backend desplegado aun no tiene el endpoint, se piden las piezas de antes', async () => {
    const notFound: Error & { status?: number } = new Error('Not Found')
    notFound.status = 404
    repo.getLoanDetails.mockRejectedValue(notFound)

    await useLoanStore.getState().loadLoanDetails('l1')

    expect(repo.getLoanById).toHaveBeenCalledTimes(1)
    expect(repo.getLoanBalance).toHaveBeenCalledTimes(1)
    expect(repo.getLoanPayments).toHaveBeenCalledTimes(1)
    expect(useLoanStore.getState().balance).toMatchObject({ pending: 63.08 })
  })

  it('un fallo que no es 404 no se disfraza de respaldo: se propaga', async () => {
    repo.getLoanDetails.mockRejectedValue(new Error('Network Error'))

    await expect(useLoanStore.getState().loadLoanDetails('l1')).rejects.toThrow('Network Error')

    expect(repo.getLoanById).not.toHaveBeenCalled()
  })
})

describe('useLoanStore — no volver a pedir lo que ya se tiene', () => {
  beforeEach(reset)

  it('el segundo vistazo al mismo prestamo no vuelve a la red', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    expect(repo.getLoanDetails).toHaveBeenCalledTimes(1)

    await useLoanStore.getState().loadLoanDetails('l1')

    expect(repo.getLoanDetails).toHaveBeenCalledTimes(1)
    expect(useLoanStore.getState().selectedLoan).toMatchObject({ id: 'l1' })
    expect(useLoanStore.getState().balance).toMatchObject({ pending: 63.08 })
  })

  it('tras cobrar se relee de verdad: el saldo guardado nunca sobrevive a un pago', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    repo.getLoanDetails.mockResolvedValue(details({ balance: { pending: 0 } }))

    await useLoanStore.getState().payLoan('l1', { amount: 63.08, method: 'BANK_TRANSFER' })

    expect(repo.getLoanDetails).toHaveBeenCalledTimes(2)
    expect(useLoanStore.getState().balance).toMatchObject({ pending: 0 })
  })

  it('el historial solo pregunta por los prestamos que faltan', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    // El detalle ya trajo los pagos de l1: no se vuelve a preguntar por el.
    expect(repo.getLoanPayments).not.toHaveBeenCalled()

    const byLoan = await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])

    expect(repo.getLoanPayments).toHaveBeenCalledTimes(1)
    expect(repo.getLoanPayments).toHaveBeenLastCalledWith('l2')
    expect(byLoan.l1).toHaveLength(1)
  })

  it('repetir el historial no vuelve a preguntar por ninguno', async () => {
    await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])
    expect(repo.getLoanPayments).toHaveBeenCalledTimes(2)

    await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])

    expect(repo.getLoanPayments).toHaveBeenCalledTimes(2)
  })

  it('un prestamo que falla no deja hueco: devuelve lista vacia y no rompe el resto', async () => {
    repo.getLoanPayments.mockRejectedValueOnce(new Error('Network Error'))

    const byLoan = await useLoanStore.getState().loadPaymentsForLoans(['l1', 'l2'])

    expect(byLoan.l1).toEqual([])
    expect(byLoan.l2).toHaveLength(1)
  })
})

describe('useLoanStore — dos peticiones a la vez son una sola', () => {
  beforeEach(reset)

  it('dos pantallas que abren el mismo prestamo a la vez lo piden una vez', async () => {
    await Promise.all([
      useLoanStore.getState().loadLoanDetails('l1'),
      useLoanStore.getState().loadLoanDetails('l1'),
    ])

    expect(repo.getLoanDetails).toHaveBeenCalledTimes(1)
    expect(useLoanStore.getState().selectedLoan).toMatchObject({ id: 'l1' })
  })

  it('una lectura forzada no se cuelga de la que ya viaja: tras cobrar hay que releer', async () => {
    const inFlight = useLoanStore.getState().loadLoanDetails('l1')
    const forced = useLoanStore.getState().loadLoanDetails('l1', { force: true })
    await Promise.all([inFlight, forced])

    expect(repo.getLoanDetails).toHaveBeenCalledTimes(2)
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
  beforeEach(reset)

  it('Pagos aprovecha el saldo que ya trajo el detalle', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')

    const balance = await useLoanStore.getState().loadBalanceFor('l1')

    expect(repo.getLoanBalance).not.toHaveBeenCalled()
    expect(balance).toMatchObject({ pending: 63.08 })
  })

  it('tras cobrar, el saldo guardado se tira y se vuelve a preguntar', async () => {
    await useLoanStore.getState().loadLoanDetails('l1')
    useLoanStore.getState().invalidateLoan('l1')
    repo.getLoanBalance.mockResolvedValue({ pending: 0 })

    const balance = await useLoanStore.getState().loadBalanceFor('l1')

    expect(balance).toMatchObject({ pending: 0 })
  })

  it('dos pantallas pidiendo la lista a la vez la piden una sola vez', async () => {
    await Promise.all([
      useLoanStore.getState().loadMyLoans(),
      useLoanStore.getState().loadMyLoans(),
    ])

    expect(repo.getMyLoans).toHaveBeenCalledTimes(1)
  })
})
