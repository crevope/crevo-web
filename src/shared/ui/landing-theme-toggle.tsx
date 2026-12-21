'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'
import { useIsClient } from '@/shared/hooks/useIsClient'

export function LandingThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useIsClient()

  if (!mounted) {
    // placeholder with same size to avoid layout shift
    return <div className="w-11 h-11 ml-2" />
  }

  const isDark = resolvedTheme === 'dark'

  if (!isDark) {
    return (
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Cambiar a tema oscuro"
        className="w-11 h-11 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all ml-2"
      >
        <Moon className="h-4 w-4 text-gray-600" aria-hidden="true" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setTheme('light')}
      aria-label="Cambiar a tema claro"
      /* Sin prefijo `dark:` a proposito: este boton solo se monta cuando el
         tema ya es oscuro (ver el `if (!isDark)` de arriba), asi que los
         tokens se resuelven siempre con sus valores de oscuro. */
      className="w-11 h-11 rounded-lg bg-brand-card hover:bg-brand-border flex items-center justify-center transition-all ml-2"
    >
      <Sun className="h-4 w-4 text-brand-secondary" aria-hidden="true" />
    </button>
  )
}
