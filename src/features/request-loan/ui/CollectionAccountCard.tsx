'use client'

import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import type { CollectionAccount } from '@/entities/loan/model/types'

export function CollectionAccountCard({ account }: { account: CollectionAccount }) {
  const fields =
    account.accountType === 'BANK'
      ? [
          ['Número de cuenta', account.accountNumber],
          ['CCI', account.cci],
        ]
      : [['Teléfono', account.phone]]

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast.success('Dato copiado')
    } catch {
      toast.error('No se pudo copiar el dato')
    }
  }

  return (
    <div className="p-3 rounded-lg border border-brand-border space-y-2 text-sm text-brand-primary dark:text-white">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-semibold">{account.bankId}</p>
        <p className="text-xs text-brand-text-muted">{account.currency}</p>
      </div>
      <p className="text-xs text-brand-text-muted">{account.holder}</p>
      {fields.map(
        ([label, value]) =>
          value && (
            // La fila entera copia: un objetivo grande y sin botón que robe alto.
            <button
              key={label}
              type="button"
              onClick={() => copy(value)}
              aria-label={`Copiar ${label?.toLowerCase()}`}
              className="w-full flex items-center justify-between gap-3 rounded-md border border-brand-border px-3 py-2 text-left cursor-pointer transition-colors hover:border-brand-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              <span className="min-w-0">
                <span className="block text-xs text-brand-text-muted">{label}</span>
                <span className="block break-all font-medium">{value}</span>
              </span>
              <Copy className="h-4 w-4 shrink-0 text-brand-text-muted" aria-hidden="true" />
            </button>
          ),
      )}
    </div>
  )
}
