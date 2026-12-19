/**
 * Crevo FAQs — single source of truth for both:
 *
 *   1. The visual `<FaqSection>` accordion on the landing page.
 *   2. The Schema.org FAQPage JSON-LD that powers the rich snippet
 *      Google can render directly in search results (the expandable
 *      questions block).
 *
 * Why these 10 questions:
 *   - Match real "long-tail" search intent we saw researching peer
 *     fintechs in Perú (Latu, Tienda Pago, Increase, etc.) and Google
 *     Search Console seed queries for the loan vertical.
 *   - Cover the 5 main conversion blockers: amount, time, requirements,
 *     cost (TEA), trust (regulation, security).
 *   - Spaced answers (~ 2-4 sentences each) so the FAQPage rich snippet
 *     renders cleanly without being truncated.
 *
 * Editing rules:
 *   - Keep `id` stable — used as DOM anchor + accordion key. Don't
 *     reuse old ids if you delete/replace a question (silent SEO loss).
 *   - Plain text answers only (no HTML) — Google strips tags from
 *     FAQPage answers; mixing them in the visual section needs the same
 *     restraint or the JSON-LD will diverge from what the user sees,
 *     which Google can flag as "deceptive markup".
 *   - NO figures that live in `financial_parameters`: rates, fees, grace
 *     days, score cut-offs, loan caps. An admin can change any of them
 *     from the panel without a deploy, and this file is static and feeds
 *     structured data, so a number written here becomes a claim Google
 *     may still be showing after the real one moved. Name where the
 *     figure is published — the costs band on the home reads it live —
 *     instead of repeating it.
 *   - Any other claim here (hours, age, requirements) must match what the
 *     backend enforces and what the published policies say. Check before
 *     editing: this file contradicted the collection policy on the hours
 *     and the registration gate on the age until 2026-12-19.
 */

export interface Faq {
  /** Stable identifier — used for accordion keys and DOM anchors. */
  id: string
  question: string
  answer: string
}

export const FAQS: readonly Faq[] = [
  {
    id: 'monto-disponible',
    question: '¿Qué montos puedo solicitar en Crevo?',
    answer:
      'Tu primer préstamo va de S/ 100 a S/ 500, en una sola cuota con Crevo Express o de dos a seis cuotas con Crevo Flex. Crevo Plus presta de S/ 550 a S/ 2.000 en siete a doce cuotas, y se abre cuando llevas diez préstamos pagados. Dentro de esos rangos, el monto que apruebes depende de tu evaluación crediticia.',
  },
  {
    id: 'tiempo-aprobacion',
    question: '¿Cuánto demora la aprobación?',
    answer:
      'La evaluación es automática y dura unos minutos. En la mayoría de casos te avisamos en menos de 10 minutos si fuiste aprobado, y el desembolso a tu cuenta bancaria suele caer el mismo día hábil que aceptas las condiciones.',
  },
  {
    id: 'requisitos',
    question: '¿Qué requisitos necesito para solicitar un préstamo?',
    answer:
      'Solo necesitas tener 21 años cumplidos, DNI peruano vigente, una cuenta bancaria a tu nombre en cualquier banco del Perú, y un correo y celular activos. No hay edad máxima. No pedimos boletas, declaraciones de SUNAT ni avales: la evaluación es 100% digital.',
  },
  {
    id: 'tea-tasa',
    question: '¿Cuál es la TEA y cuánto pagaré en total?',
    answer:
      'Tu TEA no depende del préstamo que elijas, sino de tu evaluación crediticia: los tres productos usan la misma escala de tasas. Antes de firmar te mostramos la TEA, la TCEA y el monto total a pagar. En la portada tienes la lista completa de cargos, y el detalle con cifras en la sección Tarifas.',
  },
  {
    id: 'desembolso',
    question: '¿Cómo recibo el dinero del préstamo?',
    answer:
      'Depositamos directamente en la cuenta bancaria que registraste, sea BCP, Interbank, BBVA, Scotiabank u otro banco peruano. Si tu cuenta es CCI también funciona. El depósito es por transferencia interbancaria y no te cobramos nada por hacerla, pero el préstamo sí lleva una comisión de desembolso que se descuenta del monto: por eso recibes algo menos de lo que pediste. El simulador te dice la cifra exacta antes de solicitar.',
  },
  {
    id: 'seguridad',
    question: '¿Es seguro pedir un préstamo online en Crevo?',
    answer:
      'Sí. Crevo cumple con la Ley N° 29733 de Protección de Datos Personales del Perú, encripta tus datos con estándares bancarios (HTTPS + AES-256), y nunca solicitamos tu clave de banca por internet. Tampoco vendemos tu información a terceros con fines publicitarios.',
  },
  {
    id: 'pago-anticipado',
    question: '¿Puedo pagar mi préstamo antes de la fecha?',
    answer:
      'Sí, puedes adelantar cuotas o pagar el préstamo completo cuando quieras. Al pagar antes solo abonas el capital pendiente más los intereses devengados hasta esa fecha — los intereses futuros se descuentan automáticamente.',
  },
  {
    id: 'mora-incumplimiento',
    question: '¿Qué pasa si no pago a tiempo?',
    answer:
      'Si te atrasas, comenzamos un proceso de cobranza respetando la Ley 27598: te contactamos de lunes a sábado entre las 08:00 y las 20:00, sin hostigamiento ni amenazas. Hay unos días de gracia antes de que empiece a correr el interés moratorio — el plazo exacto y el interés están en la portada y en tu Hoja Resumen. Si tienes problemas para pagar, escríbenos antes — siempre es mejor reestructurar a tiempo. El detalle está en nuestra Política de Cobranza.',
  },
  {
    id: 'reclamo',
    question: '¿Cómo presento un reclamo?',
    answer:
      'A través del Libro de Reclamaciones digital de Crevo, accesible desde el footer del sitio. Cumplimos con el Código de Protección y Defensa del Consumidor (Ley 29571) e INDECOPI: respondemos en menos de 30 días calendario y te entregamos un código de seguimiento para consultar el estado.',
  },
  {
    id: 'regulacion',
    question: '¿Crevo está regulado en Perú?',
    answer:
      'Crevo no es una empresa supervisada por la SBS, como lo son los bancos y las financieras, y por eso no verás un número de registro en esta web. Sí está sujeta al marco peruano que le corresponde: el tope de tasas del BCRP (Ley 31143), las normas PLAFT de la UIF-Perú, la protección de datos de la Ley 29733 y las obligaciones ante INDECOPI. Además aplicamos de forma voluntaria las reglas de transparencia de la SBS, como la Hoja Resumen (Res. 8181-2012) y mostrar la TEA y la TCEA con igual prominencia (Res. 3274-2017).',
  },
] as const
