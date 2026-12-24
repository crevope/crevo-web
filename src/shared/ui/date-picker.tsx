'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarIcon } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import { Calendar } from '@/shared/ui/calendar'
import { Popover, PopoverTrigger, PopoverContent } from '@/shared/ui/popover'
import { cn } from '@/shared/lib/utils'

interface Props {
  /** Nombre del campo oculto: el formulario sigue recibiendo yyyy-MM-dd. */
  name: string
  id?: string
  placeholder?: string
  /** Matcher de react-day-picker para los dias que no se pueden elegir. */
  disabled?: React.ComponentProps<typeof Calendar>['disabled']
  className?: string
}

export function DatePicker({
  name,
  id,
  placeholder = 'Elige la fecha',
  disabled,
  className,
}: Props) {
  const [date, setDate] = React.useState<Date | undefined>()
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <input type="hidden" name={name} value={date ? format(date, 'yyyy-MM-dd') : ''} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              id={id}
              className={cn(
                'w-full justify-start font-normal cursor-pointer',
                !date && 'text-brand-text-muted',
                className,
              )}
            >
              <CalendarIcon className="h-4 w-4" aria-hidden="true" />
              {date ? format(date, "d 'de' MMMM 'de' yyyy", { locale: es }) : placeholder}
            </Button>
          }
        />
        <PopoverContent>
          <Calendar
            mode="single"
            selected={date}
            onSelect={(value) => {
              setDate(value)
              setOpen(false)
            }}
            disabled={disabled}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    </>
  )
}
