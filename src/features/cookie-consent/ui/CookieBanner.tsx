'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { Button } from '@/shared/ui/button'
import { LEGAL_URLS } from '@/features/legal/lib/legalConstants'
import { useCookieConsent } from '../lib/CookieConsentContext'

// Dialog is only rendered when the user actively opens preferences, so we
// defer its chunk (Radix Dialog + 3 category switches + legal strings) until
// then — the banner stays under 2 KB on first paint instead of pulling the
// full preferences UI with it.
const CookiePreferencesDialog = dynamic(
  () => import('./CookiePreferencesDialog').then((m) => ({ default: m.CookiePreferencesDialog })),
  { ssr: false },
)

/**
 * Aviso de cookies de la primera visita (o cuando sube la versión).
 *
 * Es una **barra**, no una tarjeta flotante. La tarjeta anterior era un
 * `max-w-3xl` centrado abajo con cuatro líneas de texto y tres botones
 * apilados: tapaba la mitad del simulador en escritorio y media pantalla en
 * móvil, y no había forma de ver lo que había debajo sin decidir primero.
 *
 * Dos cambios para que se vea todo:
 *
 *  1. La barra es de una sola línea en escritorio —texto a la izquierda,
 *     acciones a la derecha— y de dos en móvil. El detalle legal completo
 *     vive en la Política de Cookies, enlazada aquí.
 *  2. Mientras está visible **reserva su propio alto** en el `body`, así que
 *     no tapa nada: el final de la página se puede alcanzar con scroll
 *     aunque no se haya decidido. Eso es lo que no hacía la versión
 *     anterior, y por eso el simulador quedaba debajo.
 *
 * Las tres acciones siguen teniendo el mismo peso y el mismo tamaño:
 * rechazar debe ser tan fácil como aceptar (principio de consentimiento
 * libre, Directiva ANPDP).
 */
export function CookieBanner() {
  const { needsDecision, acceptAll, rejectAll, openPreferences } = useCookieConsent()
  const barRef = useRef<HTMLDivElement>(null)

  // Reserva el alto de la barra en el documento. Se mide en vivo porque el
  // texto envuelve distinto según el ancho y el tamaño de letra del
  // visitante; dar un número fijo dejaría contenido tapado en algún móvil.
  useEffect(() => {
    const bar = barRef.current
    if (!needsDecision || !bar) return

    const reservar = () => {
      document.body.style.paddingBottom = `${bar.offsetHeight}px`
    }
    reservar()

    const observador = new ResizeObserver(reservar)
    observador.observe(bar)

    return () => {
      observador.disconnect()
      document.body.style.paddingBottom = ''
    }
  }, [needsDecision])

  return (
    <>
      {/* El dialog se monta siempre — su visibilidad la controla el context. */}
      <CookiePreferencesDialog />

      {needsDecision && (
        <div
          ref={barRef}
          role="dialog"
          aria-live="polite"
          aria-label="Aviso de cookies"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 dark:border-white/10 bg-brand-card shadow-[0_-4px_16px_rgba(10,25,47,0.08)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-8">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed lg:flex-1">
              <span className="font-semibold text-brand-primary dark:text-white">
                Usamos cookies.
              </span>{' '}
              Las necesarias mantienen tu sesión y protegen el sitio. Las analíticas y de marketing
              son opcionales y puedes rechazarlas sin perder nada.{' '}
              <Link
                href={LEGAL_URLS.COOKIES}
                className="text-brand-primary dark:text-brand-secondary hover:underline font-medium whitespace-nowrap"
              >
                Política de Cookies
              </Link>
            </p>

            {/* Mismo tamaño los tres, y en móvil la misma fila: ninguno es
                más fácil de pulsar que otro. */}
            <div className="grid grid-cols-3 lg:flex gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={rejectAll} className="w-full lg:w-auto">
                Rechazar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openPreferences}
                className="w-full lg:w-auto"
              >
                Personalizar
              </Button>
              <Button
                size="sm"
                onClick={acceptAll}
                className="w-full lg:w-auto bg-brand-primary hover:bg-brand-primary-hover text-white dark:bg-brand-secondary dark:hover:bg-[#B8932D] dark:text-brand-primary"
              >
                Aceptar todo
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/**
 * Enlace textual para reabrir el panel desde footer / política de cookies /
 * perfil del usuario. Usar donde necesite un CTA pequeño que permita
 * modificar el consent sin volver a forzar el banner completo.
 */
export function CookieSettingsLink({ className }: { className?: string }) {
  const { openPreferences } = useCookieConsent()
  return (
    <button
      type="button"
      onClick={openPreferences}
      className={
        className ?? 'text-brand-primary dark:text-brand-secondary hover:underline text-sm'
      }
    >
      Gestionar cookies
    </button>
  )
}
