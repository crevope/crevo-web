'use client'

import * as React from 'react'
import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'

import { cn } from '@/shared/lib/utils'

function RadioGroup({ className, ...props }: Readonly<RadioGroupPrimitive.Props>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn('grid gap-3', className)}
      {...props}
    />
  )
}

interface RadioCardProps extends Omit<RadioPrimitive.Root.Props, 'children'> {
  children: React.ReactNode
  /** Circulo de seleccion a la derecha. Sobra cuando la tarjeta ya se ve elegida. */
  showIndicator?: boolean
}

// Tarjeta seleccionable: el area entera es el control, con teclado y aria de base-ui.
function RadioCard({
  className,
  children,
  showIndicator = true,
  ...props
}: Readonly<RadioCardProps>) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-card"
      className={cn(
        'group w-full cursor-pointer rounded-lg border-2 border-brand-border bg-white p-4 text-left transition-all',
        'hover:bg-gray-50 dark:bg-brand-surface dark:hover:bg-brand-border/30',
        'data-[checked]:border-brand-primary data-[checked]:bg-brand-primary/5',
        'dark:data-[checked]:border-brand-secondary dark:data-[checked]:bg-brand-secondary/5',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="min-w-0">{children}</span>
        {showIndicator && (
          <span className="w-5 h-5 shrink-0 rounded-full border-2 border-gray-300 dark:border-gray-500 flex items-center justify-center transition-colors group-data-[checked]:border-brand-primary dark:group-data-[checked]:border-brand-secondary">
            <RadioPrimitive.Indicator className="w-2.5 h-2.5 rounded-full bg-brand-primary dark:bg-brand-secondary" />
          </span>
        )}
      </span>
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioCard }
