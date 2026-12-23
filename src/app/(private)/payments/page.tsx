'use client'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/shared/ui'
import { portalCardCls } from '@/shared/ui'
import { useEffect, useMemo, useState } from 'react'
import { LoadError } from '@/shared/ui/LoadError'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Bell,
  CreditCard,
  History,
  Receipt,
  X,
  Check,
  Clock,
  FileDown,
  FolderOpen,
  Zap,
  TriangleAlert,
  CircleAlert,
  Loader2,
  Lock,
  ShieldCheck,
  Download,
} from 'lucide-react'
import {
  loanRepository,
  useLoanStore,
  usePaymentCheckout,
  EarlyPayoffCard,
  PaymentMethodSelector,
} from '@/features/request-loan'
import { formatCurrency, formatDate, formatDateTime, loanRef } from '@/shared/lib/utils'
import {
  canPay,
  type Loan,
  type LoanBalance,
  type EarlyPayoffQuote,
  type Payment,
  resolveInstallmentDue,
} from '@/entities/loan'
import { Skeleton } from '@/shared/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Input } from '@/shared/ui/input'
import { Button } from '@/shared/ui/button'

type PageTab = 'pay' | 'history'

const METHOD_LABELS: Record<string, string> = {
  CARD: 'Tarjeta',
  TRANSFER: 'Transferencia',
  YAPE: 'Yape',
  PLIN: 'Plin',
  BBVA: 'BBVA',
  CASH: 'Efectivo',
}

interface HistoryEntry {
  payment: Payment
  loanRef: string
  loanId: string
}

type AmountType = 'full' | 'custom'

const cardCls = portalCardCls

