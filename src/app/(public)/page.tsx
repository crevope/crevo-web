import Link from 'next/link'
import Image from 'next/image'
import {
  Zap,
  LineChart,
  Crown,
  ArrowRight,
  Star,
  StarHalf,
  CirclePlay,
  ShieldCheck,
  Quote,
  Lock,
  Landmark,
  Smartphone,
} from 'lucide-react'
import { LoanSimulator } from '@/features/simulator/ui/LoanSimulator'
import { RepresentativeExample } from '@/features/simulator/ui/RepresentativeExample'
import { FaqSection, faqJsonLd } from '@/features/faq'
import { LandingHeader } from '@/shared/ui/landing-header'
import { LandingFooter } from '@/shared/ui/landing-footer'
import { buildMetadata } from '@/shared/seo/buildMetadata'
import { JsonLd } from '@/shared/seo/JsonLd'

// SEO money page. Title leads with "Crevo" (brand awareness) + the head
// keyword "préstamos online en Perú" + qualifiers ("rápidos", "100% digital")
// that Spanish-speaking borrowers use in long-tail searches.
//
// Description is engineered for the SERP snippet (~155 chars): leads with
// the value prop (S/. 200–S/. 2,000), reinforces speed (aprobación en
// minutos) and the digital-native angle (sin papeleo).
export const metadata = buildMetadata({
  title: 'Crevo — Préstamos online rápidos y seguros en Perú',
  titleAbsolute: true, // skip "%s | Crevo" template — brand already in title
  description:
    'Mini préstamos online de S/. 200 a S/. 2,000 en Perú. 100% digital, ' +
    'aprobación en minutos, sin papeleo. Solicita tu préstamo personal ' +
    'con Crevo y recíbelo en tu cuenta bancaria el mismo día.',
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

export default function LandingPage() {
  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0F172A] w-full min-h-screen m-0 p-0 text-gray-800 dark:text-[#F1F5F9] antialiased overflow-x-hidden flex flex-col transition-colors duration-300 ease-in-out">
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
          <div className="w-full lg:w-[42%] max-w-2xl mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00E5FF]/10 dark:bg-[#00E5FF]/15 border border-[#00E5FF]/25 dark:border-[#00E5FF]/30 text-[#0A192F] dark:text-[#00E5FF] text-xs font-medium mb-7">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]" />
              Préstamos 100% digitales • Empresa peruana
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-[#0A192F] dark:text-white">
              Préstamos online en todo el <span className="text-accent-gold">Perú</span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              Tu primer préstamo va de{' '}
              <strong className="text-[#0A192F] dark:text-[#D4AF37]">S/ 100 a S/ 500</strong>, con
              la cuota, las fechas y la TCEA a la vista antes de firmar. Si apruebas, el dinero
              suele llegar a tu cuenta bancaria el mismo día hábil.
            </p>

            <div className="flex flex-wrap gap-2 mb-9">
              <div className="px-3 py-1.5 bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-[#334155] rounded-full text-xs font-medium text-gray-600 dark:text-gray-300">
                <Zap className="inline h-3 w-3 text-[#00E5FF] mr-1" aria-hidden="true" /> Crevo
                Express
              </div>
              <div className="px-3 py-1.5 bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-[#334155] rounded-full text-xs font-medium text-gray-600 dark:text-gray-300">
                <LineChart className="inline h-3 w-3 text-[#D4AF37] mr-1" aria-hidden="true" />{' '}
                Crevo Flex
              </div>
              <div className="px-3 py-1.5 bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-[#334155] rounded-full text-xs font-medium text-gray-600 dark:text-gray-300">
                <Crown className="inline h-3 w-3 text-[#D4AF37] mr-1" aria-hidden="true" /> Crevo
                Plus
              </div>
            </div>

            {/* Una sola acción. El simulador trae la suya («Solicitar ahora»)
                al final del resumen, que es donde la toma quien ya vio el
                costo; esta es para quien ya se decidió. */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Link
                href="/register"
                className="px-7 py-3 bg-[#0A192F] dark:bg-[#D4AF37] text-white dark:text-[#0A192F] rounded-lg font-semibold text-base hover:opacity-90 transition-all flex items-center justify-center gap-2.5"
              >
                Solicitar préstamo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#como-funciona"
                className="px-7 py-3 border border-gray-200 dark:border-[#334155] text-gray-700 dark:text-gray-300 rounded-lg font-medium text-base hover:border-[#0A192F] hover:text-[#0A192F] dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] transition-all flex items-center justify-center gap-2"
              >
                <CirclePlay className="h-4 w-4 text-[#00E5FF]" aria-hidden="true" />
                Cómo funciona
              </Link>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-3 flex-wrap pt-6 border-t border-gray-200 dark:border-[#334155]">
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
          <div className="w-full lg:w-[58%]">
            <div className="rounded-lg border border-gray-200 dark:border-white/6 bg-white dark:bg-[#1E293B] shadow-sm p-6 md:p-8">
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-[#0A192F] dark:text-white mb-1">
                  Simula tu préstamo
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  El costo completo, antes de registrarte.
                </p>
              </div>
              {/* `stacked` apila controles y resumen: dentro de la mitad del
                  héroe las dos columnas del simulador quedarían en ~310px. */}
              <LoanSimulator stacked />
            </div>
          </div>
        </section>

        {/* Ejemplo representativo exigido por SBS Res. 3274-2017 y Ley 28587.
            Da un caso concreto con TEA y TCEA incluso a quien no toca los
            controles del simulador. */}
        <section className="w-full px-6 sm:px-10 lg:px-16 xl:px-24 pb-16">
          <RepresentativeExample />
        </section>

        {/* ─── ¿POR QUÉ CREVO? ──────────────────────────────────────────────── */}
        <section
          id="por-que-crevo"
          className="w-full py-20 px-6 sm:px-10 lg:px-16 xl:px-24 bg-white dark:bg-[#0F172A] relative"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0A192F] dark:text-white mb-3">
                ¿Por qué elegir <span className="text-accent-gold">Crevo</span>?
              </h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto text-sm leading-relaxed">
                Diseñado para peruanos que valoran su tiempo y buscan soluciones financieras
                transparentes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-gray-100 dark:border-white/6 hover:border-gray-200 dark:hover:border-white/10 transition-colors">
                <div className="w-11 h-11 rounded-lg bg-[#00E5FF]/10 flex items-center justify-center mb-5">
                  <Smartphone className="h-5 w-5 text-[#00E5FF]" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-[#0A192F] dark:text-white mb-2">
                  100% Digital
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Olvídate de las colas y el papeleo. Todo el proceso, desde la solicitud hasta el
                  desembolso, se realiza desde tu celular o computadora.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-gray-100 dark:border-white/6 hover:border-gray-200 dark:hover:border-white/10 transition-colors">
                <div className="w-11 h-11 rounded-lg bg-[#0A192F]/8 dark:bg-[#D4AF37]/10 flex items-center justify-center mb-5">
                  <ShieldCheck
                    className="h-5 w-5 text-[#0A192F] dark:text-[#D4AF37]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-base font-semibold text-[#0A192F] dark:text-white mb-2">
                  Empresa Peruana Confiable
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Tus datos están protegidos con encriptación de nivel bancario. Cumplimos con la
                  Ley N° 29733 y aplicamos voluntariamente los estándares de transparencia SBS para
                  tasas y costos.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-gray-100 dark:border-white/6 hover:border-gray-200 dark:hover:border-white/10 transition-colors">
                <div className="w-11 h-11 rounded-lg bg-[#D4AF37]/10 flex items-center justify-center mb-5">
                  <Zap className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-[#0A192F] dark:text-white mb-2">
                  Velocidad Crevo
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Aprobación en minutos. El dinero se transfiere directamente a tu CCI registrado
                  casi de inmediato.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 3 PASOS ──────────────────────────────────────────────────────── */}
        <section
          id="como-funciona"
          className="w-full py-20 px-6 sm:px-10 lg:px-16 xl:px-24 bg-[#F8FAFC] dark:bg-[#1E293B] relative overflow-hidden"
        >
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0A192F] dark:text-white mb-3">
                Tu préstamo en <span className="text-accent-gold">3 simples pasos</span>
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                Obtener liquidez nunca fue tan fácil y rápido.
              </p>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start relative">
              <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-1 bg-linear-to-r from-[#00E5FF] via-[#D4AF37] to-[#0A192F] dark:to-white opacity-20 z-[-1]" />

              <div className="flex flex-col items-center text-center w-full md:w-1/3 px-4 mb-10 md:mb-0 relative">
                <div className="w-16 h-16 rounded-full bg-white dark:bg-[#0F172A] border-2 border-[#00E5FF] flex items-center justify-center mb-5 text-xl font-semibold text-[#0A192F] dark:text-white">
                  1
                </div>
                <h3 className="text-base font-semibold text-[#0A192F] dark:text-white mb-2">
                  Simula tu préstamo
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Elige el monto, el plazo y conoce exactamente cuánto pagarás. Sin letras pequeñas
                  ni comisiones ocultas.
                </p>
              </div>

              <div className="flex flex-col items-center text-center w-full md:w-1/3 px-4 mb-10 md:mb-0 relative">
                <div className="w-16 h-16 rounded-full bg-white dark:bg-[#0F172A] border-2 border-[#D4AF37] flex items-center justify-center mb-5 text-xl font-semibold text-[#0A192F] dark:text-white">
                  2
                </div>
                <h3 className="text-base font-semibold text-[#0A192F] dark:text-white mb-2">
                  Regístrate
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Crea tu cuenta, valida tu identidad con tu DNI/CE y vincula tu cuenta bancaria
                  (CCI).
                </p>
              </div>

              <div className="flex flex-col items-center text-center w-full md:w-1/3 px-4 relative">
                <div className="w-16 h-16 rounded-full bg-white dark:bg-[#0F172A] border-2 border-[#0A192F] dark:border-white flex items-center justify-center mb-5 text-xl font-semibold text-[#0A192F] dark:text-white">
                  3
                </div>
                <h3 className="text-base font-semibold text-[#0A192F] dark:text-white mb-2">
                  Recibe tu dinero
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Firma digitalmente tu contrato y recibe los Soles directamente en tu cuenta
                  bancaria en tiempo récord.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── TESTIMONIOS ──────────────────────────────────────────────────── */}
        <section
          id="testimonios"
          className="w-full py-20 px-6 sm:px-10 lg:px-16 xl:px-24 bg-[#F8FAFC] dark:bg-[#1E293B] relative"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0A192F] dark:text-white mb-3">
                Lo que dicen nuestros <span className="text-accent-gold">clientes</span>
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                Miles de peruanos ya han impulsado sus metas con Crevo.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Testimonial 1 */}
              <div className="bg-white dark:bg-[#0F172A] p-6 rounded-lg border border-gray-100 dark:border-white/6 relative">
                <Quote
                  className="absolute top-5 right-5 h-6 w-6 text-gray-100 dark:text-white/5 scale-x-[-1]"
                  aria-hidden="true"
                />
                <div className="flex items-center gap-0.5 text-[#D4AF37] text-xs mb-3">
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 relative z-10 leading-relaxed">
                  &quot;Necesitaba capital para mi bodega. Con Crevo Flex me aprobaron súper rápido
                  y pude pagar en 3 meses. El proceso es muy transparente.&quot;
                </p>
                <div className="flex items-center gap-3">
                  <Image
                    src="/images/avatars/avatar-6.jpg"
                    className="w-9 h-9 rounded-full border border-gray-100 dark:border-white/10 object-cover"
                    alt=""
                    width={36}
                    height={36}
                  />
                  <div>
                    <h3 className="font-medium text-sm text-[#0A192F] dark:text-white">
                      Carmen R.
                    </h3>
                    <p className="text-xs text-gray-500">Emprendedora, Arequipa</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="bg-white dark:bg-[#0F172A] p-6 rounded-lg border border-gray-100 dark:border-white/6 relative">
                <Quote
                  className="absolute top-5 right-5 h-6 w-6 text-gray-100 dark:text-white/5 scale-x-[-1]"
                  aria-hidden="true"
                />
                <div className="flex items-center gap-0.5 text-[#D4AF37] text-xs mb-3">
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 relative z-10 leading-relaxed">
                  &quot;Tuve una emergencia médica y necesitaba liquidez urgente. Crevo Express me
                  salvó. En menos de media hora ya tenía la plata en mi banco.&quot;
                </p>
                <div className="flex items-center gap-3">
                  <Image
                    src="/images/avatars/avatar-3.jpg"
                    className="w-9 h-9 rounded-full border border-gray-100 dark:border-white/10 object-cover"
                    alt=""
                    width={36}
                    height={36}
                  />
                  <div>
                    <h3 className="font-medium text-sm text-[#0A192F] dark:text-white">Luis M.</h3>
                    <p className="text-xs text-gray-500">Ingeniero, Lima</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="bg-white dark:bg-[#0F172A] p-6 rounded-lg border border-gray-100 dark:border-white/6 relative">
                <Quote
                  className="absolute top-5 right-5 h-6 w-6 text-gray-100 dark:text-white/5 scale-x-[-1]"
                  aria-hidden="true"
                />
                <div className="flex items-center gap-0.5 text-[#D4AF37] text-xs mb-3">
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <Star className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <StarHalf className="inline h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 relative z-10 leading-relaxed">
                  &quot;La app es muy fácil de usar. Puedo ver exactamente cuánto voy a pagar desde
                  el principio, sin sorpresas al final de mes.&quot;
                </p>
                <div className="flex items-center gap-3">
                  <Image
                    src="/images/avatars/avatar-7.jpg"
                    className="w-9 h-9 rounded-full border border-gray-100 dark:border-white/10 object-cover"
                    alt=""
                    width={36}
                    height={36}
                  />
                  <div>
                    <h3 className="font-medium text-sm text-[#0A192F] dark:text-white">
                      Andrea V.
                    </h3>
                    <p className="text-xs text-gray-500">Diseñadora, Trujillo</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── FAQ ──────────────────────────────────────────────────────────── */}
        {/* Single source of truth: same FAQS array drives the visual accordion
            AND the FAQPage JSON-LD that Google may render as rich results. */}
        <FaqSection />
        <JsonLd id="ld-faq" data={faqJsonLd()} />

        {/* ─── COMPLIANCE BADGE ─────────────────────────────────────────────── */}
        <section
          id="compliance-badge"
          className="w-full py-12 px-6 sm:px-10 lg:px-16 xl:px-24 bg-white dark:bg-[#0F172A] border-t border-gray-200 dark:border-[#334155]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-[#0A192F]/8 dark:bg-[#D4AF37]/10 flex items-center justify-center">
                  <ShieldCheck
                    className="h-5 w-5 text-[#0A192F] dark:text-[#D4AF37]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0A192F] dark:text-white mb-0.5">
                    Cumplimiento normativo peruano
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    INDECOPI · ANPDP · UIF-Perú · BCRP
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 flex-wrap justify-center">
                <div className="px-4 py-2 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-lg border border-gray-200 dark:border-[#334155]">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Cifrado SSL</p>
                  <p className="text-sm font-semibold text-[#0A192F] dark:text-white">256-bit</p>
                </div>
                <div className="px-4 py-2 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-lg border border-gray-200 dark:border-[#334155]">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">PLAFT</p>
                  <p className="text-sm font-semibold text-[#0A192F] dark:text-white">UIF-Perú</p>
                </div>
                <div className="px-4 py-2 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-lg border border-gray-200 dark:border-[#334155]">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    Protección de Datos
                  </p>
                  <p className="text-sm font-semibold text-[#0A192F] dark:text-white">
                    Ley N° 29733
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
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
