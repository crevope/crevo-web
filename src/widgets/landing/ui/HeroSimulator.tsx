'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * Heroe `collage`: el texto a la izquierda y la ventana del producto a la
 * derecha, cortada por el marco, con una tarjeta de resultado sobre su
 * esquina inferior izquierda.
 *
 * La ventana es el fragmento `window` del kit reescrito a lo de Crevo, y lo
 * que muestra es el cronograma de verdad: las cifras salen de
 * /api/loans/simulate, las mismas que firma el contrato. El control del monto
 * va dentro de la ventana porque el simulador real de Crevo lo tiene ahi:
 * ensenar el producto haciendo lo que hace vale mas que una captura quieta.
 */

const MIN = 100
const MAX = 500
const STEP = 25

/** 1 cuota es Express; de 2 a 6, Flex. Son los productos reales del backend. */
const TERMS = [
  { cuotas: 1, label: '1 cuota', product: 'EXPRESS' },
  { cuotas: 3, label: '3 cuotas', product: 'FLEX' },
  { cuotas: 6, label: '6 cuotas', product: 'FLEX' },
] as const

interface ScheduleRow {
  installmentNumber: number
  dueDate: string
  amount: number
}

interface Simulation {
  netDisbursed: number
  totalAmount: number
  teaPercent: number
  tceaPercent: number
  disbursementFee: number
  schedule: ScheduleRow[]
}

/** Express y Flex admiten las dos; el backend las valida igual. */
const FREQS = [
  { id: 'MENSUAL', label: 'Mensual' },
  { id: 'QUINCENAL', label: 'Quincenal' },
] as const

const soles = (n: number) =>
  n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const dueDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

export function HeroSimulator() {
  const [amount, setAmount] = useState(300)
  // Seis cuotas por defecto: llena la ventana hasta que el marco la corta,
  // que es lo que pide la receta, y es el plazo mas largo que da Flex.
  const [term, setTerm] = useState<(typeof TERMS)[number]>(TERMS[2])
  const [freq, setFreq] = useState<(typeof FREQS)[number]>(FREQS[0])
  const [sim, setSim] = useState<Simulation | null>(null)
  const [failed, setFailed] = useState(false)

  const run = useCallback(
    async (monto: number, plazo: (typeof TERMS)[number], frecuencia: (typeof FREQS)[number]) => {
      try {
        const res = await fetch('/api/loans/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: monto,
            productType: plazo.product,
            paymentFrequency: frecuencia.id,
            numInstallments: plazo.cuotas,
          }),
        })
        const body = await res.json()
        if (!body?.success) throw new Error(body?.message ?? 'sin respuesta')
        setSim(body.data as Simulation)
        setFailed(false)
      } catch {
        setFailed(true)
      }
    },
    [],
  )

  // 700 ms de espera: /api/loans/simulate tiene limite de peticiones, y
  // arrastrar el control dispara una por cada paso del monto.
  useEffect(() => {
    const t = setTimeout(() => void run(amount, term, freq), 700)
    return () => clearTimeout(t)
  }, [amount, term, freq, run])

  const fillPct = ((amount - MIN) / (MAX - MIN)) * 100

  return (
    <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-5">
            <h1 id="hero-h">Préstamos online de S/ 100 a S/ 500 en Perú</h1>
            <p className="hero__lead">
              Eliges el monto y ves la cuota, las fechas y la TCEA antes de firmar. Si aprueba, el
              dinero llega a tu cuenta bancaria el mismo día.
            </p>
            <div className="btn-row">
              <a className="btn btn--primary" href="/register">
                Solicitar préstamo
                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                  <path className="m-arrow__stem" d="M1 6h8" />
                  <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                </svg>
              </a>
              <a className="btn btn--secondary" href="#costos">
                Ver tasas y comisiones
              </a>
            </div>
            <p className="hero__proof">
              Crevo Plus llega a S/ 2.000, y se abre después de 10 préstamos pagados.
            </p>
          </div>

          <div
            className="hero__art span-6 start-7"
            role="group"
            aria-label="Simulador de préstamos de Crevo"
          >
            <div
              className="ly-piece ly-piece--main ui ui-panel ui-win"
              data-ui-static
              data-open="Por pagar"
            >
              <div className="ui-win__bar">
                <span className="ui-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="ui-win__crumb">
                  Crevo <i>/</i> <b>Simulador</b>
                </span>
                <span className="ui-spacer" />
                <span className="ui-win__search" aria-hidden="true">
                  <span className="ui-win__ph">Mensual</span>
                </span>
              </div>

              <div className="ui-win__body">
                <nav className="ui-win__side" aria-hidden="true">
                  <span className="ui-win__nav is-on">Simulador</span>
                  <span className="ui-win__nav">Solicitud</span>
                  <span className="ui-win__nav">Cronograma</span>
                  <span className="ui-win__nav">Pagos</span>
                  <span className="ui-win__label">Préstamos</span>
                  <span className="ui-win__nav">
                    <span className="ui-win__hash">#</span>Express
                  </span>
                  <span className="ui-win__nav">
                    <span className="ui-win__hash">#</span>Flex
                  </span>
                </nav>

                <div className="ui-win__main">
                  <div className="crv-ctl">
                    <label className="crv-ctl__label" htmlFor="hero-monto">
                      Cuánto necesitas
                    </label>
                    <output className="crv-ctl__value" htmlFor="hero-monto">
                      S/ {soles(amount)}
                    </output>
                    <input
                      id="hero-monto"
                      className="crv-range"
                      type="range"
                      min={MIN}
                      max={MAX}
                      step={STEP}
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      style={{ '--crv-fill': `${fillPct}%` } as React.CSSProperties}
                    />
                    <div className="crv-terms" role="group" aria-label="Número de cuotas">
                      {TERMS.map((t) => (
                        <button
                          key={t.cuotas}
                          type="button"
                          className={t.cuotas === term.cuotas ? 'is-on' : undefined}
                          aria-pressed={t.cuotas === term.cuotas}
                          onClick={() => setTerm(t)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <div className="crv-terms" role="group" aria-label="Cada cuánto pagas">
                      {FREQS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={f.id === freq.id ? 'is-on' : undefined}
                          aria-pressed={f.id === freq.id}
                          onClick={() => setFreq(f)}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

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
                        <span className="ui-win__sub">
                          Cuota {row.installmentNumber} de {term.cuotas} · {dueDate(row.dueDate)}
                        </span>
                        <span className="ui-win__st">Por pagar</span>
                      </li>
                    ))}
                  </ul>

                  {sim && (
                    <p className="crv-foot">
                      Antes de firmar recibes la Hoja Resumen con estas cifras.
                    </p>
                  )}

                  {!sim && (
                    <p className="crv-wait" role="status">
                      {failed
                        ? 'No pudimos calcular ahora. Vuelve a mover el monto.'
                        : 'Calculando tu cronograma…'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {sim && (
              <div className="ly-piece ly-piece--note ui ui-panel crv-note">
                <p className="crv-note__head">Lo que recibes y lo que devuelves</p>
                <p className="crv-note__line">
                  Recibes <b>S/ {soles(sim.netDisbursed)}</b>
                  <span>menos S/ {soles(sim.disbursementFee)} de comisión de desembolso</span>
                </p>
                <p className="crv-note__line">
                  Devuelves <b>S/ {soles(sim.totalAmount)}</b>
                  <span>
                    en {term.label} · TEA {sim.teaPercent}% · TCEA {sim.tceaPercent.toFixed(2)}%
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
