import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion'
import { FAQS } from '../data/faqs'

/**
 * Visual FAQ accordion for the landing page. Each question maps 1:1 to an
 * entry in the FAQPage JSON-LD that gets emitted alongside (see
 * `faqJsonLd()`). Keeping both rendered from the same FAQS array makes it
 * impossible for the visible answer to drift from the structured-data
 * answer Google parses.
 *
 * Accessibility:
 *   - The Accordion primitive (Radix) handles aria-expanded, focus
 *     management and keyboard navigation out of the box.
 *   - Each item gets `id="faq-{slug}"` so we can deep-link to a specific
 *     question (e.g. /#faq-tea-tasa from emails or marketing pages).
 *   - Single-open mode (`type="single" collapsible`) reduces cognitive
 *     load — readers see one answer at a time.
 */
interface FaqSectionProps {
  /**
   * `standalone` (por defecto): un bloque completo dentro de otra pagina, con
   * su fondo, su respiro, su titulo y su linea de contacto. Es como entra en
   * la portada.
   *
   * `embedded`: solo el acordeon. Para una pagina que YA es las preguntas
   * frecuentes y pone su propio encabezado. En /preguntas-frecuentes el
   * bloque completo se duplicaba con la pagina: «Preguntas frecuentes» dos
   * veces, dos subtitulos, dos lineas de contacto con correos distintos
   * (hola@ arriba, soporte@ abajo), dos contenedores anidados con su padding
   * cada uno, y un h2 del mismo tamano que el h1 — que deja al titulo de la
   * pagina sin mandar.
   */
  variant?: 'standalone' | 'embedded'
}

export function FaqSection({ variant = 'standalone' }: FaqSectionProps) {
  const completo = variant === 'standalone'

  return (
    <section
      id="faq"
      {...(completo
        ? { 'aria-labelledby': 'faq-heading' }
        : { 'aria-label': 'Preguntas frecuentes' })}
      className={completo ? 'w-full bg-white dark:bg-brand-surface py-16 lg:py-24' : 'w-full'}
    >
      <div className={completo ? 'max-w-4xl mx-auto px-6 sm:px-8' : ''}>
        {/* Encabezado. Sin la cápsula con puntito encima del título ni el
            bloque centrado: es el mismo patrón de plantilla que quitamos del
            héroe, y aquí estaba repetido. */}
        {completo && (
          <div className="mb-12 lg:mb-14 max-w-2xl">
            <h2
              id="faq-heading"
              className="text-3xl sm:text-4xl font-semibold text-brand-primary dark:text-white mb-4 leading-tight"
            >
              Preguntas frecuentes
            </h2>
            <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
              Montos, requisitos, tiempos y qué pasa si te atrasas.
            </p>
          </div>
        )}

        {/* Accordion */}
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id} id={`faq-${faq.id}`}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              {/* La respuesta ocupaba el ancho entero de la columna: ~95
                  caracteres por linea a 14px. Lo legible son 65-75. El
                  `answer` es texto plano por contrato (ver faqs.ts), asi que
                  el parrafo no rompe el anidamiento. */}
              <AccordionContent>
                <p className="max-w-prose">{faq.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Bottom note */}
        {completo && (
          <p className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400">
            ¿Tu pregunta no está aquí?{' '}
            <a
              href="mailto:soporte@crevo.pe"
              className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
            >
              Escríbenos a soporte@crevo.pe
            </a>
          </p>
        )}
      </div>
    </section>
  )
}
