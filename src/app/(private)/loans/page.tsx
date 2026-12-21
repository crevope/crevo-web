'use client'
import { portalCardCls } from '@/shared/ui'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Info,
  Download,
  Bell,
  Plus,
  Wallet,
  History,
  FileText,
  Search,
  FolderOpen,
  Headphones,
  ArrowRight,
} from 'lucide-react'
import { useLoanStore, useLoanSummaries, type LoanSummary } from '@/features/request-loan'
import { formatCurrency, formatDate, loanRef } from '@/shared/lib/utils'
import { LoanStatusBadge, type Loan } from '@/entities/loan'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { Input } from '@/shared/ui/input'

const cardCls = portalCardCls

// Los diez estados de LoanStatus repartidos sin dejar ninguno fuera: el que
// no entre en ninguna lista desaparece de las tres pestanias. Asi se perdian
// EVALUATING y DISBURSED — el cliente no veia su prestamo justo mientras le
// enviaban el dinero.
const ACTIVE_STATUSES = ['APPROVED', 'SIGNED', 'DISBURSED', 'ACTIVE', 'OVERDUE']
const REVIEW_STATUSES = ['PENDING', 'EVALUATING']
const CLOSED_STATUSES = ['PAID', 'REJECTED', 'CANCELLED']
// Antes del desembolso no hay deuda. Ofrecer «Pagar ahora» ahi es pedirle al
// cliente que pague un dinero que todavia no ha recibido.
const PAYABLE_STATUSES = ['ACTIVE', 'OVERDUE']

type Tab = 'activos' | 'revision' | 'cerrados'
type Sort = 'recent' | 'amount_high' | 'amount_low' | 'due_soon'

function statusBorderColor(status: string) {
  if (ACTIVE_STATUSES.includes(status)) return 'border-l-brand-secondary'
  if (REVIEW_STATUSES.includes(status)) return 'border-l-brand-accent'
  return 'border-l-gray-300 dark:border-l-brand-border'
}

