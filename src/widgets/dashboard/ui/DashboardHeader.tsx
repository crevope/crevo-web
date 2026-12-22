'use client'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { givenName } from '@/shared/lib/utils'

export interface DashboardHeaderProps {
  unreadCount: number
  firstName: string
}

/** El saludo —unico h1 de la pagina— y la campana. El boton de solicitar
 *  vivia aqui y lo ofrece la etapa, que ademas sabe si el cliente puede. */
export function DashboardHeader({ unreadCount, firstName }: DashboardHeaderProps) {
  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-primary dark:text-white tracking-tight">
            Hola, {givenName(firstName)}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/notifications"
            className="w-10 h-10 rounded-xl bg-white dark:bg-brand-card border border-brand-border flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors relative"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-brand-card" />
            )}
          </Link>
        </div>
      </div>
    </>
  )
}
