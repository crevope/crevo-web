import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Building2, MapPin, ShieldCheck, Zap } from 'lucide-react'
import { LandingHeader } from '@/shared/ui/landing-header'
import { LandingFooter } from '@/shared/ui/landing-footer'
import { buildMetadata } from '@/shared/seo/buildMetadata'
import { JsonLd } from '@/shared/seo/JsonLd'
import { breadcrumbSchema } from '@/shared/seo/schemas/breadcrumb'
import { CITIES, findCity } from '@/features/city-landing/lib/cities'

interface Props {
  params: Promise<{ city: string }>
}

/**
 * City-specific landing pages at `/prestamos-en/{slug}`.
 *
 * Each page is a standalone SEO surface for long-tail queries like
 * "préstamos online arequipa" or "crédito rápido trujillo". Google
 * rewards topical specificity, so a dedicated page with local proof
 * points ranks materially better than a single national page that
 * mentions 15 cities in passing.
 *
 * Pre-rendered at build via `generateStaticParams` — there's no
 * runtime cost and we still get per-city `generateMetadata`.
 */

// PPR opt-in deferred — see next.config.ts.

export async function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { city } = await params
  const data = findCity(city)
  if (!data) {
    return buildMetadata({
      title: 'Página no encontrada',
      description: 'La ciudad que buscas no existe o aún no está publicada.',
      path: `/prestamos-en/${city}`,
      index: false,
    })
  }
  return buildMetadata({
    title: `Préstamos online ${data.locativeName}`,
    description: `Solicita un préstamo online ${data.locativeName} con Crevo. Tu primer préstamo va de S/ 100 a S/ 500, con la cuota y la TCEA a la vista, y el desembolso llega a tu cuenta bancaria.`,
    path: `/prestamos-en/${data.slug}`,
    keywords: [
      `préstamos ${data.name.toLowerCase()}`,
      `préstamos online ${data.name.toLowerCase()}`,
      `crédito rápido ${data.name.toLowerCase()}`,
      `crevo ${data.name.toLowerCase()}`,
      `préstamos digitales ${data.name.toLowerCase()}`,
    ],
  })
}

export default async function CityLandingPage({ params }: Props) {
  const { city } = await params
  const data = findCity(city)
  if (!data) notFound()

  const breadcrumb = breadcrumbSchema([
    { name: `Préstamos ${data.locativeName}`, path: `/prestamos-en/${data.slug}` },
  ])

  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased">
      <JsonLd id="ld-breadcrumb" data={breadcrumb} />
      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-14">
        {/* Hero */}
        <section>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/30 text-xs font-semibold text-brand-primary dark:text-brand-accent uppercase tracking-wider mb-5">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Préstamos {data.locativeName}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-brand-primary dark:text-white tracking-tight mb-5">
            Préstamos online {data.locativeName}: de S/ 100 a S/ 500, el mismo día.
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
            {data.intro}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <Link
              href="/simulador"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-brand-secondary text-sm font-medium transition-colors"
            >
              Simular mi préstamo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-brand-border text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-brand-surface text-sm font-medium transition-colors"
            >
              Crear cuenta gratis
            </Link>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-3 gap-4">
          {data.stats.map((s) => (
            <div
              key={s.label}
              className="bg-brand-card border border-gray-100 dark:border-brand-border rounded-lg p-5 text-center"
            >
              <p className="text-2xl sm:text-3xl font-semibold text-brand-primary dark:text-brand-secondary mb-1">
                {s.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Trust strip — copy mirrors the landing but framed locally */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Zap,
              title: 'Aprobación en minutos',
              body: 'Evaluación 100% automática. Sin visitas, sin colas, sin papeleo físico.',
            },
            {
              icon: Building2,
              title: 'Cualquier banco peruano',
              body: 'Depositamos a BCP, Interbank, BBVA, Scotiabank, BanBif y otros — tú eliges cuál al solicitar.',
            },
            {
              icon: ShieldCheck,
              title: 'TEA y TCEA transparentes',
              body: 'Ves el costo total en la Hoja Resumen antes de firmar. Sin sorpresas ni letra chica.',
            },
          ].map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="bg-brand-card border border-gray-100 dark:border-brand-border rounded-lg p-5"
              >
                <div className="w-9 h-9 rounded-lg bg-brand-accent/10 border border-brand-accent/20 text-brand-accent flex items-center justify-center mb-3">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-brand-primary dark:text-white mb-1.5">
                  {f.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{f.body}</p>
              </div>
            )
          })}
        </section>

        {/* Local use cases */}
        <section>
          <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-5 tracking-tight">
            Para qué usan Crevo las personas {data.locativeName}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-5 leading-relaxed">
            No te pedimos justificar en qué vas a usar el préstamo, pero en {data.name} los usos más
            frecuentes son:
          </p>
          {/* Eran cinco tarjetas con borde, cada una con un RELOJ en un circulo
              cian. El reloj no dice nada de «cuotas de universidad» ni de
              «imprevistos medicos»: es decoracion con forma de significado,
              repetida cinco veces, y en cian sobre blanco daba 1,8:1. Una lista
              con filete se recorre igual de rapido y no finge informar. */}
          <ul className="divide-y divide-brand-border border-t border-b border-brand-border">
            {data.localUseCases.map((use) => (
              <li key={use} className="py-3">
                <p className="max-w-prose text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  {use}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <section className="text-center bg-brand-card border border-gray-100 dark:border-brand-border rounded-lg p-10">
          <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-3 tracking-tight">
            Listo para solicitar tu préstamo {data.locativeName}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xl mx-auto leading-relaxed">
            Crear tu cuenta toma menos de 2 minutos. Aprobación automática, firma digital y
            desembolso el mismo día a tu cuenta bancaria.
          </p>
          <Link
            href="/simulador"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-brand-secondary text-sm font-medium transition-colors"
          >
            Empezar ahora
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Related cities — internal linking boosts SEO */}
        <section>
          <h2 className="text-base font-semibold text-brand-primary dark:text-white mb-3">
            Préstamos en otras ciudades
          </h2>
          <ul className="flex flex-wrap gap-2">
            {CITIES.filter((c) => c.slug !== data.slug).map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/prestamos-en/${c.slug}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-card border border-gray-100 dark:border-brand-border text-sm text-gray-700 dark:text-gray-300 hover:border-brand-accent/40 transition-colors"
                >
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}
