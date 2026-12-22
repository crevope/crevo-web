import presentation from '@/shared/ui/public-presentation.module.css'
import Link from 'next/link'
import { AlertCircle, ArrowRight, Receipt } from 'lucide-react'
import { LandingHeader } from '@/shared/ui/landing-header'
import { LandingFooter } from '@/shared/ui/landing-footer'
import { TariffTable } from '@/features/tariff/ui/TariffTable'
import { fetchPublicTariff } from '@/features/tariff/api/publicTariff.server'
import { buildMetadata } from '@/shared/seo/buildMetadata'
import { JsonLd } from '@/shared/seo/JsonLd'
import { breadcrumbSchema } from '@/shared/seo/schemas/breadcrumb'
import { Button } from '@/shared/ui/button'

export const metadata = buildMetadata({
  title: 'Tarifario',
  description:
    'Tarifario público de Crevo: TEA por producto, comisiones, IGV, techo BCRP vigente y gastos de cobranza. Cumple SBS Res. 3274-2017 y Ley 28587.',
  path: '/tarifas',
  keywords: ['tarifas crevo', 'tea préstamos perú', 'comisiones préstamos', 'tasa máxima bcrp'],
})

/**
 * Tarifario público. Obligatorio bajo:
 *   - SBS Res. 3274-2017 (Reglamento de Transparencia de Información)
 *   - Ley 28587 (Protección al Consumidor de Servicios Financieros)
 *   - Art. 5 y 6 del Código del Consumidor (Ley 29571)
 *
 * Las cifras se leen EN EL SERVIDOR y salen dentro del HTML. Antes la tabla se
 * hidrataba con `/api/tariff` desde el navegador, así que lo único que servía
 * esta página era la palabra «Cargando»: ni una TEA, ni el techo BCRP, ni una
 * comisión. Una obligación de transparencia que depende de que al visitante le
 * funcione el JavaScript no está cumplida, y un buscador no indexaba nada.
 *
 * `revalidate = 600` como el resto del sitio: los valores viven en la base y
 * cambian sin desplegar, así que la página se regenera sola. Un `no-store`
 * explícito en cualquier fetch de esta ruta la volvería dinámica entera.
 */
export const revalidate = 600

const breadcrumb = breadcrumbSchema([{ name: 'Tarifario', path: '/tarifas' }])

export default async function TariffPage() {
  const tarifario = await fetchPublicTariff()

  // `effectiveFrom?` y no `effectiveFrom.`: backend y web despliegan por
  // separado, así que hasta que el backend lo sirva llega `undefined` y la
  // página no afirma ninguna vigencia, que es el comportamiento correcto.
  const vigenteDesde = tarifario?.effectiveFrom
    ? new Date(tarifario.effectiveFrom).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : null

  return (
    <div
      className={`bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased ${presentation.motion}`}
    >
      <JsonLd id="ld-breadcrumb" data={breadcrumb} />

      <LandingHeader />

      <main
        className={`flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-12 ${presentation.page}`}
      >
        <header>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/30 text-xs font-semibold text-brand-primary dark:text-brand-accent uppercase tracking-wider mb-5">
            <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
            Tarifario
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-brand-primary dark:text-white tracking-tight mb-4">
            Todo lo que cuesta un préstamo Crevo
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl">
            Las tasas (TEA), comisiones, IGV y gastos de cobranza vigentes. Lo que ves aquí son los
            máximos publicados; tu tasa y tu costo real se calculan en el{' '}
            <Link
              href="/simulador"
              className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
            >
              simulador
            </Link>{' '}
            y quedan detallados en la Hoja Resumen que recibes antes de firmar. Publicado en
            cumplimiento de la Resolución SBS 3274-2017 y la Ley 28587.
          </p>
          {/* La fecha sale de `effectiveFrom`: el último cambio de una cifra
              publicada. Antes la cabecera decía «Versión 2026-04-15», escrita
              a mano, y el pie «Tarifario actualizado al…» con `publishedAt`,
              que es `new Date()` —la hora de la petición—. Las dos eran
              falsas y encima se contradecían. Si el backend no sirve la
              fecha, no se afirma nada. */}
          {vigenteDesde && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-5 pt-5 border-t border-brand-border">
              Cifras vigentes desde el{' '}
              <strong className="font-semibold text-brand-primary dark:text-brand-secondary">
                {vigenteDesde}
              </strong>
            </p>
          )}
        </header>

        {tarifario ? (
          <TariffTable tariff={tarifario} />
        ) : (
          /* Solo ocurre en un build de CI sin backend (ALLOW_BUILD_WITHOUT_TARIFF).
             En producción el build falla antes de publicar una página de tarifas
             sin tarifas, que es justo lo que pasaba y nadie veía. */
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 p-4">
            <AlertCircle
              className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                No pudimos cargar el tarifario en este momento.
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                Vuelve a intentarlo en unos minutos. Si el problema persiste, escríbenos a{' '}
                <a href="mailto:soporte@crevo.pe" className="underline">
                  soporte@crevo.pe
                </a>
                .
              </p>
            </div>
          </div>
        )}

        <section className="bg-brand-card border border-brand-border rounded-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-3 tracking-tight">
            ¿Cuánto pagarías tú?
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 max-w-xl mx-auto leading-relaxed">
            El tarifario publica los máximos. El simulador te da tu número: cuota, fechas, TEA y
            TCEA, sin registro y sin huella crediticia.
          </p>
          <Button asChild variant="default" size="lg">
            <Link href="/simulador" data-surface="dark">
              Abrir simulador
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}
