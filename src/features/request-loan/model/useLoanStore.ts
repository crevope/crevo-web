import { create } from 'zustand'
import { loanRepository } from '../api/loanRepository'
import type {
  Loan,
  LoanBalance,
  Payment,
  Installment,
  EarlyPayoffQuote,
  LoanDetails,
} from '@/entities/loan'

/** Ventana en la que un detalle ya leido se reutiliza sin volver a la red.
 *  Es dinero: corta a proposito, y cualquier cobro la invalida al instante. */
const TTL_MS = 30_000

/** Lecturas ya lanzadas y aun sin respuesta. La cache no basta para esto:
 *  dos componentes que piden a la vez salen antes de que la primera llegue,
 *  y sin esto se duplicaba cada llamada de la pantalla. Van fuera del estado
 *  porque son promesas en vuelo, no datos que se pinten. */
/** Estados en los que el prestamo ya tiene cuotas que mostrar. */
const WITH_SCHEDULE = ['ACTIVE', 'OVERDUE', 'DISBURSED', 'PAID']

/** El backend devuelve la pantalla entera en una llamada. Si el desplegado
 *  todavia no la tiene (404), se pide pieza a pieza como antes: asi un portal
 *  nuevo contra un backend viejo sigue pintando el prestamo. */
const fetchLoanDetails = async (loanId: string): Promise<LoanDetails> => {
  try {
    return await loanRepository.getLoanDetails(loanId)
  } catch (err) {
    if ((err as { status?: number }).status !== 404) throw err
    const [loan, balance, payments] = await Promise.all([
      loanRepository.getLoanById(loanId),
      loanRepository.getLoanBalance(loanId),
      loanRepository.getLoanPayments(loanId),
    ])
    const installments = WITH_SCHEDULE.includes(loan.status)
      ? await loanRepository.getSchedule(loanId).catch(() => [])
      : []
    return { loan, balance, payments, installments }
  }
}

const detailsInFlight = new Map<string, Promise<void>>()
const paymentsInFlight = new Map<string, Promise<Payment[]>>()
const balancesInFlight = new Map<string, Promise<LoanBalance | null>>()
let listInFlight: Promise<void> | null = null

interface CachedLoanDetails {
  loan: Loan
  balance: LoanBalance | null
  payments: Payment[]
  installments: Installment[]
  at: number
}

interface LoanState {
  loans: Loan[]
  activeLoan: Loan | null
  selectedLoan: Loan | null
  balance: LoanBalance | null
  payments: Payment[]
  installments: Installment[]
  earlyPayoffQuote: EarlyPayoffQuote | null
  isLoading: boolean
  /** La ultima lectura de prestamos fallo. Sin esto, una lista vacia significa
   *  a la vez "no tiene prestamos" y "no pudimos preguntarlo", y las pantallas
   *  eligen la primera: le dicen a quien debe dinero que no debe nada. */
  loadFailed: boolean
  /** Lo ya leido de cada prestamo. Sin esto, ir del detalle a Pagos volvia a
   *  pedir el mismo saldo y el mismo historial segundos despues. */
  detailsByLoan: Record<string, CachedLoanDetails>
  paymentsByLoan: Record<string, { data: Payment[]; at: number }>
  balanceByLoan: Record<string, { data: LoanBalance | null; at: number }>
  loadMyLoans: () => Promise<void>
  /** Saldo de un prestamo reutilizando lo ya leido. */
  loadBalanceFor: (loanId: string) => Promise<LoanBalance | null>
  loadLoanDetails: (loanId: string, options?: { force?: boolean }) => Promise<void>
  /** Pagos de varios prestamos de una vez, pidiendo solo los que faltan. */
  loadPaymentsForLoans: (loanIds: string[]) => Promise<Record<string, Payment[]>>
  /** Olvida lo guardado de un prestamo: obligatorio tras cobrar o firmar. */
  invalidateLoan: (loanId: string) => void
  loadEarlyPayoffQuote: (loanId: string) => Promise<void>
  requestLoan: (dto: {
    amount: number
    productType: string
    paymentFrequency: string
    numInstallments: number
    bankAccountId?: string
  }) => Promise<Loan>
  signLoan: (loanId: string, otp: string) => Promise<void>
  payLoan: (
    loanId: string,
    dto: { amount: number; method: string; reference?: string },
  ) => Promise<void>
  partialPayLoan: (
    loanId: string,
    dto: { amount: number; method: string; reference?: string },
  ) => Promise<void>
  earlyPayoff: (loanId: string, dto: { method: string; reference?: string }) => Promise<void>
}

