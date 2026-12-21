'use client'
import { portalCardCls } from '@/shared/ui'
import Link from 'next/link'
import { Check, Wallet, FolderOpen, Clock } from 'lucide-react'
import { formatCurrency, formatDate, loanRef } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'
import { LoanStatusBadge, type Loan } from '@/entities/loan'

const cardCls = portalCardCls

export interface RecentActivityProps {
  recentActivity: Loan[]
  isLoading: boolean
}

/**
 * Ultimos movimientos. El panel «Datos de Cuenta» que lo acompaniaba —
 * titular, correo, verificacion y KYC— se fue a Mi Perfil, que es su sitio:
 * en el inicio ocupaba un tercio del ancho con datos que no cambian y
 * truncaba el nombre del titular.
 */
export function RecentActivity({ recentActivity, isLoading }: RecentActivityProps) {
  return (
    <div className={`${cardCls} p-6`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-brand-primary dark:text-white">
          Actividad Reciente
        </h3>
        <Link
          href="/loans"
          className="text-sm text-cyan-700 dark:text-brand-accent font-medium hover:underline"
        >
          Ver todo
        </Link>
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-xl">
              <Skeleton className="w-9 h-9 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="space-y-2 text-right">
                <Skeleton className="h-4 w-20 ml-auto" />
                <Skeleton className="h-3 w-14 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      ) : recentActivity.length === 0 ? (
        <div className="py-10 text-center">
          <FolderOpen
            className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3"
            aria-hidden="true"
          />
          <p className="text-gray-500 dark:text-gray-400 text-sm">No hay actividad reciente.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {recentActivity.map((loan) => (
            <Link
              key={loan.id}
              href={`/loans/${loan.id}`}
              className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors border border-transparent hover:border-[#E2E8F0] dark:hover:border-brand-border"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0
                  ${
                    loan.status === 'PAID'
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                      : loan.status === 'PENDING'
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-500 dark:text-blue-400'
                        : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
                  }`}
                >
                  {loan.status === 'PAID' ? (
                    <Check className="h-5 w-5" aria-hidden="true" />
                  ) : loan.status === 'PENDING' ? (
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Wallet className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h3 className="text-brand-primary dark:text-white font-medium text-sm">
                    Préstamo #{loanRef(loan.id)}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(loan.createdAt)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm text-brand-primary dark:text-white">
                  {formatCurrency(loan.amount)}
                </p>
                <LoanStatusBadge status={loan.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
