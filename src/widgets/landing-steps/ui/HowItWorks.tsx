/**
 * Cómo funciona: los tres pasos reales del producto.
 *
 * Sin el riel degradado que unía los círculos ni los tres colores de borde:
 * el color señala estado, no decora. Alineado a la izquierda, como Kueski —
 * un bloque de texto pequeño centrado es lo que hace que una página se lea
 * como plantilla.
 */

const PASOS = [
  {
    titulo: 'Simula',
    texto:
      'Eliges el monto y el plazo, y ves la cuota, el total y la TCEA antes de dar un solo dato. No hace falta registrarse.',
  },
  {
    titulo: 'Regístrate y valida',
    texto:
      'Creas tu cuenta, validas tu identidad con DNI o carné de extranjería y vinculas tu cuenta bancaria por CCI.',
  },
  {
    titulo: 'Recibe el dinero',
    texto:
      'Firmas el contrato y la Hoja Resumen. Si apruebas, la transferencia a tu cuenta suele salir el mismo día hábil.',
  },
]

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="w-full py-20 lg:py-24 px-6 sm:px-10 lg:px-16 xl:px-24 bg-brand-surface dark:bg-brand-card"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <h2 className="text-3xl sm:text-4xl font-semibold text-brand-primary dark:text-white mb-4 leading-tight">
            Del simulador a tu cuenta, en tres pasos
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Todo ocurre desde el celular o la computadora. No hay oficina a la que ir ni papel que
            firmar.
          </p>
        </div>

        {/* Numeral pequeño y sólido delante del título, no el numerón gris
            de fondo: ese también es recurso de plantilla. */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {PASOS.map((paso, i) => (
            <li
              key={paso.titulo}
              className="flex flex-col border-t-2 border-brand-primary dark:border-brand-secondary pt-5"
            >
              <h3 className="text-lg font-semibold text-brand-primary dark:text-white mb-2">
                <span className="text-gray-400 dark:text-gray-500 tabular-nums mr-2">{i + 1}</span>
                {paso.titulo}
              </h3>
              <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                {paso.texto}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
