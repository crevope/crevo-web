import Link from 'next/link'
import { Check, ArrowRight, Lock, Landmark } from 'lucide-react'
import { HeroSimulator } from '@/widgets/landing-hero'
import { PARAMS_INICIALES } from '@/features/simulator/model/heroDefaults'
import { fetchSimulation } from '@/features/simulator/api/simulate.server'
import { RepresentativeExample } from '@/features/simulator/ui/RepresentativeExample'
import { FaqSection, faqJsonLd } from '@/features/faq'
import { CostsBand } from '@/widgets/landing-costs'
import { Products } from '@/widgets/landing-products'
import { HowItWorks } from '@/widgets/landing-steps'
import { TrustFacts } from '@/widgets/landing-trust'
import { LandingHeader } from '@/shared/ui/landing-header'
import { LandingFooter } from '@/shared/ui/landing-footer'
import { buildMetadata } from '@/shared/seo/buildMetadata'
import { JsonLd } from '@/shared/seo/JsonLd'

// Página SEO principal. El título lleva la marca y la frase que la gente
// busca de verdad, y además el monto: quien busca «préstamo de 300 soles»
// ve el rango en el resultado y no entra para descubrir que no encaja.
//
// La descripción cabe en el fragmento de Google (~155 caracteres) y dice el
// rango REAL del primer préstamo. El «S/. 200 a S/. 2,000» que había aquí
// era falso: Express y Flex prestan de S/ 100 a S/ 500, y sólo Plus llega a
// S/ 2.000, con diez préstamos pagados detrás.
export const metadata = buildMetadata({
  title: 'Crevo — Préstamos online de S/ 100 a S/ 500 en Perú',
  titleAbsolute: true, // skip "%s | Crevo" template — brand already in title
  description:
    'Tu primer préstamo va de S/ 100 a S/ 500, con la cuota y la TCEA a la vista ' +
    'antes de firmar. 100% digital, evaluación en minutos y desembolso a tu ' +
    'cuenta bancaria. Crevo Plus llega a S/ 2.000.',
  path: '/',
  keywords: [
    'préstamos online perú',
    'mini préstamos digitales',
    'préstamos rápidos perú',
    'préstamos por internet',
    'crédito rápido lima',
    'crevo préstamos',
    'préstamos personales online',
    'préstamos sin papeleo',
    'préstamos inmediatos',
    'fintech perú',
  ],
})

/**
 * La portada se prerenderiza y se regenera cada diez minutos (ISR).
 *
 * Estuvo un día en `force-dynamic`, para arreglar que el build no
 * alcanzaba al backend y horneaba las secciones de costos vacías. Fue el
 * arreglo equivocado: `force-dynamic` manda
 * `Cache-Control: private, no-cache, no-store`, así que ninguna visita se
 * servía del CDN —`X-Vercel-Cache: MISS` siempre, TTFB ~500 ms— y el
 * `no-store` además deja la página fuera del bfcache, con lo que volver
 * atrás la rehace entera.
 *
 * Lo que fallaba de verdad era el build, y se arregló donde tocaba: ver
 * `shared/api/backendEndpoint.ts`. Si el tarifario no se puede leer, el
 * build revienta en vez de publicar una portada sin costos.
 *
 * Cuidado al tocar los fetch de esta ruta: un `cache: 'no-store'`
 * explícito en cualquiera de ellos la vuelve dinámica entera y deshace
 * todo esto. Por eso leen con `next: { revalidate }`.
 */
export const revalidate = 600

