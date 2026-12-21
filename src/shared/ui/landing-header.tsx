'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useAuthStore } from '@/features/auth'
import { LandingThemeToggle } from './landing-theme-toggle'
import { Logo } from './Logo'
import { shortName } from '@/shared/lib/utils'
import { useIsClient } from '@/shared/hooks/useIsClient'

/**
 * Public navigation entries. Order is the funnel order — calculator first
 * (high-intent), then transactional content (Tarifas), then educational
 * (Blog / FAQ), then About last (lowest intent).
 *
 * Mobile shows the same set inside a slide-down panel; desktop renders
 * inline starting at `md` (768px) where there's enough horizontal room.
 */
const NAV_LINKS = [
  { href: '/simulador', label: 'Simulador' },
  { href: '/tarifas', label: 'Tarifas' },
  { href: '/blog', label: 'Blog' },
  { href: '/sobre-nosotros', label: 'Nosotros' },
  { href: '/preguntas-frecuentes', label: 'Ayuda' },
] as const

export function LandingHeader() {
  const pathname = usePathname()
  const { user, isAuthenticated, loadUser } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  // `mounted` gates the auth-dependent CTA so SSR and the first client render
  // emit the SAME markup (the guest "Iniciar sesión" button). React would
  // otherwise mismatch when localStorage already has a logged-in user: the
  // server has no way to know, so it would render the guest button while the
  // client immediately renders the dashboard avatar — that's a hard
  // hydration error in Next 16. Once `mounted` is true we can safely show
  // the authenticated CTA based on the in-memory store value.
  const mounted = useIsClient()

  // Hydrate the auth store from localStorage on mount. This is the actual
  // side effect (the `mounted` gate above is purely a render fence).
  useEffect(() => {
    loadUser()
  }, [loadUser])

  const closeMobile = () => setMobileOpen(false)

  // El menú se cierra al cambiar de ruta. Antes se aproximaba cerrándolo en
  // el onClick de cada enlace; eso deja el panel abierto si la navegación sale
  // de cualquier otro sitio. El onClick se mantiene porque pulsar el logo
  // estando ya en la portada no cambia el pathname y no dispararía esto.
  //
  // Se ajusta durante el render y no en un efecto: con el efecto, el panel se
  // pinta una vez abierto sobre la página nueva y se cierra en un segundo
  // render. React documenta este patrón en «You Might Not Need an Effect», y
  // el lint del compilador rechaza el setState dentro del efecto.
  const [rutaPrevia, setRutaPrevia] = useState(pathname)
  if (rutaPrevia !== pathname) {
    setRutaPrevia(pathname)
    setMobileOpen(false)
  }

  // Escape cierra el panel: es lo que espera cualquiera que lo haya abierto
  // sin querer, y sin esto la única salida es acertarle a la X.
  useEffect(() => {
    if (!mobileOpen) return
    const alPulsarTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', alPulsarTecla)
    return () => document.removeEventListener('keydown', alPulsarTecla)
  }, [mobileOpen])

  // La página en la que estás se marca en la navegación. Sin esto los cinco
  // enlaces se ven igual en las cinco páginas y no hay forma de saber dónde
  // estás parado.
  // Coincidencia por seccion, no exacta. Con `pathname === href`, estando en
  // /blog/mi-articulo la pestana «Blog» se apagaba: el lector pierde de vista
  // en que seccion esta justo cuando mas abajo ha llegado. Ninguna ruta del
  // menu es prefijo de otra, asi que startsWith no produce falsos positivos.
  const esActiva = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  const showAuthedCta = mounted && isAuthenticated && user

  return (
    <header className="w-full fixed top-0 left-0 z-50 bg-white/95 dark:bg-brand-surface/95 backdrop-blur-md border-b border-gray-200/50 dark:border-brand-border/50">
      <div className="w-full py-4 px-4 sm:px-8 lg:px-16 xl:px-20 flex justify-between items-center">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center text-brand-primary dark:text-white"
          onClick={closeMobile}
        >
          <Logo size={32} />
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-5 lg:gap-6"
        >
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={esActiva(l.href) ? 'page' : undefined}
              className={
                esActiva(l.href)
                  ? 'text-sm font-medium text-brand-primary dark:text-brand-secondary border-b-2 border-brand-secondary pb-0.5'
                  : 'text-sm text-gray-600 dark:text-gray-400 hover:text-brand-primary dark:hover:text-brand-secondary transition-colors'
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Right side: theme toggle + auth CTA + (mobile) hamburger */}
        <div className="flex items-center gap-3 sm:gap-4">
          <LandingThemeToggle />

          <div className="w-px h-4 bg-brand-border hidden md:block" />

          {showAuthedCta ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-brand-primary dark:text-white border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
              onClick={closeMobile}
            >
              <div className="w-6 h-6 rounded-full bg-brand-primary dark:bg-brand-secondary flex items-center justify-center">
                <span className="text-[10px] font-bold text-brand-secondary dark:text-brand-primary uppercase">
                  {user.firstName?.trim().charAt(0) ?? 'U'}
                </span>
              </div>
              <span className="hidden sm:block">{shortName(user.firstName, user.lastName)}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-4 py-1.5 text-sm font-medium text-brand-primary dark:text-brand-secondary border border-brand-primary dark:border-brand-secondary rounded-lg hover:bg-brand-primary dark:hover:bg-brand-secondary hover:text-white dark:hover:text-brand-primary transition-all"
              onClick={closeMobile}
            >
              Iniciar sesión
            </Link>
          )}

          {/* Mobile hamburger — only renders below `md` */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            className="md:hidden w-11 h-11 rounded-lg flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer — slides down inside the header background. Kept
          inline (no portal) so it inherits the same sticky/blur styling. */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navegación móvil"
          className="md:hidden border-t border-gray-200/50 dark:border-brand-border/50 px-4 py-3"
        >
          <ul className="flex flex-col">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={closeMobile}
                  aria-current={esActiva(l.href) ? 'page' : undefined}
                  className={
                    esActiva(l.href)
                      ? 'flex items-center min-h-[44px] text-sm font-medium text-brand-primary dark:text-brand-secondary'
                      : 'flex items-center min-h-[44px] text-sm text-gray-700 dark:text-gray-300 hover:text-brand-primary dark:hover:text-brand-secondary transition-colors'
                  }
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
