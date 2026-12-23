import type { Payment } from '@/entities/loan'
import { Check, Clock, Download, X } from 'lucide-react'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { PaymentStatusLabel } from './PaymentStatusLabel'

export function RecentPayments({ payments }: { payments: Payment[] }) {
  return (
    <div className="space-y-3">
      {payments.slice(0, 5).map((payment) => {
        const isOk = payment.status === 'CONFIRMED'
        const isFailed = payment.status === 'FAILED' || payment.status === 'REJECTED'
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
                ) : isOk ? (
                  <Check className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Clock className="h-3 w-3" aria-hidden="true" />
                )}
              </div>
              <div>
                <PaymentStatusLabel payment={payment} />
                <p
                  className={`text-xs ${isFailed ? 'text-red-500 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  {formatDate(payment.paidAt)}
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
                  className="cursor-pointer text-xs hover:underline flex items-center gap-1 justify-end mt-1"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Recibo
                </Button>
              )}
              {payment.status === 'FAILED' && (
                <Button variant="destructive" size="sm" className="mt-1 cursor-pointer">
                  Reintentar
                </Button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
