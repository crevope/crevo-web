'use client'
import Link from 'next/link'
import { Wallet } from 'lucide-react'
import { portalCardCls } from '@/shared/ui'
import { Skeleton } from '@/shared/ui/skeleton'
import { formatCurrency } from '@/shared/lib/utils'

export interface NextCreditCardProps {
  availableAmount: number | null
  isLoading: boolean
  /** Con un prestamo en curso el cupo todavia no se puede pedir. */
  hasOpenLoan: boolean /** Retardo de entrada, para que las tres no aparezcan a la vez. */
  delayMs?: number
}

/**
 * Quien decide si cabe otro prestamo es el backend (`canRequestNewLoan`), y
 * el portal no lo sabe. Por eso con un prestamo abierto esto dice cuanto
 * podra pedir al terminar, nunca «tienes X disponibles»: prometer un dinero
 * que la siguiente pantalla niega es como se fabrican los reclamos.
 */
export function NextCreditCard({
  availableAmount,
  isLoading,
  hasOpenLoan,
  delayMs = 0,
}: NextCreditCardProps) {
  if (isLoading) {
    return (
      <div className={`${portalCardCls} p-6`}>
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-5 h-8 w-40" />
        <Skeleton className="mt-4 h-2 w-full" />
      </div>
    )
  }

  if (availableAmount === null || availableAmount <= 0) return null

  return (
    <div
      className={`${portalCardCls} animate-fade-up bg-gradient-to-br from-brand-secondary/10 to-transparent p-6`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-center gap-2">
        <Wallet className="h-4 w-4 text-brand-secondary" aria-hidden="true" />
        <h3 className="text-base font-semibold text-brand-primary dark:text-white">
          {hasOpenLoan ? 'Tu próximo cupo' : 'Tu cupo disponible'}
        </h3>
      </div>

      <p className="mt-4 text-3xl font-bold text-brand-primary dark:text-white">
        {formatCurrency(availableAmount)}
      </p>

      <p className="mt-2 text-sm text-brand-text-muted">
        {hasOpenLoan
          ? 'Cuando termines de pagar este préstamo podrás solicitar hasta este monto.'
          : 'Puedes solicitarlo cuando lo necesites.'}
      </p>

      {!hasOpenLoan && (
        <Link
          href="/request-loan"
          className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-brand-secondary px-4 py-2.5 text-sm font-semibold text-brand-primary transition-transform hover:brightness-105 active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          Solicitar préstamo
        </Link>
      )}
    </div>
  )
}
