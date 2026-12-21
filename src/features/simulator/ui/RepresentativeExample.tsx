import { Info } from 'lucide-react'
import { fetchSimulation } from '../api/simulate.server'

/**
 * Ejemplo representativo exigido por SBS Res. 3274-2017 (Reglamento de
 * Transparencia) y Ley 28587: cuando se publicita un producto financiero,
 * debe exponerse un caso concreto con TEA, TCEA, plazo, monto y total a
 * pagar — ambas tasas con igual prominencia visual.
 *
 * Se calcula contra el endpoint público `/loans/simulate` **en el
 * servidor**, al renderizar. Antes lo hacía en el cliente dentro de un
 * `useEffect`, así que las cifras no estaban en el HTML: un rastreador
 * —o cualquiera con el JavaScript caído— no veía la divulgación que la
 * norma exige, solo unos esqueletos. El componente no tiene ni un gesto
 * interactivo; era cliente únicamente por la llamada.
 *
 * Los valores reflejan los parámetros vigentes en `financial_parameters`,
 * así que cualquier actualización del techo BCRP se propaga sola en la
 * siguiente regeneración.
 *
 * Parámetros fijos del ejemplo:
 *   - Producto EXPRESS (el más solicitado por nuevos clientes)
 *   - S/ 300, 1 cuota mensual
 *   - scoreTier: TIER_B (cliente promedio, TEA ~105%)
 */

const EXAMPLE_PARAMS = {
  amount: 300,
  productType: 'EXPRESS' as const,
  paymentFrequency: 'MENSUAL' as const,
  numInstallments: 1,
  scoreTier: 'TIER_B' as const,
  // Fijo por regulación: aunque un usuario logueado vea la landing, este ejemplo
  // debe permanecer en TIER_B (score promedio 650–799). referential evita que el
  // backend lo personalice al tier real del cliente.
  referential: true as const,
}

function fmt(n: number) {
  return n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export async function RepresentativeExample() {
  // `fetchSimulation` revienta el build si no hay datos y devuelve lo
  // último bueno si falla al regenerar, así que llegar aquí sin resultado
  // solo pasa en un build de CI con ALLOW_BUILD_WITHOUT_TARIFF.
  const result = await fetchSimulation(EXAMPLE_PARAMS)
  if (!result) return null

  return (
    <div className="max-w-7xl mx-auto bg-brand-card shadow-sm border border-gray-200 dark:border-white/6 p-6 md:p-8">
      <div className="flex items-start gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-white/10">
        <div className="w-10 h-10 shrink-0 rounded-lg bg-brand-primary/8 dark:bg-brand-secondary/10 flex items-center justify-center">
          <Info className="h-5 w-5 text-brand-primary dark:text-brand-secondary" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-brand-primary dark:text-white">
            Ejemplo representativo
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Cálculo para un cliente con score crediticio promedio (rango 650–799). Tu tasa real
            depende de tu perfil y se detalla antes de firmar.
          </p>
        </div>
      </div>

      {/* TEA, TCEA y Total iban en dorado y cian SIN variante para modo claro:
          sobre la tarjeta blanca dan 2,2:1 y 1,8:1. Eran las tres cifras que el
          bloque destaca a proposito -y las que exige la SBS- y eran las tres
          menos legibles de las cinco. En oscuro esos acentos si funcionan sobre
          el navy, asi que se conservan tal cual con dark:. */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Monto</p>
          <p className="text-lg font-bold text-brand-primary dark:text-white">
            S/ {fmt(result.amount)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Plazo</p>
          <p className="text-lg font-bold text-brand-primary dark:text-white">
            {result.numInstallments} cuota{result.numInstallments > 1 ? 's' : ''} mensual
            {result.numInstallments > 1 ? 'es' : ''}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">TEA</p>
          <p className="text-lg font-bold text-brand-primary dark:text-brand-secondary">
            {result.teaPercent.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">TCEA</p>
          <p className="text-lg font-bold text-brand-primary dark:text-brand-secondary">
            {result.tceaPercent.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total a pagar</p>
          <p className="text-lg font-bold text-brand-primary dark:text-brand-accent">
            S/ {fmt(result.totalAmount)}
          </p>
        </div>
      </div>

      <p className="mt-5 text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
        La TCEA incluye intereses, comisiones, portes e IGV y es el indicador que permite comparar
        el costo total entre diferentes ofertas de crédito. La TEA compensatoria respeta en todo
        momento el techo vigente publicado por el BCRP (Circular 0008-2021). El ejemplo se calcula
        sobre cuotas de 30 días para que sea comparable; en tu préstamo las fechas se ajustan a tu
        ciclo de pagos y la TCEA puede variar. La verás en el simulador antes de solicitar.
      </p>
    </div>
  )
}
