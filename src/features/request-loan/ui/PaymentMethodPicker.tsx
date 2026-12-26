'use client'

import Image from 'next/image'
import { CreditCard, Landmark } from 'lucide-react'
import { RadioGroup, RadioCard } from '@/shared/ui/radio-group'
import type { SelectablePaymentMethod } from '../model/useCollectionAccounts'

// Yape y Plin llevan su logo oficial; tarjeta y transferencia no son una marca.
const LOGOS: Partial<Record<SelectablePaymentMethod, string>> = {
  YAPE: '/logos/yape.png',
  PLIN: '/logos/plin.png',
}

const ICONS = {
  CARD: CreditCard,
  BANK_TRANSFER: Landmark,
} as const

interface Props {
  method: SelectablePaymentMethod
  methods: ReadonlyArray<{ id: SelectablePaymentMethod; label: string }>
  onChange: (method: SelectablePaymentMethod) => void
}

export function PaymentMethodPicker({ method, methods, onChange }: Props) {
  return (
    <RadioGroup
      value={method}
      onValueChange={(value) => onChange(value as SelectablePaymentMethod)}
      aria-label="Medio de pago"
      className="grid-cols-2 md:grid-cols-4"
    >
      {methods.map(({ id, label }) => {
        const logo = LOGOS[id]
        const Icon = ICONS[id as keyof typeof ICONS]
        return (
          <RadioCard key={id} value={id} showIndicator={false} className="p-3">
            <span className="flex items-center gap-2.5">
              {logo ? (
                <Image src={logo} alt="" width={28} height={28} className="rounded-md shrink-0" />
              ) : (
                <span className="w-7 h-7 shrink-0 rounded-md bg-brand-primary/10 dark:bg-brand-secondary/20 flex items-center justify-center">
                  <Icon
                    className="h-4 w-4 text-brand-primary dark:text-brand-secondary"
                    aria-hidden="true"
                  />
                </span>
              )}
              <span className="text-sm font-medium text-brand-primary dark:text-white">
                {label}
              </span>
            </span>
          </RadioCard>
        )
      })}
    </RadioGroup>
  )
}
