/**
 * Los tres préstamos, leídos del tarifario del backend.
 *
 * Se pide EN EL SERVIDOR para que el HTML salga con las cifras dentro y
 * para que esta sección no pueda desviarse de lo que el motor aplica de
 * verdad: montos, cuotas, frecuencias y cuántos préstamos pagados hacen
 * falta para abrir Plus salen todos de /api/tariff.
 *
 * Si el backend no contesta se usa la copia de abajo, tomada del propio
 * endpoint el 2026-12-08. Es preferible a no enseñar la sección: estos
 * rangos cambian por versión del tarifario, no por minuto.
 */

interface Producto {
  type: string
  displayName: string
  description: string
  minAmount: number
  maxAmount: number
  minInstallments: number
  maxInstallments: number
  allowedFrequencies: string[]
  requiresPaidLoans: number
}

const RESPALDO: Producto[] = [
  {
    type: 'EXPRESS',
    displayName: 'Crevo Express',
    description: 'Préstamo a 1 cuota, ideal para liquidez inmediata.',
    minAmount: 100,
    maxAmount: 500,
    minInstallments: 1,
    maxInstallments: 1,
    allowedFrequencies: ['QUINCENAL', 'MENSUAL'],
    requiresPaidLoans: 0,
  },
  {
    type: 'FLEX',
    displayName: 'Crevo Flex',
    description: 'Préstamo a 2–6 cuotas para gastos que prefieres pagar en partes.',
    minAmount: 100,
    maxAmount: 500,
    minInstallments: 2,
    maxInstallments: 6,
    allowedFrequencies: ['QUINCENAL', 'MENSUAL'],
    requiresPaidLoans: 0,
  },
  {
    type: 'PLUS',
    displayName: 'Crevo Plus',
    description: 'Préstamo a 7–12 cuotas con mayor monto.',
    minAmount: 550,
    maxAmount: 2000,
    minInstallments: 7,
    maxInstallments: 12,
    allowedFrequencies: ['MENSUAL'],
    requiresPaidLoans: 10,
  },
]

async function tarifario(): Promise<Producto[]> {
  const base = process.env.BACKEND_UPSTREAM_URL?.replace(/\/+$/, '')
  if (!base) return RESPALDO
  try {
    const res = await fetch(`${base}/api/tariff`, { next: { revalidate: 600 } })
    const body = await res.json()
    const productos = body?.data?.products
    return Array.isArray(productos) && productos.length ? (productos as Producto[]) : RESPALDO
  } catch {
    return RESPALDO
  }
}

const soles = (n: number) => n.toLocaleString('es-PE')

/**
 * Las descripciones del tarifario terminan en «Disponible desde el primer
 * préstamo» o «Disponible para clientes con al menos 10 préstamos pagados
 * puntualmente», que es exactamente lo que dice la fila «Acceso» de la
 * ficha. Se recorta para no decir el mismo dato dos veces en la misma
 * tarjeta.
 */
const resumen = (texto: string) => texto.replace(/\s*Disponible[^.]*\.\s*/g, ' ').trim()

const cuotas = (p: Producto) =>
  p.minInstallments === p.maxInstallments
    ? `${p.minInstallments} ${p.minInstallments === 1 ? 'cuota' : 'cuotas'}`
    : `${p.minInstallments} a ${p.maxInstallments} cuotas`

const frecuencias = (p: Producto) =>
  p.allowedFrequencies.length > 1
    ? 'Quincenal o mensual'
    : p.allowedFrequencies[0] === 'MENSUAL'
      ? 'Solo mensual'
      : 'Solo quincenal'

const acceso = (p: Producto) =>
  p.requiresPaidLoans === 0
    ? 'Desde tu primer préstamo'
    : `Con ${p.requiresPaidLoans} préstamos pagados puntualmente`

export async function Products() {
  const productos = await tarifario()

  return (
    <section
      id="prestamos"
      className="w-full py-20 lg:py-24 px-6 sm:px-10 lg:px-16 xl:px-24 bg-white dark:bg-[#0F172A]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#0A192F] dark:text-white mb-4 leading-tight">
            Los tres préstamos de Crevo
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Dos están disponibles desde el primer día. El tercero se gana pagando.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {productos.map((p) => (
            <div
              key={p.type}
              className="border border-gray-200 dark:border-white/10 bg-[#F8FAFC] dark:bg-[#1E293B] p-7 flex flex-col"
            >
              <h3 className="text-xl font-semibold text-[#0A192F] dark:text-white mb-2">
                {p.displayName}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {resumen(p.description)}
              </p>

              <dl className="mt-auto text-sm border-t border-gray-200 dark:border-white/10">
                <div className="flex items-baseline justify-between gap-3 py-2.5 border-b border-gray-200 dark:border-white/10">
                  <dt className="text-gray-500 dark:text-gray-400">Monto</dt>
                  <dd className="tabular-nums whitespace-nowrap font-semibold text-[#0A192F] dark:text-white">
                    S/ {soles(p.minAmount)} – S/ {soles(p.maxAmount)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5 border-b border-gray-200 dark:border-white/10">
                  <dt className="text-gray-500 dark:text-gray-400">Plazo</dt>
                  <dd className="whitespace-nowrap text-[#0A192F] dark:text-white">{cuotas(p)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5 border-b border-gray-200 dark:border-white/10">
                  <dt className="text-gray-500 dark:text-gray-400">Pagas</dt>
                  <dd className="whitespace-nowrap text-[#0A192F] dark:text-white">
                    {frecuencias(p)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-gray-500 dark:text-gray-400">Acceso</dt>
                  <dd className="text-right text-[#0A192F] dark:text-white">{acceso(p)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        {/* Sin esto, el lector asume que Plus es más caro o más barato. */}
        <p className="mt-8 text-sm text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
          La tasa no depende del producto que elijas, sino de tu evaluación crediticia: va del 95%
          al 112% de TEA según tu score. Puedes verla, junto con la TCEA, en el simulador.
        </p>
      </div>
    </section>
  )
}
