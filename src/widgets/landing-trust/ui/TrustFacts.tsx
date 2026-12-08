import { ShieldCheck, Landmark, FileText, Clock } from 'lucide-react'

/**
 * Lo que puedes comprobar.
 *
 * Sustituye a «¿Por qué elegir Crevo?», que eran tres tarjetas de adjetivos
 * («Velocidad Crevo», «Empresa Peruana Confiable»). Aquí cada afirmación
 * lleva el número de la norma que la respalda, que es lo que el visitante
 * puede verificar por su cuenta.
 *
 * Crevo no está inscrita en la SBS como empresa de crédito —por eso no
 * aparece ninguna resolución de registro, a diferencia de la competencia—,
 * así que la Hoja Resumen se declara como lo que es: aplicación voluntaria
 * del formato.
 */

const HECHOS = [
  {
    icono: ShieldCheck,
    titulo: 'Tus datos, bajo la Ley 29733',
    texto:
      'Tu DNI y tus datos bancarios se guardan cifrados y su tratamiento se rige por la Ley de Protección de Datos Personales.',
  },
  {
    icono: Landmark,
    titulo: 'Sujeto obligado ante la UIF-Perú',
    texto:
      'Conforme a la Ley 27693 y la Resolución SBS 789-2018, Crevo reporta operaciones sospechosas y mantiene un programa de cumplimiento contra el lavado de activos.',
  },
  {
    icono: FileText,
    titulo: 'La Hoja Resumen, antes de firmar',
    texto:
      'Aplicamos voluntariamente el formato de la Resolución SBS 8181-2012: todos los costos, tasas y condiciones en lenguaje claro. Puedes descargarla desde el simulador, sin tener cuenta.',
  },
  {
    icono: Clock,
    titulo: 'Cobranza con horario, y pago anticipado',
    texto:
      'Si te atrasas, la gestión se hace de lunes a sábado entre las 7 y las 20 horas, como manda la Ley 27598. Y puedes adelantar cuotas cuando quieras: los intereses futuros se descuentan.',
  },
]

export function TrustFacts() {
  return (
    <section
      id="por-que-crevo"
      className="w-full py-20 lg:py-24 px-6 sm:px-10 lg:px-16 xl:px-24 bg-white dark:bg-[#0F172A]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#0A192F] dark:text-white mb-4 leading-tight">
            Lo que puedes comprobar
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Cada línea de aquí abajo se apoya en una norma peruana con número, que puedes buscar sin
            pedirnos permiso.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HECHOS.map(({ icono: Icono, titulo, texto }) => (
            <div
              key={titulo}
              className="p-7 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-gray-200 dark:border-white/6"
            >
              <Icono
                className="h-5 w-5 text-[#0A192F] dark:text-[#D4AF37] mb-5"
                aria-hidden="true"
              />
              <h3 className="text-lg font-semibold text-[#0A192F] dark:text-white mb-2">
                {titulo}
              </h3>
              <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">{texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
