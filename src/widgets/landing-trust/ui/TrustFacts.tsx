/**
 * Lo que puedes comprobar.
 *
 * Va como tabla de normas, no como rejilla de tarjetas con iconito: la caja
 * con icono arriba, título en negrita y párrafo gris, repetida cuatro veces,
 * es el componente más reconocible de las páginas hechas con IA. Una
 * financiera seria enseña esto como lo que es — una lista de normas que te
 * aplican— y el número a la izquierda es lo que el visitante puede buscar.
 *
 * Crevo no está inscrita en la SBS como empresa de crédito, así que no hay
 * resolución de registro que exhibir, a diferencia de la competencia. La
 * Hoja Resumen se declara como aplicación voluntaria, que es lo que es.
 */

const NORMAS = [
  {
    norma: 'Ley 29733',
    materia: 'Protección de datos personales',
    texto:
      'Tu DNI y tus datos bancarios se guardan cifrados, y su tratamiento se rige por esta ley.',
  },
  {
    norma: 'Ley 27693',
    materia: 'Prevención de lavado de activos',
    texto:
      'Crevo es sujeto obligado ante la UIF-Perú y mantiene un programa interno de cumplimiento, conforme también a la Res. SBS 789-2018.',
  },
  {
    norma: 'Res. SBS 8181-2012',
    materia: 'Hoja Resumen',
    texto:
      'Aplicamos su formato de forma voluntaria: todos los costos, tasas y condiciones en lenguaje claro antes de firmar. Puedes descargarla desde el simulador, sin tener cuenta.',
  },
  {
    norma: 'Res. SBS 3274-2017',
    materia: 'Transparencia de tasas',
    texto: 'La TEA y la TCEA se muestran con la misma prominencia, aquí y en el contrato.',
  },
  {
    norma: 'Ley 31143',
    materia: 'Tope de tasas',
    texto:
      'El BCRP fija cada semestre la tasa máxima que puede cobrarse. La TEA de Crevo se mantiene por debajo de ese tope.',
  },
  {
    norma: 'Ley 27598',
    materia: 'Horario de cobranza',
    // La ley permite desde las 7:00, pero la política de cobranza publicada
    // de Crevo se compromete a las 08:00. Manda la propia política, que es
    // la que el cliente puede reclamar.
    texto:
      'Si te atrasas, la gestión de cobranza se hace de lunes a sábado, entre las 08:00 y las 20:00.',
  },
  {
    norma: 'Ley 29571',
    materia: 'Libro de Reclamaciones',
    texto:
      'Puedes dejar tu reclamo en el libro virtual y hacerle seguimiento con el código que te damos.',
  },
]

export function TrustFacts() {
  return (
    <section
      id="por-que-crevo"
      className="w-full py-20 lg:py-24 px-6 sm:px-10 lg:px-16 xl:px-24 bg-white dark:bg-brand-surface"
    >
      <div className="max-w-5xl mx-auto">
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-semibold text-brand-primary dark:text-white mb-4 leading-tight">
            Lo que puedes comprobar
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Cada línea se apoya en una norma peruana con número. Puedes buscarla sin pedirnos
            permiso.
          </p>
        </div>

        <dl className="border-t border-gray-200 dark:border-white/10">
          {NORMAS.map(({ norma, materia, texto }) => (
            <div
              key={norma}
              className="grid grid-cols-1 sm:grid-cols-[13rem_1fr] gap-x-8 gap-y-1 py-6 border-b border-gray-200 dark:border-white/10"
            >
              <dt>
                <span className="block text-sm font-semibold text-brand-primary dark:text-brand-secondary tabular-nums">
                  {norma}
                </span>
                <span className="block text-sm text-gray-500 dark:text-gray-500">{materia}</span>
              </dt>
              <dd className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                {texto}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
