/**
 * `app-frame`: el producto grande, una sola ventana a lo ancho del `.wrap`,
 * la lista al lado del elemento abierto.
 *
 * Izquierda, las cuotas de un Crevo Plus a 12 meses; derecha, la Hoja Resumen
 * con la TCEA marcada. Las dos cosas existen de verdad en el producto.
 *
 * La simulacion se pide EN EL SERVIDOR, no en el navegador, por tres razones:
 * /api/loans/simulate tiene limite de peticiones y una landing no debe
 * gastarlo; el HTML sale con las cifras dentro, que es lo que leen los
 * buscadores; y asi la ventana nunca aparece vacia mientras llega la
 * respuesta. Si el backend no contesta, el documento se lee igual sin cifras:
 * nunca se pinta un "S/ —", que es un marcador de posicion.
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

/* Diez minutos de cache. El tarifario cambia por version, no por minuto, pero
   Next cachea tambien una respuesta fallida: con una hora, un fallo pasajero
   del backend dejaria la Hoja Resumen sin cifras durante una hora entera. */
async function simular(): Promise<Sim | null> {
  const base = process.env.BACKEND_UPSTREAM_URL?.replace(/\/+$/, '')
  if (!base) return null
  try {
    const res = await fetch(`${base}/api/loans/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 2000,
        productType: 'PLUS',
        paymentFrequency: 'MENSUAL',
        numInstallments: 12,
      }),
      next: { revalidate: 600 },
    })
    const body = await res.json()
    return body?.success ? (body.data as Sim) : null
  } catch {
    return null
  }
}

export async function CronogramaFrame() {
  const sim = await simular()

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
                  {sim ? (
                    <ul className="ui-win__rows">
                      {sim.schedule.map((row) => (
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
                  ) : (
                    <p className="crv-wait">
                      Las doce fechas con su importe aparecen aquí en cuanto simulas.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="app__pane app__pane--open">
            <div className="ui ui-doc">
              <article className="ui-doc__page">
                <div className="ui-doc__label">Hoja Resumen · Crevo Plus</div>
                <div className="ui-doc__title">Condiciones de tu préstamo</div>
                {sim ? (
                  <>
                    <div className="ui-doc__text">
                      Recibes <b>S/ {soles(sim.netDisbursed)}</b> en tu cuenta bancaria, que es el
                      monto solicitado menos la comisión de desembolso de{' '}
                      <b>S/ {soles(sim.disbursementFee)}</b>.
                    </div>
                    <div className="ui-doc__text">
                      Devuelves <b>S/ {soles(sim.totalAmount)}</b> en doce cuotas mensuales de{' '}
                      <b>S/ {soles(sim.installmentAmount)}</b>, con una TEA de {sim.teaPercent}% y
                      una{' '}
                      <mark className="ui-doc__mark is-on">
                        TCEA de {sim.tceaPercent.toFixed(2)}%
                      </mark>
                      .
                    </div>
                  </>
                ) : (
                  <>
                    <div className="ui-doc__text">
                      Recibes en tu cuenta bancaria el monto solicitado menos la comisión de
                      desembolso, que va de S/ 8 a S/ 35 según cuánto pidas.
                    </div>
                    <div className="ui-doc__text">
                      Devuelves el total en doce cuotas mensuales iguales, con su TEA y su{' '}
                      <mark className="ui-doc__mark is-on">TCEA</mark> escritas aquí antes de que
                      firmes.
                    </div>
                  </>
                )}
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