export default function PaymentsPage() {
  const { loans, isLoading, loadFailed, loadMyLoans, loadPaymentsForLoans, loadBalanceFor } =
    useLoanStore()

  const [pageTab, setPageTab] = useState<PageTab>('pay')
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null)
  const [amountType, setAmountType] = useState<AmountType>('full')
  const [customAmount, setCustomAmount] = useState('')
  const [balance, setBalance] = useState<LoanBalance | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [earlyPayoffQuote, setEarlyPayoffQuote] = useState<EarlyPayoffQuote | null>(null)
  const [isLoadingBalance, setIsLoadingBalance] = useState(true)
  const { pay, isProcessing, error } = usePaymentCheckout()

  // History tab state
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyLoanFilter, setHistoryLoanFilter] = useState<string>('all')

  useEffect(() => {
    // El rechazo se traga aqui a proposito: el store ya guarda loadFailed y
    // la pantalla lo pinta. Sin el catch, ademas, quedaria sin manejar.
    loadMyLoans().catch(() => {})
  }, [loadMyLoans])

  const payableLoans = loans.filter(canPay)

  useEffect(() => {
    if (payableLoans.length > 0 && !selectedLoanId) {
      setSelectedLoanId(payableLoans[0].id)
    }
  }, [payableLoans, selectedLoanId])

  // El historial reune los pagos de todos los prestamos. La lectura la hace el
  // store, que reutiliza lo que ya tiene: antes se pedia uno por uno cada vez
  // que se abria la pestana, asi que el gasto crecia con la cartera.
  const loanIds = useMemo(() => loans.map((l) => l.id), [loans])
  // La clave, y no el array, es la dependencia: el store devuelve una lista
  // nueva en cada lectura y el efecto se repetia sin que cambiara nada.
  const loanIdsKey = loanIds.join(',')

  useEffect(() => {
    if (pageTab !== 'history' || loanIds.length === 0) return
    let active = true
    setHistoryLoading(true)
    loadPaymentsForLoans(loanIds)
      .then((byLoan) => {
        if (!active) return
        const all = loanIds
          .flatMap((id) =>
            (byLoan[id] ?? []).map((p) => ({ payment: p, loanRef: loanRef(id), loanId: id })),
          )
          .sort(
            (a, b) => new Date(b.payment.paidAt).getTime() - new Date(a.payment.paidAt).getTime(),
          )
        setHistoryEntries(all)
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageTab, loanIdsKey, loadPaymentsForLoans])

  // Carga balance/pagos/quote del préstamo seleccionado. Flag de cancelación:
  // si cambian de préstamo antes de que resuelva, se descarta la respuesta
  // vieja para no mezclar el monto de un préstamo con otro (race de red).
  useEffect(() => {
    if (!selectedLoanId) {
      setIsLoadingBalance(false)
      return
    }
    let active = true
    setIsLoadingBalance(true)
    // Saldo e historial salen del store, que reutiliza lo leido en el detalle
    // del prestamo. La cotizacion de pago anticipado si se pide siempre: es
    // una oferta con fecha y no debe servirse de ayer.
    Promise.all([
      loadBalanceFor(selectedLoanId),
      loadPaymentsForLoans([selectedLoanId]),
      loanRepository.getEarlyPayoffQuote(selectedLoanId).catch(() => null),
    ])
      .then(([bal, byLoan, quote]) => {
        if (!active) return
        setBalance(bal)
        setPayments(byLoan[selectedLoanId] ?? [])
        setEarlyPayoffQuote(quote)
      })
      .catch(() => {
        if (!active) return
        setBalance(null)
        setPayments([])
        setEarlyPayoffQuote(null)
      })
      .finally(() => {
        if (active) setIsLoadingBalance(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLoanId])

  const selectedLoan = loans.find((l) => l.id === selectedLoanId) ?? null

  // Lo que se cobra lo decide el backend: tras un abono parcial, el pendiente
  // de la cuota no es ni la cuota entera ni el saldo del prestamo. El respaldo
  // solo cubre un backend aun sin desplegar.
  const installmentDue = resolveInstallmentDue(balance, selectedLoan?.installmentAmount)

  const paymentAmount = amountType === 'full' ? installmentDue.due : parseFloat(customAmount) || 0

  // "Otro monto": mínimo S/50, igual que /pay. Enforzado en el botón de pago.
  const isCustomTooLow = amountType === 'custom' && paymentAmount < 50

  const handleSubmit = () => {
    if (!selectedLoanId) return
    pay(selectedLoanId, paymentAmount, 'regular')
  }

  const filteredHistory =
    historyLoanFilter === 'all'
      ? historyEntries
      : historyEntries.filter((e) => e.loanId === historyLoanFilter)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-primary dark:text-white mb-1">Pagos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Realiza tus pagos y consulta tu historial de transacciones.
          </p>
        </div>
        <Link
          href="/notifications"
          className="w-9 h-9 rounded-lg bg-white dark:bg-brand-card border border-brand-border flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Page tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-white/5 p-1 rounded-xl w-fit">
        {[
          { id: 'pay' as PageTab, label: 'Realizar Pago', icon: CreditCard },
          { id: 'history' as PageTab, label: 'Historial', icon: History },
        ].map((tab) => {
          const TabIcon = tab.icon
          return (
            <Button
              variant="control"
              size="content"
              key={tab.id}
              onClick={() => setPageTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                pageTab === tab.id
                  ? 'bg-white dark:bg-brand-card text-brand-primary dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <TabIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {tab.label}
            </Button>
          )
        })}
      </div>

      {/* ── History tab ───────────────────────────────────────────────── */}
      {pageTab === 'history' && (
        <div className={`${cardCls}`}>
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-brand-border">
            <h2 className="text-base font-semibold text-brand-primary dark:text-white">
              Historial de Transacciones
            </h2>
            {loans.length > 1 && (
              <Select
                value={historyLoanFilter}
                onValueChange={(v) => setHistoryLoanFilter(v ?? 'all')}
              >
                <SelectTrigger className="w-52 text-sm">
                  <SelectValue>
                    {historyLoanFilter === 'all'
                      ? 'Todos los préstamos'
                      : `Préstamo #${loanRef(historyLoanFilter)}`}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los préstamos</SelectItem>
                  {loans.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      Préstamo #{loanRef(l.id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {historyLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4 py-3">
                  <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-4">
                <Receipt className="h-6 w-6 text-gray-400" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Sin transacciones registradas
              </p>
              <p className="text-xs text-brand-text-muted mt-1">
                Los pagos que realices aparecerán aquí.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="w-full text-sm">
                <TableHeader>
                  <TableRow className="border-b border-brand-border hover:bg-transparent">
                    <TableHead className="h-auto px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Fecha
                    </TableHead>
                    <TableHead className="h-auto px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Referencia
                    </TableHead>
                    <TableHead className="h-auto px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Préstamo
                    </TableHead>
                    <TableHead className="h-auto px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Método
                    </TableHead>
                    <TableHead className="h-auto px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Estado
                    </TableHead>
                    <TableHead className="h-auto px-5 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">
                      Monto
                    </TableHead>
                    <TableHead className="h-auto px-5 py-3" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory.map(({ payment: p, loanRef: ref }) => {
                    const isOk = p.status === 'CONFIRMED'
                    const isFailed = p.status === 'FAILED'
                    return (
                      <TableRow
                        key={p.id}
                        className="border-b border-brand-border last:border-0 hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors"
                      >
                        <TableCell className="px-5 py-3.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                          {formatDateTime(p.paidAt)}
                        </TableCell>
                        <TableCell className="px-5 py-3.5 font-mono text-xs text-gray-500 dark:text-gray-400">
                          {p.reference ? `#${p.reference.slice(0, 10)}` : `#${loanRef(p.id)}`}
                        </TableCell>
                        <TableCell className="px-5 py-3.5">
                          <Link
                            href={`/loans/${p.loanId}`}
                            className="text-brand-primary dark:text-brand-secondary hover:underline text-xs font-medium"
                          >
                            #{ref}
                          </Link>
                        </TableCell>
                        <TableCell className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
                            {METHOD_LABELS[p.method] ?? p.method}
                          </span>
                        </TableCell>
                        <TableCell className="px-5 py-3.5">
                          {isFailed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              Fallido
                            </span>
                          ) : isOk ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Exitoso
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded-full">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              Pendiente
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-5 py-3.5 text-right">
                          <span
                            className={`font-semibold ${isFailed ? 'text-red-500 dark:text-red-400 line-through' : 'text-brand-primary dark:text-white'}`}
                          >
                            {formatCurrency(p.amount)}
                          </span>
                        </TableCell>
                        <TableCell className="px-5 py-3.5 text-right">
                          {isOk && (
                            <Button
                              variant="ghost"
                              size="content"
                              onClick={() =>
                                loanRepository
                                  .downloadReceipt(p.id)
                                  .catch(() => toast.error('No se pudo descargar el comprobante'))
                              }
                              title="Descargar comprobante PDF"
                              className="transition-colors"
                            >
                              <FileDown className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>

              {/* Summary row */}
              {filteredHistory.length > 0 && (
                <div className="px-5 py-3 bg-gray-50 dark:bg-brand-surface border-t border-brand-border flex justify-between items-center">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {filteredHistory.length} transacción{filteredHistory.length !== 1 ? 'es' : ''}
                    {' · '}
                    {filteredHistory.filter((e) => e.payment.status === 'CONFIRMED').length}{' '}
                    exitosas
                  </span>
                  <span className="text-sm font-bold text-brand-primary dark:text-white">
                    Total pagado:{' '}
                    {formatCurrency(
                      filteredHistory
                        .filter((e) => e.payment.status === 'CONFIRMED')
                        .reduce((sum, e) => sum + e.payment.amount, 0),
                    )}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Pay tab ───────────────────────────────────────────────────── */}
      {pageTab === 'pay' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left column (steps) ── */}
          <div className="lg:col-span-2 space-y-5">
            {/* Step 1 – Select loan */}
            <section className={`${cardCls} p-5`}>
              <h2 className="text-sm font-semibold text-brand-primary dark:text-white flex items-center gap-2.5 mb-4">
                <span className="w-5 h-5 rounded-full bg-brand-primary/10 dark:bg-brand-secondary/20 text-brand-primary dark:text-brand-secondary flex items-center justify-center text-[10px] font-semibold shrink-0">
                  1
                </span>
                Seleccionar Préstamo
              </h2>

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg border border-brand-border flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-9 h-9 rounded-lg shrink-0" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-3 w-36" />
                        </div>
                      </div>
                      <div className="space-y-2 text-right">
                        <Skeleton className="h-3 w-16 ml-auto" />
                        <Skeleton className="h-4 w-20 ml-auto" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadFailed ? (
                /* Antes de este caso, un fallo de red se leia como "no debes
                   nada": a quien tiene una cuota viva eso le cuesta una mora. */
                <LoadError
                  title="No pudimos cargar tus préstamos"
                  description="El problema es nuestro. Si tienes una cuota por pagar, sigue ahí: vuelve a intentarlo en un momento."
                  onRetry={() => {
                    loadMyLoans().catch(() => {})
                  }}
                />
              ) : payableLoans.length === 0 ? (
                <div className="text-center py-8">
                  <FolderOpen
                    className="h-10 w-10 text-gray-300 dark:text-gray-600 mb-3"
                    aria-hidden="true"
                  />
                  <p className="text-gray-500 dark:text-gray-400">
                    No tienes préstamos activos para pagar.
                  </p>
                  <Link
                    href="/request-loan"
                    className="mt-4 inline-block text-sm font-medium text-brand-primary dark:text-brand-secondary underline"
                  >
                    Solicitar un préstamo
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {payableLoans.map((loan: Loan) => (
                    <label key={loan.id} className="cursor-pointer block">
                      <input
                        type="radio"
                        name="loan-selection"
                        className="sr-only peer"
                        checked={selectedLoanId === loan.id}
                        onChange={() => {
                          setSelectedLoanId(loan.id)
                          setAmountType('full')
                          setCustomAmount('')
                        }}
                      />
                      <div
                        className={`p-4 rounded-lg border-2 transition-all flex items-center justify-between
                      ${
                        selectedLoanId === loan.id
                          ? 'border-brand-primary dark:border-brand-secondary bg-brand-primary/5 dark:bg-brand-secondary/5'
                          : 'border-brand-border bg-white dark:bg-brand-surface hover:bg-gray-50 dark:hover:bg-brand-border/30'
                      }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-brand-accent/15 text-brand-accent flex items-center justify-center shrink-0">
                            <Zap className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div>
                            <h3 className="text-brand-primary dark:text-white font-medium">
                              Préstamo Crevo
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Ref: #{loanRef(loan.id)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Cuota</p>
                            <p className="text-brand-primary dark:text-white font-bold">
                              {formatCurrency(loan.installmentAmount)}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                          ${
                            selectedLoanId === loan.id
                              ? 'border-brand-primary dark:border-brand-secondary'
                              : 'border-gray-300 dark:border-gray-500'
                          }`}
                          >
                            {selectedLoanId === loan.id && (
                              <div className="w-2.5 h-2.5 rounded-full bg-brand-primary dark:bg-brand-secondary" />
                            )}
                          </div>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </section>

            {/* Step 2 – Amount */}
            <section className={`${cardCls} p-5`}>
              <h2 className="text-sm font-semibold text-brand-primary dark:text-white flex items-center gap-2.5 mb-4">
                <span className="w-5 h-5 rounded-full bg-brand-primary/10 dark:bg-brand-secondary/20 text-brand-primary dark:text-brand-secondary flex items-center justify-center text-[10px] font-semibold shrink-0">
                  2
                </span>
                Monto a Pagar
              </h2>

              {!selectedLoanId ? (
                <p className="text-sm text-brand-text-muted">
                  {isLoading
                    ? 'Cargando tus préstamos…'
                    : loadFailed
                      ? 'No pudimos leer tus préstamos. Reintenta arriba.'
                      : payableLoans.length === 0
                        ? 'No hay nada que pagar por ahora.'
                        : 'Elige un préstamo arriba para ver el detalle.'}
                </p>
              ) : isLoadingBalance || !balance ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg border border-brand-border flex items-center justify-between"
                    >
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                      <Skeleton className="w-5 h-5 rounded-full shrink-0" />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {/* Full installment */}
                    <label className="cursor-pointer block">
                      <input
                        type="radio"
                        name="amount-type"
                        className="sr-only peer"
                        checked={amountType === 'full'}
                        onChange={() => setAmountType('full')}
                      />
                      <div
                        className={`p-4 rounded-lg border-2 transition-all flex items-center justify-between
                      ${
                        amountType === 'full'
                          ? 'border-brand-primary dark:border-brand-secondary bg-brand-primary/5 dark:bg-brand-secondary/5'
                          : 'border-brand-border bg-white dark:bg-brand-surface hover:bg-gray-50 dark:hover:bg-brand-border/30'
                      }`}
                      >
                        <div>
                          <h3 className="text-sm font-medium text-brand-primary dark:text-white">
                            {installmentDue.hasPartialPayment ? 'Completar cuota' : 'Pagar cuota'}
                          </h3>
                          <p className="text-sm font-semibold text-brand-primary dark:text-brand-secondary mt-0.5">
                            {formatCurrency(installmentDue.due)}
                          </p>
                          {installmentDue.hasPartialPayment && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              Cuota {formatCurrency(installmentDue.amount!)} · ya abonaste{' '}
                              {formatCurrency(installmentDue.paidAmount)}
                            </p>
                          )}
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                        ${amountType === 'full' ? 'border-brand-primary dark:border-brand-secondary' : 'border-gray-300 dark:border-gray-500'}`}
                        >
                          {amountType === 'full' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-brand-primary dark:bg-brand-secondary" />
                          )}
                        </div>
                      </div>
                    </label>

                    {/* Custom amount */}
                    <label className="cursor-pointer block">
                      <input
                        type="radio"
                        name="amount-type"
                        className="sr-only peer"
                        checked={amountType === 'custom'}
                        onChange={() => setAmountType('custom')}
                      />
                      <div
                        className={`p-4 rounded-lg border-2 transition-all flex items-center justify-between
                      ${
                        amountType === 'custom'
                          ? 'border-brand-primary dark:border-brand-secondary bg-brand-primary/5 dark:bg-brand-secondary/5'
                          : 'border-brand-border bg-white dark:bg-brand-surface hover:bg-gray-50 dark:hover:bg-brand-border/30'
                      }`}
                      >
                        <div>
                          <h3 className="text-sm font-medium text-brand-primary dark:text-white">
                            Otro monto
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                            Pago parcial o adelantado
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                        ${amountType === 'custom' ? 'border-brand-primary dark:border-brand-secondary' : 'border-gray-300 dark:border-gray-500'}`}
                        >
                          {amountType === 'custom' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-brand-primary dark:bg-brand-secondary" />
                          )}
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* Custom amount input */}
                  {amountType === 'custom' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Ingresa el monto a pagar
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 font-bold z-10">
                          S/
                        </span>
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="pl-9 text-lg"
                        />
                      </div>
                      <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-2 flex items-center gap-1">
                        <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                        El monto mínimo aceptado es de S/ 50.00
                      </p>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>

          {/* ── Right column ── */}
          <div className="space-y-5">
            {/* Payment summary */}
            <section className={`${cardCls} p-5`}>
              <h3 className="text-base font-semibold text-brand-primary dark:text-white mb-4 border-b border-brand-border pb-4">
                Resumen de Pago
              </h3>

              {!selectedLoanId ? (
                <p className="text-sm text-brand-text-muted">
                  {isLoading
                    ? 'Cargando tus préstamos…'
                    : loadFailed
                      ? 'No pudimos leer tus préstamos. Reintenta arriba.'
                      : payableLoans.length === 0
                        ? 'No hay nada que pagar por ahora.'
                        : 'Elige un préstamo arriba para ver el detalle.'}
                </p>
              ) : isLoadingBalance || !balance ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex justify-between items-center">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                  <div className="flex justify-between items-center border-t border-brand-border pt-3">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                  <Skeleton className="h-10 w-full rounded-lg mt-2" />
                  <Skeleton className="h-3 w-40 mx-auto mt-1" />
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Préstamo</span>
                      <span className="text-brand-primary dark:text-white font-medium text-right">
                        <>
                          Préstamo Crevo
                          <br />
                          <span className="text-xs text-gray-400">
                            #{loanRef(selectedLoan!.id)}
                          </span>
                        </>
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Saldo pendiente</span>
                      <span className="text-brand-primary dark:text-white font-medium">
                        {formatCurrency(balance.remaining)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Monto a pagar</span>
                      <span className="text-brand-primary dark:text-white font-medium">
                        {paymentAmount > 0 ? formatCurrency(paymentAmount) : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-brand-border pt-3 mb-5">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-brand-primary dark:text-white">
                        Total a Pagar
                      </span>
                      <span className="text-xl font-semibold text-brand-primary dark:text-brand-secondary">
                        {paymentAmount > 0 ? formatCurrency(paymentAmount) : '—'}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
                      <CircleAlert className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                      {error}
                    </div>
                  )}

                  <PaymentMethodSelector
                    key={selectedLoanId}
                    loanId={selectedLoanId}
                    amount={paymentAmount}
                    onDeclared={() => useLoanStore.getState().invalidateLoan(selectedLoanId)}
                  >
                    <Button
                      variant="default"
                      size="default"
                      onClick={handleSubmit}
                      disabled={
                        isProcessing || !selectedLoanId || paymentAmount <= 0 || isCustomTooLow
                      }
                      className="w-full mb-3"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" aria-hidden="true" />
                          Pagar {paymentAmount > 0 ? formatCurrency(paymentAmount) : ''}
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-brand-text-muted text-center flex items-center justify-center gap-1">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Pago seguro procesado por Culqi · Cifrado 256-bit
                    </p>
                  </PaymentMethodSelector>
                </>
              )}
            </section>

            {/* Early payoff */}
            {earlyPayoffQuote && (
              <EarlyPayoffCard
                quote={earlyPayoffQuote}
                onConfirm={() =>
                  pay(selectedLoanId!, earlyPayoffQuote.payoffAmount, 'early_payoff')
                }
                isProcessing={isProcessing}
              />
            )}

            {/* Recent payments */}
            <section className={`${cardCls} p-5`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-brand-primary dark:text-white">
                  Últimos Pagos
                </h3>
                {selectedLoanId && (
                  <Link
                    href={`/loans/${selectedLoanId}`}
                    className="text-brand-primary dark:text-brand-secondary hover:underline text-sm transition-colors"
                  >
                    Ver todos
                  </Link>
                )}
              </div>

              {isLoadingBalance ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-lg border border-brand-border"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : payments.length === 0 ? (
                <p className="text-sm text-brand-text-muted text-center py-4">
                  Sin pagos registrados aún.
                </p>
              ) : (
                <div className="space-y-3">
                  {payments.slice(0, 5).map((payment) => {
                    const isOk = payment.status === 'CONFIRMED'
                    const isFailed = payment.status === 'FAILED'
                    return (
                      <div
                        key={payment.id}
                        className={`flex items-center justify-between p-3 rounded-lg border
                        ${
                          isFailed
                            ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800/30'
                            : 'bg-gray-50 dark:bg-brand-surface border-brand-border'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0
                          ${
                            isFailed
                              ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                              : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                          }`}
                          >
                            {isFailed ? (
                              <X className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            )}
                          </div>
                          <div>
                            <p className="text-brand-primary dark:text-white font-medium text-sm">
                              {isFailed ? 'Pago Fallido' : 'Pago Exitoso'}
                            </p>
                            <p
                              className={`text-xs ${isFailed ? 'text-red-500 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}
                            >
                              {isFailed ? 'Error al procesar' : formatDate(payment.paidAt)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-brand-primary dark:text-white font-bold text-sm">
                            {formatCurrency(payment.amount)}
                          </p>
                          {isOk && (
                            <Button
                              variant="link"
                              size="content"
                              className="text-xs hover:underline flex items-center gap-1 justify-end mt-1"
                            >
                              <Download className="h-4 w-4" aria-hidden="true" /> Recibo
                            </Button>
                          )}
                          {isFailed && (
                            <Button variant="destructive" size="sm" className="mt-1">
                              Reintentar
                            </Button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
