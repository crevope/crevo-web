import { LandingNav } from '@/widgets/landing/ui/LandingNav'
import { HeroSimulator } from '@/widgets/landing/ui/HeroSimulator'
import { CronogramaFrame } from '@/widgets/landing/ui/CronogramaFrame'
import { Steps } from '@/widgets/landing/ui/Steps'
import { Products } from '@/widgets/landing/ui/Products'
import { CostsBand } from '@/widgets/landing/ui/CostsBand'
import { Faq } from '@/widgets/landing/ui/Faq'
import { ClosingFooter } from '@/widgets/landing/ui/ClosingFooter'
import { faqJsonLd } from '@/features/faq'
import { buildMetadata } from '@/shared/seo/buildMetadata'
import { JsonLd } from '@/shared/seo/JsonLd'

// El titulo y la descripcion decian "S/. 200 a S/. 2,000". El producto real
// presta de S/ 100 a S/ 500 en el primer prestamo; los S/ 2.000 son Crevo Plus
// y exigen 10 prestamos pagados. Un snippet que promete un monto que nadie
// recibe el primer dia es una promesa rota antes del primer clic.
export const metadata = buildMetadata({
  title: 'Crevo — Préstamos online de S/ 100 a S/ 500 en Perú',
  titleAbsolute: true,
  description:
    'Préstamos personales online en Perú. Tu primer préstamo va de S/ 100 a S/ 500, ' +
    'con el cronograma y la TCEA a la vista antes de firmar. Crevo Plus llega a ' +
    'S/ 2.000 después de 10 préstamos pagados.',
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
 * Landing de Crevo. Tipo: software (fintech).
 *
 * Reparto: heroe `collage` · paleta propia del cliente (navy acciona en claro,
 * oro en la banda oscura) · tipografia `chivo` · radio `sharp` · nav `nav-mega`
 * · pie `footer-columns` · cierre `close-word` · ritmo `dark-band` · botones
 * `tonal` · ground `sky` · marca: el logotipo propio, que reemplaza a `dots`.
 * Momento: `line-carries-colour` en la banda oscura. `counter-rolls` se
 * repartió de nuevo: pedia cifras de prueba que Crevo no tiene.
 *
 * El plan por pantallas esta en
 * docs/superpowers/specs/2026-12-07-landing-rediseno-design.md
 */
export default function LandingPage() {
  return (
    <>
      <link rel="stylesheet" href="/assets/crevo-landing.css" />
      <LandingNav />
      <main id="top">
        <HeroSimulator />
        <CronogramaFrame />
        <Steps />
        <Products />
        <CostsBand />
        <Faq />
      </main>
      <ClosingFooter />
      <JsonLd id="ld-faq" data={faqJsonLd()} />
    </>
  )
}
