'use client'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/ui/button'

export interface DashboardLoadErrorProps {
  onRetry: () => void
}

/**
 * Lo que se ve cuando no pudimos leer la cuenta. Dice que el fallo es
 * nuestro y no afirma nada sobre el prestamo del cliente: antes, con la
 * lista vacia, la pantalla le ofrecia verificar su identidad y pedir su
 * primer prestamo aunque tuviera uno activo.
 */
export function DashboardLoadError({ onRetry }: DashboardLoadErrorProps) {
  return (
    <div
      className="rounded-lg border border-brand-border bg-brand-card p-6"
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <div className="flex-1">
          <h2 className="font-semibold text-brand-text">No pudimos cargar tu información</h2>
          <p className="mt-1 text-sm text-brand-text-muted">
            El problema es nuestro, no de tu cuenta. Tus préstamos y pagos siguen igual. Vuelve a
            intentarlo en un momento.
          </p>
          <Button onClick={onRetry} className="mt-4 gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
        </div>
      </div>
    </div>
  )
}
