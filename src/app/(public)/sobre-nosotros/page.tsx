import Link from 'next/link'
import { Zap, ShieldCheck, HandCoins, Landmark, Scale, Rocket, Check } from 'lucide-react'
import { LandingHeader } from '@/shared/ui/landing-header'
import { LandingFooter } from '@/shared/ui/landing-footer'
import { buildMetadata } from '@/shared/seo/buildMetadata'
import { JsonLd } from '@/shared/seo/JsonLd'
import { breadcrumbSchema } from '@/shared/seo/schemas/breadcrumb'

/**
 * About page — boost for E-E-A-T signals in Google's YMYL (Your Money
 * Your Life) classification. For any fintech that wants to rank for
 * branded and generic queries, a clear "who we are / what we do / why
 * you should trust us" page materially moves the needle. Also serves as
 * the canonical place we link from footer / emails when users ask who
 * is actually behind the site.
 *
 * Content is deliberately narrative — no hype, no stock-photo founders.
 * Each section answers a question a cautious consumer asks silently
 * before handing over their DNI: who regulates you, where's your money
 * coming from, what's your track record, can I reach a human.
 */
// PPR opt-in (`experimental_ppr = true`) is gated on Next canary and
// `experimental.ppr` in next.config.ts. Re-add here when we flip that
// switch — see next.config.ts for the opt-in list.

export const metadata = buildMetadata({
  title: 'Sobre Crevo',
  description:
    'Crevo es una fintech peruana de mini préstamos digitales. Conoce nuestra misión, regulación, compromisos con el cliente y cómo contactar a nuestro equipo.',
  path: '/sobre-nosotros',
  keywords: [
    'sobre crevo',
    'crevo fintech peru',
    'quien está detrás de crevo',
    'empresa crevo',
    'misión crevo',
  ],
})

const VALUES = [
  {
    icon: Zap,
    title: 'Rapidez sin atajos',
    body: 'La evaluación automatizada devuelve una respuesta en minutos, pero detrás hay un modelo de scoring auditado y un proceso KYC serio. La velocidad no es un atajo — es el resultado de operar 100% digital.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparencia total',
    body: 'Antes de firmar ves TEA, TCEA, todas las comisiones y el IGV desglosado en la Hoja Resumen. No cobramos nada que no esté en el contrato, y el tarifario vigente está publicado y al alcance de cualquiera, seas cliente o no.',
  },
  {
    icon: Scale,
    title: 'Juego limpio en cobranzas',
    body: 'Cumplimos la Ley 27598 al pie de la letra: horarios, límites de contacto y trato digno están auditados. Si te endeudas con nosotros puedes confiar en que nunca seremos el acreedor que te acosa.',
  },
  {
    icon: HandCoins,
    title: 'Educación financiera como default',
    body: 'Cada préstamo incluye un recordatorio claro del costo total, y dentro de tu cuenta tienes contenido práctico sobre historial crediticio, presupuesto y prepago. El mejor cliente es el que puede decidir con información.',
  },
]

const COMMITMENTS = [
  'Aprobación en minutos con respuesta clara (no "pendiente" indefinido).',
  'Hoja Resumen descargable antes de firmar — SBS Res. 3274-2017.',
  'Sin penalidad por prepago, parcial o total, en ningún producto.',
  'Libro de Reclamaciones virtual con respuesta en máximo 15 días hábiles.',
  'Datos personales cifrados y protegidos según Ley 29733.',
]

