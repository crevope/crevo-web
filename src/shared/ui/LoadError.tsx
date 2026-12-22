'use client'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/ui/button'

export interface LoadErrorProps {
  /** Lo que no se pudo leer, visto por el cliente. */
  title?: string
  description?: string
  onRetry?: () => void
}

/**
 * El aviso de "no pudimos leerlo", compartido por el portal.
 *
 * Existe porque el fallo de carga se repetia pantalla por pantalla y cada una
 * lo resolvia a su manera —o no lo resolvia—. Dice dos cosas a proposito: que
 * el fallo es nuestro, y que el dinero del cliente no se ha movido. Quien ve
 * un error en su banca teme lo segundo antes que lo primero.
 */
export function LoadError({
  title = 'No pudimos cargar tu información',
  description = 'El problema es nuestro, no de tu cuenta. Tus préstamos y pagos siguen igual. Vuelve a intentarlo en un momento.',
  onRetry,
}: LoadErrorProps) {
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
          <h2 className="font-semibold text-brand-text">{title}</h2>
          <p className="mt-1 text-sm text-brand-text-muted">{description}</p>
          {onRetry && (
            <Button onClick={onRetry} className="mt-4 gap-2">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reintentar
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
