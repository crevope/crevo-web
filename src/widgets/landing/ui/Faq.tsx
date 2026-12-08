import { FAQS } from '@/features/faq'

/**
 * `faq`: las ultimas dudas, todas abiertas. Sin acordeon: una respuesta
 * escondida detras de un clic no responde nada.
 *
 * Seis de las diez preguntas del sitio, las que importan antes de pedir. Las
 * otras cuatro siguen en /preguntas-frecuentes, que es su pagina. Mas de seis
 * y la seccion pasa de dos pantallas en tableta y telefono.
 */
const EN_LA_LANDING = [
  'monto-disponible',
  'requisitos',
  'tiempo-aprobacion',
  'desembolso',
  'pago-anticipado',
  'mora-incumplimiento',
] as const

export function Faq() {
  const preguntas = EN_LA_LANDING.map((id) => FAQS.find((f) => f.id === id)).filter(
    (f): f is (typeof FAQS)[number] => Boolean(f),
  )

  return (
    <section className="section" id="preguntas">
      {/* Dos grupos en dos pantallas (`g2`): con las seis respuestas abiertas
          el contenido no cabe en una, y repartirlo asi evita el hueco enorme
          que deja una seccion de dos pantallas a medio llenar. */}
      <div className="wrap g2">
        <div className="grid">
          <div className="span-5">
            <h2>Preguntas</h2>
            <p>Si la tuya no está, la respondemos antes de que firmes.</p>
            <p>
              <a className="link" href="/preguntas-frecuentes">
                Ver las diez preguntas
              </a>
            </p>
          </div>

          <div className="faq span-6 start-7">
            {preguntas.slice(0, 2).map((f) => (
              <div className="faq__item" key={f.id}>
                <h3>{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid">
          <div className="faq span-6 start-7">
            {preguntas.slice(2).map((f) => (
              <div className="faq__item" key={f.id}>
                <h3>{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