function LoanCard({ loan, summary }: Readonly<{ loan: Loan; summary?: LoanSummary }>) {
  const isActive = ACTIVE_STATUSES.includes(loan.status)
  const isPayable = PAYABLE_STATUSES.includes(loan.status)
  const needsSignature = loan.status === 'APPROVED'
  const isReview = REVIEW_STATUSES.includes(loan.status)
  const isPaid = loan.status === 'PAID'
  const ref = `#${loanRef(loan.id)}`

  // Fall back to the original amount when the live balance hasn't loaded
  // yet or failed — better than showing 0 while we wait, and closed loans
  // never fetch a summary in the first place.
  const remaining =
    summary && !summary.loading && !summary.error ? summary.remaining : isPaid ? 0 : loan.amount

  // Sin saldo en vivo no hay avance que mostrar: barra vacia antes que una
  // cifra inventada. La mora puede dejar el saldo por encima del total, de
  // ahi el recorte a [0, 100].
  const hasLiveBalance = !!summary && !summary.loading && !summary.error
  const paidPct = isPaid
    ? 100
    : hasLiveBalance && loan.totalAmount > 0
      ? Math.min(
          100,
          Math.max(0, ((loan.totalAmount - summary.remaining) / loan.totalAmount) * 100),
        )
      : 0
  const nextInstallment = summary?.nextInstallment

  return (
    <div
      className={`${cardCls} p-6 border-l-2 ${statusBorderColor(loan.status)} hover:bg-gray-50 dark:hover:bg-brand-surface/50 transition-colors`}
    >
      <div className="flex flex-col lg:flex-row justify-between gap-6">
        {/* Left */}
        <div className="flex-1 space-y-4">
          {/* Title row */}
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-base font-semibold text-brand-primary dark:text-white">
                  Préstamo Crevo
                </h3>
                <LoanStatusBadge status={loan.status} />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Ref: {ref}</p>
            </div>
            <div className="text-right hidden lg:block">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Monto Original</p>
              <p className="text-lg font-semibold text-brand-primary dark:text-white">
                {formatCurrency(loan.amount)}
              </p>
            </div>
          </div>

          {/* Data grid */}
          {isReview ? (
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-brand-surface p-3 rounded-xl border border-brand-border">
              <Info className="h-4 w-4 text-brand-accent" aria-hidden="true" />
              <span>
                Tu solicitud está siendo analizada por nuestro equipo. Recibirás una respuesta en
                las próximas 24-48 horas.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-brand-border">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Saldo Pendiente</p>
                {summary?.loading ? (
                  <Skeleton className="h-4 w-20" />
                ) : (
                  <p className="text-sm font-bold text-brand-primary dark:text-white">
                    {formatCurrency(remaining)}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Plazo</p>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  {loan.termDays} días
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Próxima Cuota</p>
                {summary?.loading ? (
                  <Skeleton className="h-4 w-16" />
                ) : nextInstallment ? (
                  <p
                    className={`text-sm font-bold ${nextInstallment.status === 'OVERDUE' ? 'text-red-500 dark:text-red-400' : 'text-yellow-600 dark:text-brand-secondary'}`}
                  >
                    {formatCurrency(nextInstallment.amount)}
                  </p>
                ) : (
                  <p
                    className={`text-sm font-bold ${isActive ? 'text-yellow-600 dark:text-brand-secondary' : 'text-gray-500 dark:text-gray-400'}`}
                  >
                    —
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {nextInstallment ? 'Vence cuota' : 'Vencimiento'}
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  {nextInstallment
                    ? formatDate(nextInstallment.dueDate)
                    : loan.dueDate
                      ? formatDate(loan.dueDate)
                      : '—'}
                </p>
              </div>
            </div>
          )}

          {/* Avance real: lo pagado sobre el total a devolver. Antes era un 50 %
              fijo para cualquier prestamo sin pagar — una barra que no media
              nada y que el cliente lee como «voy por la mitad». */}
          {!isReview && (
            <div className="w-full bg-gray-200 dark:bg-brand-border rounded-full h-1.5 mt-2">
              <div
                className={`h-1.5 rounded-full ${isPaid ? 'bg-green-500' : 'bg-brand-secondary'}`}
                style={{ width: `${paidPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Right buttons */}
        <div className="flex flex-row lg:flex-col gap-2.5 justify-start lg:justify-center lg:w-44 lg:border-l lg:border-brand-border lg:pl-5">
          {isPayable && (
            <Link
              href={`/loans/${loan.id}/pay`}
              className="flex-1 lg:flex-none bg-brand-secondary text-brand-primary font-medium py-2 px-4 rounded-lg text-sm text-center hover:bg-brand-secondary-hover transition-colors"
            >
              Pagar ahora
            </Link>
          )}
          {/* El contrato se firma en el detalle: ahi esta el paso con OTP. */}
          {needsSignature && (
            <Link
              href={`/loans/${loan.id}`}
              className="flex-1 lg:flex-none bg-brand-secondary text-brand-primary font-medium py-2 px-4 rounded-lg text-sm text-center hover:bg-brand-secondary-hover transition-colors"
            >
              Firmar contrato
            </Link>
          )}
          <Link
            href={`/loans/${loan.id}`}
            className="flex-1 lg:flex-none bg-white dark:bg-brand-surface hover:bg-gray-50 dark:hover:bg-brand-border text-brand-primary dark:text-gray-200 py-2 px-4 rounded-lg text-sm transition-colors border border-brand-border text-center font-medium"
          >
            Ver detalle
          </Link>
          {isReview && (
            <button className="flex-1 lg:flex-none bg-transparent text-gray-500 dark:text-gray-400 py-2 px-4 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 font-medium hover:bg-gray-50 dark:hover:bg-brand-surface">
              <Download className="h-3 w-3" aria-hidden="true" /> Contrato
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function LoansPage() {
  const { loans, isLoading, loadMyLoans } = useLoanStore()
  const [activeTab, setActiveTab] = useState<Tab>('activos')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<Sort>('recent')

  useEffect(() => {
    loadMyLoans()
  }, [loadMyLoans])

  // Fetch balance + next installment for every active loan in parallel.
  // Closed loans skip the fetch inside the hook so we don't burn requests.
  const summaries = useLoanSummaries(loans)

  const byTab = (tab: Tab) =>
    loans.filter((l) => {
      if (tab === 'activos') return ACTIVE_STATUSES.includes(l.status)
      if (tab === 'revision') return REVIEW_STATUSES.includes(l.status)
      return CLOSED_STATUSES.includes(l.status)
    })

  const sortedAndFiltered = byTab(activeTab)
    .filter(
      (l) =>
        l.id.toLowerCase().includes(search.toLowerCase()) ||
        formatCurrency(l.amount).includes(search),
    )
    .sort((a, b) => {
      if (sort === 'amount_high') return b.amount - a.amount
      if (sort === 'amount_low') return a.amount - b.amount
      if (sort === 'due_soon') return (a.dueDate ?? '').localeCompare(b.dueDate ?? '')
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

  const activeCount = byTab('activos').length
  const reviewCount = byTab('revision').length
  const closedCount = byTab('cerrados').length
  // Sum live remaining balances when the hook has them; fall back to the
  // cached original amount so the stat is never a suspicious 0 while
  // summaries are still loading.
  const totalActive = loans
    .filter((l) => PAYABLE_STATUSES.includes(l.status))
    .reduce((sum, l) => {
      const s = summaries[l.id]
      const value = s && !s.loading && !s.error ? s.remaining : l.amount
      return sum + value
    }, 0)
  // Sum of the next unpaid installment across every active loan — this is
  // what the consumer has to budget for in the next cycle.
  const nextPaymentTotal = loans
    .filter((l) => PAYABLE_STATUSES.includes(l.status))
    .reduce((sum, l) => sum + (summaries[l.id]?.nextInstallment?.amount ?? 0), 0)
  const nextPaymentLoading = loans
    .filter((l) => PAYABLE_STATUSES.includes(l.status))
    .some((l) => summaries[l.id]?.loading !== false)

  const tabs: { id: Tab; label: string; count: number; countCls: string }[] = [
    {
      id: 'activos',
      label: 'En curso',
      count: activeCount,
      countCls: 'bg-brand-secondary/20 text-yellow-700 dark:text-brand-secondary',
    },
    {
      id: 'revision',
      label: 'En revisión',
      count: reviewCount,
      countCls: 'bg-brand-accent/20 text-cyan-700 dark:text-brand-accent',
    },
    {
      id: 'cerrados',
      label: 'Cerrados',
      count: closedCount,
      countCls: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-primary dark:text-white mb-0.5">
            Mis Préstamos
          </h1>
          <p className="text-sm text-brand-text-muted">
            Gestiona y consulta el estado de todos tus préstamos en Soles (S/).
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/notifications"
            className="w-10 h-10 rounded-xl bg-white dark:bg-brand-card border border-brand-border flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/request-loan"
            className="bg-brand-secondary text-brand-primary font-medium px-6 py-2 rounded-lg cursor-pointer flex items-center gap-2 hover:bg-brand-secondary-hover transition-colors"
          >
            <Plus className="h-3 w-3" aria-hidden="true" /> Nuevo Préstamo
          </Link>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading
          ? [1, 2, 3].map((i) => (
              <div key={i} className={`${cardCls} p-6 flex flex-col justify-between`}>
                <div className="mb-4">
                  <Skeleton className="w-9 h-9 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-8 w-32" />
                </div>
              </div>
            ))
          : [
              {
                icon: Wallet,
                iconBg: 'bg-brand-secondary/20 text-yellow-600 dark:text-brand-secondary',
                label: 'Total por Pagar',
                value: formatCurrency(totalActive),
                loading: false,
              },
              {
                icon: History,
                iconBg: 'bg-brand-accent/20 text-cyan-600 dark:text-brand-accent',
                label: 'Próximo Pago Total',
                // Show a dash (not "S/ 0.00") when there's no active loan or
                // every active loan is already paid through the horizon —
                // the latter is a legitimate state after a bulk payoff.
                value: nextPaymentTotal > 0 ? formatCurrency(nextPaymentTotal) : '—',
                loading: activeCount > 0 && nextPaymentLoading,
              },
              {
                icon: FileText,
                iconBg: 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400',
                label: 'Préstamos en Revisión',
                value: String(reviewCount),
                loading: false,
              },
            ].map((s) => {
              const StatIcon = s.icon
              return (
                <div key={s.label} className={`${cardCls} p-6 flex flex-col justify-between`}>
                  <div className="mb-4">
                    <div
                      className={`w-9 h-9 rounded-lg ${s.iconBg} flex items-center justify-center`}
                    >
                      <StatIcon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-brand-text-muted mb-1">
                      {s.label}
                    </p>
                    {s.loading ? (
                      <Skeleton className="h-8 w-32" />
                    ) : (
                      <h3 className="text-2xl font-bold text-brand-primary dark:text-white">
                        {s.value}
                      </h3>
                    )}
                  </div>
                </div>
              )
            })}
      </div>

      {/* Tabs + filters */}
      <div className={`${cardCls} p-4`}>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          {/* Tabs */}
          <div className="flex gap-6 w-full lg:w-auto border-b border-brand-border lg:border-none">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 lg:pb-2 font-medium text-sm transition-all border-b-[1.5px] ${
                  activeTab === tab.id
                    ? 'text-brand-primary dark:text-brand-secondary border-brand-primary dark:border-brand-secondary'
                    : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
              >
                {tab.label}
                <span className={`ml-2 ${tab.countCls} text-xs py-0.5 px-2 rounded-full`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-64">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10"
                aria-hidden="true"
              />
              <Input
                type="text"
                placeholder="Buscar préstamo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-48">
              <Select value={sort} onValueChange={(val) => setSort(val as Sort)}>
                <SelectTrigger className="w-full py-2.5">
                  <SelectValue>
                    {
                      {
                        recent: 'Más recientes',
                        amount_high: 'Monto mayor',
                        amount_low: 'Monto menor',
                        due_soon: 'Próximo a vencer',
                      }[sort]
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Más recientes</SelectItem>
                  <SelectItem value="amount_high">Monto mayor</SelectItem>
                  <SelectItem value="amount_low">Monto menor</SelectItem>
                  <SelectItem value="due_soon">Próximo a vencer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Loan list */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className={`${cardCls} p-6 border-l-2 border-l-brand-border`}>
              <div className="flex flex-col lg:flex-row justify-between gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                      <Skeleton className="h-4 w-40" />
                    </div>
                    <Skeleton className="h-6 w-24 hidden lg:block" />
                  </div>
                  <div className="grid grid-cols-4 gap-4 pt-4 border-t border-brand-border">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="space-y-1.5">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-16" />
                      </div>
                    ))}
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
                <div className="flex flex-row lg:flex-col gap-2.5 lg:w-44 lg:border-l lg:border-brand-border lg:pl-5">
                  <Skeleton className="h-9 flex-1 lg:flex-none rounded-lg" />
                  <Skeleton className="h-9 flex-1 lg:flex-none rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : sortedAndFiltered.length === 0 ? (
        <div className={`${cardCls} p-16 text-center`}>
          <FolderOpen
            className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4"
            aria-hidden="true"
          />
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            {search ? 'No se encontraron resultados.' : 'No tienes préstamos en esta categoría.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedAndFiltered.map((loan) => (
            <LoanCard key={loan.id} loan={loan} summary={summaries[loan.id]} />
          ))}
        </div>
      )}

      {/* Support banner */}
      <div className="bg-brand-primary rounded-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-[-50%] right-[-10%] w-64 h-64 bg-brand-accent rounded-full mix-blend-multiply filter blur-3xl opacity-10" />
        <div className="flex items-center gap-4 z-10">
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-brand-secondary text-xl border border-white/20 shrink-0">
            <Headphones className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-white font-medium text-lg">¿Necesitas ayuda con tus préstamos?</h3>
            <p className="text-sm text-gray-300">
              Nuestro equipo de soporte está disponible 24/7 en todo el Perú.
            </p>
          </div>
        </div>
        <button className="w-full md:w-auto px-6 py-2.5 rounded-lg cursor-pointer border border-white/20 text-white hover:bg-white/10 transition-colors text-sm font-medium z-10 flex items-center justify-center gap-2">
          Contactar Soporte
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