export const useLoanStore = create<LoanState>((set, get) => ({
  loans: [],
  activeLoan: null,
  selectedLoan: null,
  balance: null,
  payments: [],
  installments: [],
  earlyPayoffQuote: null,
  isLoading: false,
  loadFailed: false,
  detailsByLoan: {},
  paymentsByLoan: {},
  balanceByLoan: {},

  loadMyLoans: async () => {
    // Varias pantallas la piden al montar y salian dos listas identicas.
    if (listInFlight) return listInFlight
    listInFlight = (async () => {
      set({ isLoading: true })
      try {
        const loans = await loanRepository.getMyLoans()
        const activeLoan =
          loans.find((l) => ['APPROVED', 'SIGNED', 'ACTIVE', 'OVERDUE'].includes(l.status)) ?? null
        set({ loans, activeLoan, loadFailed: false })
      } catch (err) {
        set({ loadFailed: true })
        throw err // quien espera el rechazo lo sigue recibiendo
      } finally {
        set({ isLoading: false })
      }
    })()
    try {
      await listInFlight
    } finally {
      listInFlight = null
    }
  },

  loadBalanceFor: async (loanId) => {
    const cached = get().balanceByLoan[loanId]
    if (cached && Date.now() - cached.at < TTL_MS) return cached.data
    let request = balancesInFlight.get(loanId)
    if (!request) {
      request = loanRepository.getLoanBalance(loanId).catch(() => null)
      balancesInFlight.set(loanId, request)
      void request.finally(() => balancesInFlight.delete(loanId))
    }
    const data = await request
    set((state) => ({
      balanceByLoan: { ...state.balanceByLoan, [loanId]: { data, at: Date.now() } },
    }))
    return data
  },

  loadLoanDetails: async (loanId, options) => {
    const cached = get().detailsByLoan[loanId]
    if (!options?.force && cached && Date.now() - cached.at < TTL_MS) {
      set({
        selectedLoan: cached.loan,
        balance: cached.balance,
        payments: cached.payments,
        installments: cached.installments,
      })
      return
    }
    // Una lectura forzada nunca se cuelga de otra en vuelo: la que viaja pudo
    // salir antes del cobro y traeria el saldo de antes de pagar.
    if (!options?.force) {
      const inFlight = detailsInFlight.get(loanId)
      if (inFlight) return inFlight
    }
    const request = (async () => {
      set({ isLoading: true })
      try {
        const { loan, balance, payments, installments } = await fetchLoanDetails(loanId)
        const at = Date.now()
        set((state) => ({
          selectedLoan: loan,
          balance,
          payments,
          installments,
          detailsByLoan: {
            ...state.detailsByLoan,
            [loanId]: { loan, balance, payments, installments, at },
          },
          paymentsByLoan: { ...state.paymentsByLoan, [loanId]: { data: payments, at } },
          balanceByLoan: { ...state.balanceByLoan, [loanId]: { data: balance, at } },
        }))
      } finally {
        set({ isLoading: false })
      }
    })()
    detailsInFlight.set(loanId, request)
    try {
      await request
    } finally {
      detailsInFlight.delete(loanId)
    }
  },

  loadPaymentsForLoans: async (loanIds) => {
    const now = Date.now()
    const cachedPayments = get().paymentsByLoan
    // Una peticion por prestamo solo para los que no tenemos frescos: antes
    // se pedian todos cada vez, asi que el gasto crecia con la cartera.
    const missing = loanIds.filter((id) => {
      const entry = cachedPayments[id]
      return !entry || now - entry.at >= TTL_MS
    })
    const fetched = await Promise.all(
      missing.map(async (id) => {
        // Si ya hay una lectura de este prestamo viajando, nos colgamos de ella.
        let request = paymentsInFlight.get(id)
        if (!request) {
          request = loanRepository.getLoanPayments(id).catch(() => [] as Payment[])
          paymentsInFlight.set(id, request)
          void request.finally(() => paymentsInFlight.delete(id))
        }
        return [id, await request] as const
      }),
    )
    if (fetched.length > 0) {
      set((state) => {
        const nextCache = { ...state.paymentsByLoan }
        for (const [id, data] of fetched) nextCache[id] = { data, at: Date.now() }
        return { paymentsByLoan: nextCache }
      })
    }
    const current = get().paymentsByLoan
    return Object.fromEntries(loanIds.map((id) => [id, current[id]?.data ?? []]))
  },

  invalidateLoan: (loanId) => {
    set((state) => {
      const nextDetails = { ...state.detailsByLoan }
      const nextPaymentsCache = { ...state.paymentsByLoan }
      const nextBalances = { ...state.balanceByLoan }
      delete nextDetails[loanId]
      delete nextPaymentsCache[loanId]
      delete nextBalances[loanId]
      return {
        detailsByLoan: nextDetails,
        paymentsByLoan: nextPaymentsCache,
        balanceByLoan: nextBalances,
      }
    })
  },

  loadEarlyPayoffQuote: async (loanId) => {
    try {
      const quote = await loanRepository.getEarlyPayoffQuote(loanId)
      set({ earlyPayoffQuote: quote })
    } catch {
      set({ earlyPayoffQuote: null })
    }
  },

  requestLoan: async (dto: {
    amount: number
    productType: string
    paymentFrequency: string
    numInstallments: number
    bankAccountId?: string
  }) => {
    const loan = await loanRepository.requestLoan(dto)
    await get().loadMyLoans()
    return loan
  },

  signLoan: async (loanId, otp) => {
    await loanRepository.signLoan(loanId, otp)
    get().invalidateLoan(loanId)
    await get().loadMyLoans()
  },

  payLoan: async (loanId, dto) => {
    await loanRepository.payLoan(loanId, dto)
    get().invalidateLoan(loanId)
    await get().loadLoanDetails(loanId, { force: true })
    await get().loadMyLoans()
  },

  partialPayLoan: async (loanId, dto) => {
    await loanRepository.partialPayment(loanId, dto)
    get().invalidateLoan(loanId)
    await get().loadLoanDetails(loanId, { force: true })
    await get().loadMyLoans()
  },

  earlyPayoff: async (loanId, dto) => {
    await loanRepository.earlyPayoff({ loanId, ...dto })
    set({ earlyPayoffQuote: null })
    get().invalidateLoan(loanId)
    await get().loadLoanDetails(loanId, { force: true })
    await get().loadMyLoans()
  },
}))
