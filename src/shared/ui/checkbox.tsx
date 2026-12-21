'use client'

import * as React from 'react'
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { CheckIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer w-4 h-4 shrink-0 rounded-[4px] border border-gray-300 dark:border-brand-border bg-white dark:bg-brand-surface transition-colors cursor-pointer',
        'data-checked:bg-brand-primary data-checked:border-brand-primary',
        'dark:data-checked:bg-brand-secondary dark:data-checked:border-brand-secondary',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30 dark:focus-visible:ring-brand-secondary/30',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'flex items-center justify-center',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-white dark:text-brand-primary">
        <CheckIcon className="w-3 h-3 stroke-3" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
