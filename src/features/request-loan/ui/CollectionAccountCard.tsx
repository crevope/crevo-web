'use client'

import { toast } from 'sonner'
import type { CollectionAccount } from '@/entities/loan/model/types'
import { Button } from '@/shared/ui/button'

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
      <p className="font-semibold">
        {account.bankId} · {account.currency}
      </p>
      <p>Titular: {account.holder}</p>
      {fields.map(
        ([label, value]) =>
          value && (
            <div key={label} className="space-y-1">
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
              <p className="break-all">{value}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => copy(value)}
              >
                Copiar {label?.toLowerCase()}
              </Button>
            </div>
          ),
      )}
    </div>
  )
}
