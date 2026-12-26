import type { Payment } from '@/entities/loan'
import { Check, Clock, X } from 'lucide-react'

export function PaymentStatusLabel({
  payment,
  badge = false,
}: {
  payment: Payment
  badge?: boolean
}) {
  const isFailed = payment.status === 'FAILED' || payment.status === 'REJECTED'
  const isConfirmed = payment.status === 'CONFIRMED'
  const Icon = isFailed ? X : isConfirmed ? Check : Clock
  const label =
    payment.status === 'CONFIRMED'
      ? 'Exitoso'
      : payment.status === 'REJECTED'
        ? 'Rechazado'
        : payment.status === 'FAILED'
          ? 'Fallido'
          : payment.origin === 'CLIENT_DECLARED'
            ? 'En revisión'
            : 'Pendiente'
  return (
    <div className="space-y-1">
      {badge ? (
        <span
          className={
            isFailed
              ? 'inline-flex items-center gap-1 text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full'
              : isConfirmed
                ? 'inline-flex items-center gap-1 text-xs font-medium bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full'
                : 'inline-flex items-center gap-1 text-xs font-medium bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded-full'
          }
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {label}
        </span>
      ) : (
        <span className="text-sm font-medium text-brand-primary dark:text-white">{label}</span>
      )}
      {payment.status === 'REJECTED' && payment.rejectionReason && (
        <p className="text-xs text-red-600 dark:text-red-400">{payment.rejectionReason}</p>
      )}
    </div>
  )
}