export default function AboutPage() {
  const breadcrumb = breadcrumbSchema([{ name: 'Sobre nosotros', path: '/sobre-nosotros' }])

  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased">
      <JsonLd id="ld-breadcrumb" data={breadcrumb} />
      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-16">
        {/* Hero */}
        <section>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/30 text-xs font-semibold text-brand-primary dark:text-brand-accent uppercase tracking-wider mb-5">
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            Nuestra historia
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-brand-primary dark:text-white tracking-tight mb-6">
            Crédito justo para el Perú que no entra al banco.
          </h1>
          {/* max-w-prose: la linea llegaba a ~92 caracteres de ancho, y a
              partir de 75 el ojo pierde el renglon al volver a la izquierda. */}
          <p className="max-w-prose text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            Crevo nace de una convicción sencilla: 7 de cada 10 peruanos no califican para un
            préstamo bancario, y sin embargo tienen la misma urgencia — una emergencia médica, un
            proveedor por pagar, un ciclo universitario que empieza. Construimos la fintech que
            habríamos querido usar nosotros mismos: digital de punta a punta, con precios claros y
            cobranza civilizada.
          </p>
        </section>

        {/* Values */}
        <section>
          <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-8 tracking-tight">
            Cómo operamos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {VALUES.map((v) => {
              const Icon = v.icon
              return (
                <article
                  key={v.title}
                  className="bg-brand-card border border-brand-border rounded-lg p-6"
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent mb-4">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-brand-primary dark:text-white mb-2">
                    {v.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                    {v.body}
                  </p>
                </article>
              )
            })}
          </div>
          {/* La transparencia se afirma arriba; aqui se puede comprobar. La
              frase decia «publicamos nuestras tarifas en /tarifas», con la
              ruta escrita dentro del parrafo y sin enlace. */}
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-5">
            Puedes comprobarlo tú mismo:{' '}
            <Link
              href="/tarifas"
              className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
            >
              el tarifario completo
            </Link>{' '}
            está publicado, con cada TEA, comisión y gasto de cobranza.
          </p>
        </section>

        {/* Regulatory posture */}
        <section
          className="rounded-lg overflow-hidden border border-white/10"
          style={{ background: 'linear-gradient(135deg, var(--brand-primary) 0%, #1A365D 100%)' }}
        >
          <div className="p-8 sm:p-10">
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 rounded-lg bg-brand-secondary/15 border border-brand-secondary/30 flex items-center justify-center shrink-0">
                <Landmark
                  className="h-6 w-6 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-brand-primary dark:text-white mb-3 tracking-tight">
                  Regulación y compliance
                </h2>
                <p className="max-w-prose text-white/75 text-sm sm:text-base leading-relaxed mb-5">
                  Crevo opera como empresa peruana sujeto obligado ante la Unidad de Inteligencia
                  Financiera (UIF-Perú) del SBS en materia de prevención del lavado de activos y
                  financiamiento del terrorismo, conforme a la Ley N° 27693 y el D. Leg. 1531.
                  Aunque no somos una entidad del sistema financiero supervisado prudencialmente por
                  la SBS, adoptamos voluntariamente los estándares de transparencia de la SBS Res.
                  3274-2017 (Hoja Resumen, TEA/TCEA publicadas) y respetamos los topes de tasa de
                  interés compensatoria que publica el BCRP cada semestre.
                </p>
                <p className="max-w-prose text-white/60 text-xs sm:text-sm leading-relaxed">
                  También cumplimos con el Código de Protección y Defensa del Consumidor (Ley
                  29571), la Ley de Protección de Datos Personales (Ley 29733) y la Ley 27598 sobre
                  gestión de cobranza.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Commitments */}
        <section>
          <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-6 tracking-tight">
            Lo que te prometemos
          </h2>
          {/* Una lista, no cinco tarjetas. Eran cinco cajas con borde propio
              puestas una encima de otra, cada una con el mismo icono repetido:
              cinco objetos separados para lo que se lee de un tiron. Con el
              resto de la pagina en tarjetas, estas cinco no destacaban nada y
              dejaban todo al mismo peso. Ahora es una sola pieza con filetes,
              y el texto cabe en la medida de lectura: iba a ~110 caracteres
              por linea, el doble de lo legible.

              El check sustituye al escudo, que significa proteccion y no
              encaja en «aprobacion en minutos» ni en «sin penalidad por
              prepago». */}
          {/* Los filetes van a todo el ancho y es el TEXTO el que se queda en
              la medida de lectura. Con la lista entera a `max-w-prose` las
              rayas cortaban antes que las tarjetas de arriba y de abajo, y ese
              borde corto se veia como un escalon en la columna.

              El check en marino (dorado en oscuro) y no en cian: #2DD4BF sobre
              blanco da ~1,8:1 de contraste y se leia como un fantasma. Antes
              se sostenia porque iba dentro de un circulo tenido; suelto, no. */}
          <ul className="divide-y divide-brand-border border-t border-b border-brand-border">
            {COMMITMENTS.map((c) => (
              <li key={c} className="flex items-start gap-3 py-4">
                <Check
                  className="h-4 w-4 text-brand-primary dark:text-green-600 dark:text-green-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="max-w-prose text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  {c}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Contact CTA */}
        <section className="text-center bg-brand-card border border-brand-border rounded-lg p-10">
          <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-3 tracking-tight">
            ¿Tienes preguntas o quieres contactar al equipo?
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-2xl mx-auto leading-relaxed">
            Respondemos consultas por correo en menos de 24 horas hábiles. Si eres cliente Crevo
            también puedes abrir un ticket SAU desde tu cuenta.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="mailto:hola@crevo.pe"
              data-surface="dark"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-brand-secondary text-sm font-medium transition-colors"
            >
              hola@crevo.pe
            </a>
            <Link
              href="/preguntas-frecuentes"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-brand-border text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-brand-surface text-sm font-medium transition-colors"
            >
              Ver preguntas frecuentes
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}