export default async function LandingPage() {
  // La simulación con la que abre el héroe, calculada aquí para que las
  // cifras salgan en el HTML y nadie vea un «Calculando…».
  const simulacionInicial = await fetchSimulation(PARAMS_INICIALES)

  return (
    <div className="bg-brand-surface w-full min-h-screen m-0 p-0 text-gray-800 dark:text-brand-text antialiased overflow-x-hidden flex flex-col transition-colors duration-300 ease-in-out">
      {/* ═══════════════════════════ HEADER ═══════════════════════════════════ */}
      <LandingHeader />

      {/* ═══════════════════════════ MAIN ═════════════════════════════════════ */}
      <main className="grow w-full flex flex-col pt-20">
        {/* ─── HERO ─────────────────────────────────────────────────────────── */}
        {/* ─── HÉROE + SIMULADOR ────────────────────────────────────────────
            El simulador es la primera pantalla, como en toda la categoría en
            Perú (Solventa, Apurata, Merite, DoctorSol): quien llega quiere
            saber cuánto paga, y el producto se enseña funcionando.

            Conserva el id `simulador` porque el encabezado y varios enlaces
            internos apuntan a #simulador. */}
        <section
          id="simulador"
          className="w-full flex flex-col lg:flex-row lg:items-start gap-12 px-6 sm:px-10 lg:px-16 xl:px-24 pt-28 pb-16 lg:pt-24 lg:pb-20"
        >
          {/* ── Texto ─────────────────────────────────────────────────────── */}
          <div className="w-full lg:w-[44%] max-w-2xl mx-auto lg:mx-0">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-brand-primary dark:text-white">
              Préstamos online en todo el <span className="text-accent-gold">Perú</span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              Tu primer préstamo va de{' '}
              <strong className="text-brand-primary dark:text-brand-secondary">
                S/ 100 a S/ 500
              </strong>
              , con la cuota, las fechas y la TCEA a la vista antes de firmar. Si apruebas, el
              dinero suele llegar a tu cuenta bancaria el mismo día hábil.
            </p>

            {/* Tres hechos comprobables en vez de las píldoras de producto con
                iconito. Los tres productos tienen su propia sección. */}
            <ul className="mb-9 space-y-2.5">
              {[
                'Ves el costo total antes de dar un solo dato',
                'La evaluación tarda menos de diez minutos',
                'El dinero va a tu cuenta bancaria o a tu CCI',
              ].map((linea) => (
                <li
                  key={linea}
                  className="flex items-start gap-3 text-base text-gray-700 dark:text-gray-300"
                >
                  <Check
                    className="h-4 w-4 mt-1 shrink-0 text-brand-primary dark:text-brand-secondary"
                    aria-hidden="true"
                  />
                  {linea}
                </li>
              ))}
            </ul>

            {/* Una sola acción. El simulador trae la suya al final del
                resumen, que es donde la toma quien ya vio el costo; esta es
                para quien ya se decidió. */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Link
                href="/register"
                className="px-7 py-3 bg-brand-primary dark:bg-brand-secondary text-white dark:text-brand-primary font-semibold text-base hover:opacity-90 transition-all flex items-center justify-center gap-2.5"
              >
                Solicitar préstamo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#como-funciona"
                className="px-7 py-3 border border-brand-border text-gray-700 dark:text-gray-300 font-medium text-base hover:border-brand-primary hover:text-brand-primary dark:hover:border-brand-secondary dark:hover:text-brand-secondary transition-all flex items-center justify-center"
              >
                Cómo funciona
              </Link>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-3 flex-wrap pt-6 border-t border-brand-border">
              <span className="flex items-center gap-1.5">
                <Lock className="h-3 w-3" aria-hidden="true" /> Datos protegidos por ley
              </span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1.5">
                <Landmark className="h-3 w-3" aria-hidden="true" /> Sujeto Obligado UIF-Perú
              </span>
            </p>
          </div>

          {/* ── Simulador ─────────────────────────────────────────────────── */}
          <div className="w-full lg:w-[56%]">
            <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-1">
              Simula tu préstamo
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              Sin registrarte y sin afectar tu historial crediticio.
            </p>
            <HeroSimulator inicial={simulacionInicial} />
          </div>
        </section>

        {/* Ejemplo representativo exigido por SBS Res. 3274-2017 y Ley 28587.
            Da un caso concreto con TEA y TCEA incluso a quien no toca los
            controles del simulador. */}
        <section className="w-full px-6 sm:px-10 lg:px-16 xl:px-24 pb-16">
          <RepresentativeExample />
        </section>

        {/* La lista completa de cargos, en banda oscura, antes de hablar de
            productos: quien llegó por el costo lo tiene en la segunda
            pantalla y no tiene que buscarlo en /tarifas. */}
        <CostsBand />

        <Products />

        <HowItWorks />

        <TrustFacts />

        {/* ─── FAQ ──────────────────────────────────────────────────────────── */}
        {/* Single source of truth: same FAQS array drives the visual accordion
            AND the FAQPage JSON-LD that Google may render as rich results. */}
        <FaqSection />
        <JsonLd id="ld-faq" data={faqJsonLd()} />
      </main>

      {/* ═══════════════════════════ FOOTER ═══════════════════════════════════ */}
      {/* Internal-linking value: every legal page (which Google indexes) gets
          a link from the home, and the home gets a link FROM every legal page
          via the "Volver al inicio" + cross-links — that's the link graph
          search engines reward. */}
      <LandingFooter />
    </div>
  )
}
