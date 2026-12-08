'use client'

import { useEffect, useState } from 'react'

/**
 * `app-frame`: el producto grande, una sola ventana a lo ancho del `.wrap`,
 * la lista al lado del elemento abierto.
 *
 * Izquierda, las cuotas de un Crevo Plus a 12 meses; derecha, la Hoja Resumen
 * con la TCEA marcada. Las dos cosas existen de verdad en el producto, y las
 * cifras salen de /api/loans/simulate, no de una maqueta.
 */

interface Row {
  installmentNumber: number
  dueDate: string
  amount: number
}

interface Sim {
  netDisbursed: number
  totalAmount: number
  installmentAmount: number
  teaPercent: number
  tceaPercent: number
  disbursementFee: number
  schedule: Row[]
}

const soles = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const corto = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })

export function CronogramaFrame() {
  const [sim, setSim] = useState<Sim | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/loans/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: 2000,
            productType: 'PLUS',
            paymentFrequency: 'MENSUAL',
            numInstallments: 12,
          }),
        })
        const body = await res.json()
        if (body?.success) setSim(body.data as Sim)
      } catch {
        /* La seccion se lee igual sin las filas: el documento manda. */
      }
    })()
  }, [])

  return (
    <section className="section" id="cronograma">
      <div className="wrap">
        <div className="grid">
          <h2 className="span-5">El cronograma completo</h2>
          <p className="span-6 start-7">
            Eliges el monto, el plazo lo fija el producto y la pantalla te devuelve las doce fechas
            con su importe. La Hoja Resumen trae lo mismo, firmada.{' '}
            <a className="link" href="#costos">
              Ver qué entra en la TCEA
            </a>
          </p>
        </div>

        <div
          className="ui app fill"
          role="img"
          aria-label="El cronograma de un Crevo Plus a doce cuotas, junto a su Hoja Resumen con la TCEA marcada"
        >
          <div className="app__pane app__pane--list">
            <div className="ui ui-panel ui-win">
              <div className="ui-win__bar">
                <span className="ui-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="ui-win__crumb">
                  Crevo <i>/</i> <b>Cronograma</b>
                </span>
              </div>
              <div className="ui-win__body">
                <div className="ui-win__main">
                  <div className="ui-win__cols" aria-hidden="true">
                    <span>Cuota</span>
                    <span>Vence</span>
                    <span>Estado</span>
                  </div>
                  <ul className="ui-win__rows">
                    {sim?.schedule.map((row) => (
                      <li className="ui-win__row" key={row.installmentNumber}>
                        <span className="ui-avatar" data-tone="2" aria-hidden="true">
                          {row.installmentNumber}
                        </span>
                        <span className="ui-win__who">S/ {soles(row.amount)}</span>
                        <span className="ui-win__sub">{corto(row.dueDate)}</span>
                        <span className="ui-win__st">Por pagar</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="app__pane app__pane--open">
            <div className="ui ui-doc">
              <article className="ui-doc__page">
                <div className="ui-doc__label">Hoja Resumen · Crevo Plus</div>
                <div className="ui-doc__title">Condiciones de tu préstamo</div>
                <div className="ui-doc__text">
                  Recibes <b>S/ {sim ? soles(sim.netDisbursed) : '—'}</b> en tu cuenta bancaria, que
                  es el monto solicitado menos la comisión de desembolso de{' '}
                  <b>S/ {sim ? soles(sim.disbursementFee) : '—'}</b>.
                </div>
                <div className="ui-doc__text">
                  Devuelves <b>S/ {sim ? soles(sim.totalAmount) : '—'}</b> en doce cuotas mensuales
                  de <b>S/ {sim ? soles(sim.installmentAmount) : '—'}</b>, con una TEA de{' '}
                  {sim ? `${sim.teaPercent}%` : '—'} y una{' '}
                  <mark className="ui-doc__mark is-on">
                    TCEA de {sim ? `${sim.tceaPercent.toFixed(2)}%` : '—'}
                  </mark>
                  .
                </div>
                <div className="ui-doc__text">
                  Puedes adelantar cuotas o cancelar el préstamo cuando quieras: pagas el capital
                  pendiente más los intereses hasta esa fecha, y los intereses futuros se
                  descuentan.
                </div>
                <div className="ui-doc__text">
                  Si te atrasas, la cobranza se hace de lunes a sábado entre las 7 y las 20 horas,
                  como manda la Ley 27598.
                </div>
              </article>
              <aside className="ui-doc__note ui-panel is-on">
                <div className="ui-doc__kind">
                  <span className="ui-doc__dot" />
                  <span>Qué es la TCEA</span>
                </div>
                <div className="ui-doc__msg">
                  El costo total al año: intereses, comisiones, IGV y seguros, todo junto.
                </div>
                <div className="ui-doc__where">Siempre mayor que la TEA</div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
