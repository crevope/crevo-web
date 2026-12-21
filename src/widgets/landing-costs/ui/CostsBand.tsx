import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { fetchPublicTariff } from '@/features/tariff/api/publicTariff.server'

/**
 * Qué cuesta — la banda oscura de costos.
 *
 * Es la lista COMPLETA de líneas que pueden aparecer en un préstamo de
 * Crevo. El simulador dice cuánto pagas tú; esta banda dice qué conceptos
 * existen, para que nadie descubra uno después de firmar.
 *
 * Va oscura en los dos temas a propósito: corta la página en seco justo
 * después del ejemplo representativo y es lo único de la portada que no se
 * puede pasar por alto haciendo scroll. Sobre #042F2E el dorado #E3C88F da
 * 8,2:1 de contraste; sobre fondo claro da 2,0:1 y no se puede usar para
 * cifras. Esa es la razón de que la banda sea oscura y no al revés.
 *
 * Todas las cifras salen de /api/tariff. Ninguna está escrita aquí.
 */

const pct = (n: number) => `${n.toLocaleString('es-PE', { maximumFractionDigits: 2 })}%`
const soles = (n: number) => `S/ ${n.toLocaleString('es-PE')}`

export async function CostsBand() {
  const tariff = await fetchPublicTariff()
  if (!tariff) return null

  const teas = tariff.products.flatMap((p) => p.rates.map((r) => r.teaPercent))
  if (!teas.length) return null
  const teaMin = Math.min(...teas)
  const teaMax = Math.max(...teas)

  const cobranza = tariff.collectionFees.map((f) => f.fee).filter((f) => Number.isFinite(f))
  const cobranzaMin = cobranza.length ? Math.min(...cobranza) : null
  const cobranzaMax = cobranza.length ? Math.max(...cobranza) : null

  const CARGOS = [
    {
      cifra: teaMin === teaMax ? pct(teaMax) : `${pct(teaMin)} – ${pct(teaMax)}`,
      nombre: 'Interés (TEA)',
      detalle:
        'Según tu evaluación crediticia, no según el préstamo que elijas. Siempre por debajo del tope que fija el BCRP, hoy ' +
        pct(tariff.bcrpMaxTeaPercent) +
        '.',
    },
    {
      cifra: pct(tariff.disbursementFeeRatePercent),
      nombre: 'Comisión de desembolso',
      detalle:
        'Del monto que pides. Se descuenta una sola vez, al momento del desembolso: por eso recibes menos de lo que solicitas.',
    },
    {
      cifra: pct(tariff.techFeeRatePercent),
      nombre: 'Tarifa de tecnología',
      detalle:
        'Del monto que pides. Es un cargo único, repartido en partes iguales entre tus cuotas.',
    },
    {
      cifra: pct(tariff.maintenanceFeeRatePercent),
      nombre: 'Comisión de mantenimiento',
      detalle: 'Del monto que pides, en cada cuota. Es el único cargo que se repite.',
    },
    {
      cifra: pct(tariff.igvRatePercent),
      nombre: 'IGV',
      detalle: 'Sobre las tres comisiones de arriba. No se aplica al interés.',
    },
  ]

  return (
    /* El borde no es decorativo: en tema oscuro el fondo de la página es
       #0F172A y la banda #042F2E, demasiado parecidos para que se lea como
       un bloque aparte sin una línea que lo marque. */
    // data-surface="dark": isla oscura dentro del modo claro; los tokens de
    // marca pasan al peso que corresponde al fondo. Ver globals.css.
    <section
      data-surface="dark"
      id="que-cuesta"
      className="w-full bg-brand-primary text-white border-y border-white/10 py-20 lg:py-24 px-6 sm:px-10 lg:px-16 xl:px-24"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-semibold mb-4 leading-tight">Qué cuesta</h2>
          <p className="text-base text-gray-300 leading-relaxed">
            Estas son todas las líneas que pueden aparecer en tu préstamo. No hay ninguna más, y las
            verás con su importe en soles antes de firmar.
          </p>
        </div>

        {/* La cifra primero y grande: es lo que el visitante vino a buscar y
            lo que la competencia esconde al pie de una tabla. */}
        <dl className="border-t border-white/15">
          {CARGOS.map(({ cifra, nombre, detalle }) => (
            <div
              key={nombre}
              className="grid grid-cols-1 sm:grid-cols-[11rem_1fr] md:grid-cols-[11rem_16rem_1fr] gap-x-8 gap-y-1 py-6 border-b border-white/15"
            >
              <dt className="text-2xl sm:text-3xl font-bold tabular-nums whitespace-nowrap text-brand-secondary leading-none self-center">
                {cifra}
              </dt>
              <dd className="text-base font-semibold text-white self-center">{nombre}</dd>
              <dd className="text-sm text-gray-300 leading-relaxed self-center">{detalle}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8 mt-12">
          {/* El atraso es lo que de verdad encarece un préstamo pequeño, y
              casi nadie lo pone en la portada. */}
          <div>
            <h3 className="text-base font-semibold mb-3">Si te atrasas</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Tienes {tariff.moraGraceDays} {tariff.moraGraceDays === 1 ? 'día' : 'días'} de gracia
              después del vencimiento. A partir de ahí corre un interés moratorio diario sobre el
              saldo vencido: tu misma TEA más el adicional máximo que permite el BCRP, hoy{' '}
              {pct(tariff.bcrpMaxMoraAdditionalPercent)} anual.
              {cobranzaMin !== null && cobranzaMax !== null && (
                <>
                  {' '}
                  A eso se suman los gastos de cobranza, de{' '}
                  <span className="whitespace-nowrap">{soles(cobranzaMin)}</span> a{' '}
                  <span className="whitespace-nowrap">{soles(cobranzaMax)}</span> según cuánto
                  tiempo pase.
                </>
              )}
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold mb-3">Lo que no cobramos</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Simular y solicitar no cuesta nada, tampoco si te rechazamos. Y pagar antes de tiempo
              no tiene penalidad: cancelas con los intereses devengados hasta ese día y te ahorras
              todos los futuros.
            </p>
          </div>
        </div>

        <Link
          href="/tarifas"
          className="inline-flex items-center gap-2 mt-12 text-sm font-semibold text-brand-secondary border-b border-brand-secondary/40 hover:border-brand-secondary pb-0.5 transition-colors"
        >
          Ver el tarifario completo
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
