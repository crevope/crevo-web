'use client'

import { Check } from 'lucide-react'
import { Button } from '@/shared/ui/button'

interface Props {
  title: string
  value: string
  onEdit: () => void
}

// Un paso ya resuelto ocupa una linea: lo elegido a la vista y un modo de volver.
export function CompletedStep({ title, value, onEdit }: Props) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-5 h-5 rounded-full bg-brand-primary dark:bg-brand-secondary text-white dark:text-brand-primary flex items-center justify-center shrink-0">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-brand-primary dark:text-white shrink-0">
          {title}
        </span>
        <span className="text-sm text-brand-text-muted truncate">{value}</span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onEdit}
        className="cursor-pointer shrink-0"
      >
        Cambiar
      </Button>
    </div>
  )
}
