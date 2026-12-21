'use client'
import Link from 'next/link'
import { Bell, Plus } from 'lucide-react'
import type { Loan } from '@/entities/loan'

export interface DashboardHeaderProps {
  unreadCount: number
  kycApproved: boolean
  activeLoan: Loan | null
}

/** Titulo, campana de notificaciones y el acceso a solicitar. */
export function DashboardHeader({ unreadCount, kycApproved, activeLoan }: DashboardHeaderProps) {
  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand-primary dark:text-white mb-1 tracking-tight">
            Resumen de tu cuenta
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Aquí tienes el estado actual de tus finanzas y préstamos en Soles.
          </p>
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
          {kycApproved && !activeLoan && (
            <Link
              href="/request-loan"
              className="bg-brand-secondary text-brand-primary font-medium px-6 py-2 rounded-lg cursor-pointer flex items-center gap-2 hover:bg-brand-secondary-hover transition-colors"
            >
              <Plus className="h-3 w-3" aria-hidden="true" /> Nuevo Préstamo
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
