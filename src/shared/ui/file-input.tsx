'use client'

import * as React from 'react'
import { Paperclip, X } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'

interface Props extends Omit<React.ComponentProps<'input'>, 'type' | 'className'> {
  label: string
  className?: string
}

// El control nativo de archivo no se puede estilar: va oculto detrás de un boton.
export function FileInput({ label, className, name, accept, onChange, ...props }: Props) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = React.useState('')

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFileName(event.target.files?.[0]?.name ?? '')
    onChange?.(event)
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = ''
    setFileName('')
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        onChange={handleChange}
        className="sr-only"
        {...props}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer shrink-0"
      >
        <Paperclip className="h-4 w-4" aria-hidden="true" />
        {label}
      </Button>
      {fileName && (
        <>
          <span className="text-sm text-brand-text-muted truncate">{fileName}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={clear}
            aria-label="Quitar el archivo"
            className="cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </>
      )}
    </div>
  )
}
