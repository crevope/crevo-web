'use client'

import { usePathname } from 'next/navigation'
import { ThemeProvider } from 'next-themes'

/**
 * El sitio arranca en tema oscuro, pero las paginas de marketing son claras
 * porque asi resolvio la paleta del kit de diseno. Sin forzarlo, los
 * componentes compartidos que si leen el tema (el aviso de cookies) se pintan
 * oscuros sobre una pagina clara y su texto baja a 1,1:1.
 *
 * `forcedTheme` tiene que ir en el proveedor que manda sobre el <html>, no en
 * uno anidado mas abajo: anidado, el de la raiz vuelve a aplicar el suyo al
 * montar y gana.
 */

/** Rutas del grupo (marketing), que corren sobre el kit y son claras. */
const CLARAS = new Set(['/'])

export function AppThemeProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname()
  const forzado = pathname && CLARAS.has(pathname) ? 'light' : undefined

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
      forcedTheme={forzado}
    >
      {children}
    </ThemeProvider>
  )
}
