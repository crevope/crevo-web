'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Loader2, ArrowLeft, TriangleAlert, Lock, ShieldCheck } from 'lucide-react'
import {
  useLoanStore,
  usePaymentCheckout,
  EarlyPayoffCard,
  PaymentMethodPicker,
  DeclarePaymentStep,
  useCollectionAccounts,
  type SelectablePaymentMethod,
} from '@/features/request-loan'
import { useAuthStore } from '@/features/auth'
import { canPay } from '@/entities/loan'
import { formatCurrency, loanRef, parseDate } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'
import { Input } from '@/shared/ui/input'
import { Button } from '@/shared/ui/button'
import { RadioGroup, RadioCard } from '@/shared/ui/radio-group'
import { sanitizeAmountInput, parseAmountInput } from '@/shared/lib/amount-input'

const cardCls = 'bg-white dark:bg-brand-card border border-brand-border rounded-lg'

type AmountType = 'full' | 'custom'

export default function PayLoanPage() {
  const { loanId } = useParams<{ loanId: string }>()
  const router = useRouter()
  const {
    selectedLoan: loan,
    balance,
    payments,
    earlyPayoffQuote,
    isLoading,
    loadLoanDetails,
    loadEarlyPayoffQuote,
  } = useLoanStore()
  const { user } = useAuthStore()
  const { pay, isProcessing, error } = usePaymentCheckout()
  const [amountType, setAmountType] = useState<AmountType>('full')
  const [customAmount, setCustomAmount] = useState('')
  const [method, setMethod] = useState<SelectablePaymentMethod>('CARD')
  const { error: accountsError, accountsFor, availableMethods } = useCollectionAccounts()

  useEffect(() => {
    loadLoanDetails(loanId)
  }, [loanId, loadLoanDetails])
  useEffect(() => {
    if (loan && ['ACTIVE', 'OVERDUE'].includes(loan.status)) loadEarlyPayoffQuote(loanId)
  }, [loanId, loan, loadEarlyPayoffQuote])

  // Guard: this page must not be reachable for loans that aren't payable
  // (e.g. SIGNED/DISBURSED). Redirect back to the loan detail page instead.
  useEffect(() => {
    if (!isLoading && loan && !canPay(loan)) {
      toast.error('Este préstamo no está disponible para pago en este momento.')
      router.replace(`/loans/${loanId}`)
    }
  }, [isLoading, loan, loanId, router])

  // usePaymentCheckout keeps a single error slot for whichever payment
  // action (cuota or anticipado) is in flight — surface it the same way
  // this page already did (toast), instead of duplicating error UI.
  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  // Monto de una cuota, nunca mayor al saldo pendiente (así la última cuota no
  // sobrecobra). Sin fallback al saldo completo: si installmentAmount fuera 0
  // (dato inválido) el pago queda en 0 y el botón se deshabilita — fail-safe.
  const cuotaAmount = loan && balance ? Math.min(loan.installmentAmount, balance.remaining) : 0
  const customAmountValue = parseAmountInput(customAmount)
  const paymentAmount = amountType === 'full' ? cuotaAmount : customAmountValue
  const isCustomTooLow = amountType === 'custom' && paymentAmount < 50

  if (isLoading || !loan || !balance || !canPay(loan)) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="space-y-2">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-7 w-56" />
        </div>
        <div className="rounded-lg h-36">
          <Skeleton className="w-full h-full rounded-lg" />
        </div>
        <div className={`${cardCls} p-6 space-y-5`}>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-3 w-48 mx-auto" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href={`/loans/${loanId}`}
          className="w-10 h-10 rounded-xl bg-white dark:bg-brand-card border border-brand-border flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-brand-primary dark:text-white">Realizar Pago</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Préstamo #{loanRef(loanId)}</p>
        </div>
      </div>

      {/* El pago ocupa la columna ancha; el saldo y el adelanto se leen al costado,
          asi elegir un medio no obliga a bajar la pantalla. */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Regular payment */}
          <div className={`${cardCls} p-6`}>
            <div className="mb-5">
              <h3 className="font-semibold text-brand-primary dark:text-white text-sm mb-3">
                Medio de Pago
              </h3>
              <PaymentMethodPicker
                method={method}
                methods={availableMethods}
                onChange={setMethod}
              />
              {accountsError && (
                <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
                  {accountsError}
                </p>
              )}
            </div>

            {/* Amount type selector */}
            <RadioGroup
              value={amountType}
              onValueChange={(value) => setAmountType(value as AmountType)}
              className="grid-cols-1 md:grid-cols-2 mb-4"
            >
              <RadioCard value="full">
                <span className="block text-sm font-medium text-brand-primary dark:text-white">
                  Pagar cuota
                </span>
                <span className="block text-sm font-semibold text-brand-primary dark:text-brand-secondary mt-0.5">
                  {formatCurrency(cuotaAmount)}
                </span>
              </RadioCard>

              <RadioCard value="custom">
                <span className="block text-sm font-medium text-brand-primary dark:text-white">
                  Pago parcial
                </span>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Abonas una parte de tu cuota
                </span>
              </RadioCard>
            </RadioGroup>

            {amountType === 'custom' ? (
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Ingresa cuánto quieres abonar
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 font-bold z-10">
                    S/
                  </span>
                  <Input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(sanitizeAmountInput(e.target.value))}
                    className="pl-9 text-lg"
                  />
                </div>
                <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-2 flex items-center gap-1">
                  <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                  El monto mínimo aceptado es de S/ 50.00
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-brand-surface border border-brand-border flex justify-between items-center mb-5">
                <span className="text-sm text-gray-600 dark:text-gray-400">Cuota a pagar</span>
                <div className="text-right">
                  <span className="text-xl font-bold text-brand-primary dark:text-brand-secondary">
                    {formatCurrency(cuotaAmount)}
                  </span>
                  {balance.dueDate && (
                    <p className="text-xs text-brand-text-muted mt-0.5">
                      Vence el{' '}
                      {parseDate(balance.dueDate).toLocaleDateString('es-PE', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  )}
                </div>
              </div>
            )}

            {method === 'CARD' ? (
              <>
                <Button
                  variant="default"
                  size="lg"
                  onClick={() => pay(loanId, paymentAmount, 'regular')}
                  disabled={isProcessing || !user || paymentAmount <= 0 || isCustomTooLow}
                  className="w-full"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      Pagar {formatCurrency(paymentAmount)}
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-brand-text-muted mt-3">
                  <ShieldCheck className="inline h-3 w-3 mr-1" aria-hidden="true" />
                  Pago seguro procesado por Culqi · Cifrado 256-bit
                </p>
              </>
            ) : (
              <DeclarePaymentStep
                key={method}
                loanId={loanId}
                amount={paymentAmount}
                method={method}
                accounts={accountsFor(method)}
                pendingPayment={payments.find(
                  (payment) => payment.origin === 'CLIENT_DECLARED' && payment.status === 'PENDING',
                )}
                onDeclared={() => useLoanStore.getState().invalidateLoan(loanId)}
              />
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Balance summary */}
          <div
            className="rounded-lg p-6 relative overflow-hidden shadow-lg"
            style={{ background: 'linear-gradient(135deg, var(--brand-primary) 0%, #1A365D 100%)' }}
          >
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-brand-accent/20 rounded-full blur-2xl" />
            <div className="relative z-10">
              <p className="text-gray-300 text-sm mb-1">Saldo Pendiente</p>
              <p className="text-4xl font-bold text-white mb-4">
                {formatCurrency(balance.remaining)}
              </p>
              {balance.dueDate && (
                <p className="text-gray-300 text-sm">
                  Vence el{' '}
                  {parseDate(balance.dueDate).toLocaleDateString('es-PE', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              )}
              {balance.isOverdue && (
                <div className="flex items-center gap-2 mt-2 text-red-300 text-sm">
                  <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                  Este préstamo está vencido
                </div>
              )}
            </div>
          </div>

          {/* Early payoff */}
          {earlyPayoffQuote && (
            <EarlyPayoffCard
              quote={earlyPayoffQuote}
              onConfirm={() => pay(loanId, earlyPayoffQuote.payoffAmount, 'early_payoff')}
              isProcessing={isProcessing}
              disabled={!user}
            />
          )}
        </div>
      </div>
    </div>
  )
}
