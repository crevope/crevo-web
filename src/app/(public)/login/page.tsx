import Link from 'next/link'
import { Lock, ShieldCheck, Landmark } from 'lucide-react'
import { LoginForm } from '@/features/auth'
import { AuthHeader } from '@/shared/ui/auth-header'
import { CURRENT_YEAR } from '@/shared/lib/constants'
import { buildMetadata } from '@/shared/seo/buildMetadata'

// noindex: login pages have no SEO value (they're transactional, not
// informational) and indexing them dilutes the home page's ranking signal
// for branded queries like "iniciar sesión crevo".
export const metadata = buildMetadata({
  title: 'Iniciar sesión',
  description: 'Accede a tu cuenta de Crevo para gestionar tus préstamos, pagos y cuotas.',
  path: '/login',
  index: false,
})

export default function LoginPage() {
  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased overflow-x-hidden relative transition-colors duration-300">
      <AuthHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-[1100px] flex flex-col lg:flex-row bg-brand-card shadow-sm overflow-hidden border border-brand-border min-h-[640px]">
          {/* ── Left Hero ─────────────────────────────────────────────── */}
          {/* Panel plano, sin manchas difuminadas ni ilustración. La que
              había era un dibujo de un personaje con monedas de DÓLAR, en
              una financiera que presta soles.

              Lo que ocupa su sitio sirve de algo en una pantalla de acceso:
              el aviso de que Crevo nunca pide la contraseña por fuera. Es lo
              que escribe un banco de verdad, y es la defensa real contra el
              fraude por suplantación. */}
          {/* `justify-center` con separacion, no `justify-between`. La columna del
              formulario va centrada; esta iba separada a los extremos, asi que
              entre el titulo y las viñetas quedaba un hueco de ~250px. Esa
              asimetria entre las dos mitades es lo que hacia que el vacio
              pareciera un fallo y no una decision. */}
          <div className="hidden lg:flex flex-col justify-center gap-12 w-1/2 p-10 bg-brand-primary text-white">
            <div>
              <h1 className="text-3xl font-semibold mb-3 leading-tight">Bienvenido de nuevo</h1>
              <p className="text-gray-300 text-base leading-relaxed max-w-sm">
                Entra para ver tus cuotas, pagar y descargar tu Hoja Resumen.
              </p>
            </div>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Lock
                  className="h-4 w-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Tus datos viajan cifrados y su tratamiento se rige por la Ley 29733.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck
                  className="h-4 w-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Crevo <strong className="font-semibold text-white">nunca</strong> te pedirá tu
                  contraseña por teléfono, correo ni WhatsApp.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Landmark
                  className="h-4 w-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Sujeto obligado ante la UIF-Perú. Si no reconoces un acceso, escríbenos a{' '}
                  <a
                    className="underline hover:text-brand-secondary"
                    href="mailto:soporte@crevo.pe"
                  >
                    soporte@crevo.pe
                  </a>
                  .
                </span>
              </li>
            </ul>
          </div>

          {/* ── Right Form ────────────────────────────────────────────── */}
          <div className="w-full lg:w-1/2 p-8 sm:p-10 flex flex-col justify-center bg-brand-card">
            <div className="max-w-md w-full mx-auto">
              <div className="mb-7 mt-4 lg:mt-0">
                <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-1">
                  Iniciar sesión
                </h2>
                <p className="text-sm text-brand-text-muted">
                  Accede a tu cuenta para gestionar tus préstamos.
                </p>
              </div>

              <LoginForm />

              <div className="text-center mt-7 pt-5 border-t border-brand-border">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  ¿No tienes cuenta?{' '}
                  <Link
                    href="/register"
                    className="text-brand-primary dark:text-brand-accent font-medium hover:underline ml-1"
                  >
                    Regístrate
                  </Link>
                </p>
                <p className="text-xs text-brand-text-muted mt-3">
                  Al continuar, aceptas nuestros{' '}
                  <Link
                    href="/terminos-y-condiciones"
                    className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
                  >
                    Términos de Uso
                  </Link>{' '}
                  y{' '}
                  <Link
                    href="/politica-de-privacidad"
                    className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
                  >
                    Política de Privacidad
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 px-4 text-center">
        <p className="text-xs text-brand-text-muted flex items-center justify-center gap-2">
          <Lock className="h-3 w-3" aria-hidden="true" />© {CURRENT_YEAR} Crevo · Sujeto Obligado
          ante la UIF-Perú
        </p>
      </footer>
    </div>
  )
}
