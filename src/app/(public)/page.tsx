import Link from 'next/link'
import {
  Zap,
  LineChart,
  Crown,
  ArrowRight,
  CirclePlay,
  ShieldCheck,
  Lock,
  Landmark,
} from 'lucide-react'
import { LoanSimulator } from '@/features/simulator/ui/LoanSimulator'
import { RepresentativeExample } from '@/features/simulator/ui/RepresentativeExample'
import { FaqSection, faqJsonLd } from '@/features/faq'
import { HowItWorks } from '@/widgets/landing-steps'
import { TrustFacts } from '@/widgets/landing-trust'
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

        <TrustFacts />

        <HowItWorks />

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
