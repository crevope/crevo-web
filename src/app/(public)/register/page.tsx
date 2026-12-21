import Link from 'next/link'
import { Check, Landmark, Lock } from 'lucide-react'
import { RegisterForm } from '@/features/auth'
import { fetchPublicTariff } from '@/features/tariff/api/publicTariff.server'
import { AuthHeader } from '@/shared/ui/auth-header'
import { CURRENT_YEAR } from '@/shared/lib/constants'
import { buildMetadata } from '@/shared/seo/buildMetadata'

// noindex: account creation flow. Same rationale as /login.
export const metadata = buildMetadata({
  title: 'Crear cuenta',
  description: 'Regístrate en Crevo en menos de 2 minutos y solicita tu primer préstamo online.',
  path: '/register',
  index: false,
})

// La edad se lee del tarifario al prerenderizar. Diez minutos como el resto
// del sitio: el dato solo cambia con un despliegue, pero así la página no
// queda congelada en el build para siempre.
export const revalidate = 600

export default async function RegisterPage() {
  const tarifario = await fetchPublicTariff()
  // `eligibility?` y no `eligibility.`: web y backend despliegan por separado,
  // así que hay una ventana en la que esta página habla con un backend que
  // todavía no publica el bloque. Sin el encadenamiento, /register revienta
  // al prerenderizar durante esa ventana.
  const edadMinima = tarifario?.eligibility?.minimumAge ?? null

  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased overflow-x-hidden relative transition-colors duration-300">
      <AuthHeader cta={{ label: 'Iniciar sesión', href: '/login' }} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 flex items-center justify-center">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-0 bg-brand-card shadow-sm overflow-hidden border border-gray-200 dark:border-white/6">
          {/* Panel plano. Fuera las dos manchas difuminadas, la cápsula con
              puntito que late, el degradado dorado sobre «Soles», los
              círculos de icono, y sobre todo el «+1M · Más de 1 millón de
              peruanos satisfechos» con tres caras de banco de imágenes: esa
              cifra no sale de ningún sitio.

              Lo que queda son hechos del producto, que es lo que necesita
              saber quien está decidiendo si crea la cuenta. */}
          {/* Agrupado arriba, no separado a los extremos. Con `justify-between`
              quedaba un hueco de ~250px entre el titulo y las viñetas. Aqui NO
              se centra como en /login: este formulario es mucho mas alto que su
              panel, y centrarlo hunde el mensaje de bienvenida por debajo del
              pliegue. */}
          <div className="hidden lg:flex flex-col justify-start gap-12 bg-brand-primary p-10 text-white">
            <div>
              <h1 className="text-3xl font-semibold mb-4 leading-tight">Crea tu cuenta de Crevo</h1>
              <p className="text-gray-300 text-base leading-relaxed max-w-md">
                Tu primer préstamo va de S/ 100 a S/ 500. Ves la cuota, las fechas y la TCEA antes
                de firmar nada.
              </p>
            </div>

            <ul className="space-y-4 text-sm mt-10">
              <li className="flex items-start gap-3">
                <Check
                  className="h-4 w-4 mt-0.5 shrink-0 text-brand-secondary"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Validas tu identidad con DNI o carné de extranjería, desde el celular.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check
                  className="h-4 w-4 mt-0.5 shrink-0 text-brand-secondary"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  El dinero llega a tu cuenta bancaria o a tu CCI, con la comisión de desembolso ya
                  descontada y a la vista.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check
                  className="h-4 w-4 mt-0.5 shrink-0 text-brand-secondary"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Puedes adelantar cuotas cuando quieras: los intereses futuros se descuentan.
                </span>
              </li>
            </ul>

            <p className="text-xs text-gray-400 mt-10 flex items-center gap-2">
              <Landmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Sujeto obligado ante la UIF-Perú · Cumple la Ley 29733
            </p>
          </div>

          {/* ── Right Form ────────────────────────────────────────────── */}
          <div className="p-8 sm:p-10 flex flex-col justify-center bg-brand-card">
            <div className="mb-5">
              <h2 className="text-xl sm:text-2xl font-semibold text-brand-primary dark:text-white mb-1">
                Crear tu cuenta
              </h2>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Toma un par de minutos. Necesitas tu DNI y una cuenta bancaria a tu nombre.
              </p>
            </div>

            <RegisterForm edadMinima={edadMinima} />

            <div className="mt-5 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                ¿Ya tienes una cuenta?{' '}
                <Link
                  href="/login"
                  className="text-brand-primary dark:text-brand-secondary font-medium hover:underline ml-1"
                >
                  Iniciar sesión
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-5 px-4 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center justify-center gap-2">
          <Lock className="h-3 w-3" aria-hidden="true" />© {CURRENT_YEAR} Crevo · Sujeto Obligado
          ante la UIF-Perú
        </p>
      </footer>
    </div>
  )
}
