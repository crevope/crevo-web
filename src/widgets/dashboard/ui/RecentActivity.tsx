'use client'
import Link from 'next/link'
import { Check, Wallet, FolderOpen, Clock } from 'lucide-react'
import { formatCurrency, formatDate, loanRef } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'
import type { Loan } from '@/entities/loan'
import type { AuthUser } from '@/entities/user'

const cardCls = 'bg-white dark:bg-brand-card border border-brand-border rounded-lg'

export interface RecentActivityProps {
  recentActivity: Loan[]
  activeLoan: Loan | null
  isLoading: boolean
  user: AuthUser | null
  kycApproved: boolean
}

/** Ultimos movimientos y los datos de la cuenta. */
export function RecentActivity({
  recentActivity,
  activeLoan,
  isLoading,
  user,
  kycApproved,
}: RecentActivityProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Recent activity */}
        <div className={`lg:col-span-2 ${cardCls} p-6`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-brand-primary dark:text-white">
              Actividad Reciente
            </h3>
            <Link href="/loans" className="text-sm text-brand-accent font-medium hover:underline">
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
            <div className="py-12 text-center">
              <FolderOpen
                className="h-10 w-10 text-gray-300 dark:text-gray-600 mb-3"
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
                    <p className="text-xs text-gray-500 dark:text-gray-400">{loan.status}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Account data */}
        <div className="space-y-6">
          {/* Pre-approval promo */}
          {kycApproved && !activeLoan && (
            <div
              className={`${cardCls} p-6 border border-brand-secondary/50 relative overflow-hidden bg-linear-to-br from-white dark:from-brand-card to-yellow-50 dark:to-yellow-900/10`}
            >
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand-secondary/20 rounded-full blur-xl" />
              <div className="relative z-10">
                <span className="inline-block px-2 py-0.5 bg-brand-secondary/10 text-yellow-800 dark:text-brand-secondary text-xs font-medium rounded mb-3 uppercase tracking-wider">
                  Disponible
                </span>
                <h3 className="text-xl font-bold text-brand-primary dark:text-white mb-2">
                  Solicita tu préstamo
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Estás verificado. Pide desde{' '}
                  <strong className="text-brand-primary dark:text-brand-secondary">S/ 100</strong>{' '}
                  hasta{' '}
                  <strong className="text-brand-primary dark:text-brand-secondary">S/ 500</strong>{' '}
                  con aprobación en minutos.
                </p>
                <Link
                  href="/request-loan"
                  className="w-full bg-brand-secondary text-brand-primary font-medium py-3 rounded-lg text-sm cursor-pointer hover:bg-brand-secondary-hover transition-colors flex items-center justify-center"
                >
                  Ver Oferta
                </Link>
              </div>
            </div>
          )}

          {/* Account summary */}
          <div className={`${cardCls} p-6`}>
            <h3 className="text-base font-semibold text-brand-primary dark:text-white mb-4">
              Datos de Cuenta
            </h3>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i, idx, arr) => (
                  <div
                    key={i}
                    className={`flex justify-between items-center ${idx < arr.length - 1 ? 'pb-3 border-b border-brand-border' : ''}`}
                  >
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { label: 'Titular', value: user ? `${user.firstName} ${user.lastName}` : '–' },
                  { label: 'Email', value: user?.email ?? '–' },
                  {
                    label: 'Email',
                    value: user?.emailVerified
                      ? '✓ Email verificado'
                      : '⚠ Pendiente de verificación',
                  },
                  {
                    label: 'Estado KYC',
                    value: kycApproved ? '✓ Identidad verificada' : 'Pendiente de verificación',
                  },
                ].map((item, i, arr) => (
                  <div
                    key={`${item.label}-${i}`}
                    className={`flex justify-between items-center ${i < arr.length - 1 ? 'pb-3 border-b border-brand-border' : ''}`}
                  >
                    <span className="text-sm text-gray-500 dark:text-gray-400">{item.label}</span>
                    <span
                      className={`text-sm font-medium text-right max-w-[55%] truncate ${
                        item.value.startsWith('✓')
                          ? 'text-green-600 dark:text-green-400'
                          : item.value.startsWith('⚠')
                            ? 'text-amber-500'
                            : 'text-gray-800 dark:text-gray-200'
                      }`}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
