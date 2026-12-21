'use client'
import Link from 'next/link'
import { HandCoins, Wallet, Headphones, ArrowLeftRight } from 'lucide-react'
import type { Loan } from '@/entities/loan'

const cardCls = 'bg-white dark:bg-brand-card border border-brand-border rounded-lg'

export interface QuickAccessProps {
  activeLoan: Loan | null
}

/** Accesos rapidos a las secciones del portal. */
export function QuickAccess({ activeLoan }: QuickAccessProps) {
  return (
    <>
      <div>
        <h3 className="text-lg font-semibold text-brand-primary dark:text-white mb-4">
          Accesos Rápidos
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              icon: HandCoins,
              label: 'Solicitar Préstamo',
              color: 'text-brand-accent',
              bg: 'bg-brand-accent/10',
              href: '/request-loan',
              hoverBorder: 'hover:border-brand-accent',
            },
            {
              icon: Wallet,
              label: 'Mis Préstamos',
              color: 'text-brand-primary dark:text-brand-secondary',
              bg: 'bg-brand-primary/5 dark:bg-brand-secondary/10',
              href: '/loans',
              hoverBorder: 'hover:border-brand-primary dark:hover:border-brand-secondary',
            },
            {
              icon: ArrowLeftRight,
              label: 'Hacer Pago',
              color: 'text-brand-primary dark:text-brand-secondary',
              bg: 'bg-brand-primary/5 dark:bg-brand-secondary/10',
              href: activeLoan ? `/loans/${activeLoan.id}/pay` : '/loans',
              hoverBorder: 'hover:border-brand-primary dark:hover:border-brand-secondary',
            },
            {
              icon: Headphones,
              label: 'Ayuda',
              color: 'text-brand-primary dark:text-brand-secondary',
              bg: 'bg-brand-primary/5 dark:bg-brand-secondary/10',
              href: '#',
              hoverBorder: 'hover:border-brand-primary dark:hover:border-brand-secondary',
            },
          ].map((item) => {
            const ItemIcon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`${cardCls} p-4 flex flex-col items-center justify-center gap-3 ${item.hoverBorder} transition-colors group`}
              >
                <div
                  className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center group-hover:scale-105 transition-transform`}
                >
                  <ItemIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-brand-primary dark:group-hover:text-white text-center">
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </>
  )
}
