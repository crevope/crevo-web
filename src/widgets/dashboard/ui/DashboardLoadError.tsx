'use client'
import { LoadError } from '@/shared/ui/LoadError'

export interface DashboardLoadErrorProps {
  onRetry: () => void
}

/** El aviso del Inicio. Los textos viven en LoadError, que es el de todo el portal. */
export function DashboardLoadError({ onRetry }: DashboardLoadErrorProps) {
  return <LoadError onRetry={onRetry} />
}
