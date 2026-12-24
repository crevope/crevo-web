'use client'

import { Button } from '@/shared/ui/button'
import type { SelectablePaymentMethod } from '../model/useCollectionAccounts'

interface Props {
  method: SelectablePaymentMethod
  methods: ReadonlyArray<{ id: SelectablePaymentMethod; label: string }>
  onChange: (method: SelectablePaymentMethod) => void
}

export function PaymentMethodSelector({ method, methods, onChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-brand-primary dark:text-white">Medio de pago</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Medio de pago">
        {methods.map(({ id, label }) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={method === id ? 'default' : 'outline'}
            aria-pressed={method === id}
            className="cursor-pointer"
            onClick={() => onChange(id)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
