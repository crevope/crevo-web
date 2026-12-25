'use client'

import * as React from 'react'
import { DayPicker } from 'react-day-picker'
import { es } from 'react-day-picker/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

function Calendar({
  className,
  classNames,
  ...props
}: Readonly<React.ComponentProps<typeof DayPicker>>) {
  return (
    <DayPicker
      locale={es}
      showOutsideDays
      className={cn('p-1', className)}
      classNames={{
        months: 'flex flex-col',
        month: 'space-y-3',
        month_caption: 'flex justify-center items-center h-8',
        caption_label: 'text-sm font-medium text-brand-primary dark:text-white capitalize',
        nav: 'flex items-center justify-between absolute inset-x-1 top-1',
        button_previous:
          'h-7 w-7 rounded-md cursor-pointer inline-flex items-center justify-center text-brand-text-muted hover:bg-brand-primary/10 dark:hover:bg-brand-secondary/20 disabled:opacity-40 disabled:cursor-not-allowed',
        button_next:
          'h-7 w-7 rounded-md cursor-pointer inline-flex items-center justify-center text-brand-text-muted hover:bg-brand-primary/10 dark:hover:bg-brand-secondary/20 disabled:opacity-40 disabled:cursor-not-allowed',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-9 text-xs font-normal text-brand-text-muted capitalize',
        week: 'flex w-full mt-1',
        day: 'w-9 h-9 p-0',
        day_button:
          'w-9 h-9 rounded-md cursor-pointer text-sm text-brand-primary dark:text-white hover:bg-brand-primary/10 dark:hover:bg-brand-secondary/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent',
        selected:
          '[&>button]:bg-brand-primary [&>button]:text-white dark:[&>button]:bg-brand-secondary dark:[&>button]:text-brand-primary',
        today: '[&>button]:font-semibold [&>button]:underline',
        outside: '[&>button]:text-brand-text-muted [&>button]:opacity-50',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, ...rest }) =>
          orientation === 'left' ? (
            <ChevronLeft className="h-4 w-4" {...rest} />
          ) : (
            <ChevronRight className="h-4 w-4" {...rest} />
          ),
      }}
      {...props}
    />
  )
}

export { Calendar }
