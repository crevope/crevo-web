'use client'
import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'
import { Button } from '@/shared/ui/button'

export default function GlobalError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string }
  reset: () => void
}>) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="es">
      <body className="flex min-h-screen items-center justify-center bg-background p-8 text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Algo salió mal</h2>
          <p className="text-muted-foreground text-sm">
            Ocurrió un error inesperado. Nuestro equipo ya fue notificado.
          </p>
          <Button
            variant="default"
            size="default"

            onClick={reset}
            type="button"
          >
            Intentar de nuevo
          </Button>
        </div>
      </body>
    </html>
  )
}
