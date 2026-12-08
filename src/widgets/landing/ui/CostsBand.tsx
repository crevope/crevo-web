/**
 * La banda oscura del ritmo repartido (`dark-band`), y la que lleva el momento
 * `line-carries-colour`: una linea de oro de un pixel sube por el panel y va
 * descubriendo la seccion sobre el fondo navy.
 *
 * Es la seccion donde la pagina dice el precio entero. Si hay un sitio donde
 * un prestamista no puede andar con rodeos, es este.
 *
 * Lleva ademas el diagrama de que entra en la TCEA: sin el, esta seccion, la
 * de los tres prestamos y la de preguntas serian tres seguidas sin imagen, que
 * el kit no permite. Y es la pregunta que de verdad se hace quien compara.
 *
 * Todas las cifras vienen del tarifario publico: /api/tariff.
 */

const TCEA_DIAGRAMA = {
  layout: 'fanin',
  alt: 'La TEA, la comisión de desembolso, la de mantenimiento y el IGV entran en la TCEA, que se escribe en la Hoja Resumen.',
  sources: [
    { label: 'TEA', sub: '95% a 112%' },
    { label: 'Desembolso', sub: 'S/ 8 a S/ 35' },
    { label: 'Mantenimiento', sub: '2% por periodo' },
    { label: 'IGV', sub: '18%' },
  ],
  target: { label: 'TCEA' },
  then: { label: 'Hoja Resumen', meta: 'antes de firmar' },
}

export function CostsBand() {
  return (
    <section
      className="section ground-inverse"
      id="costos"
      data-moment="line-carries-colour"
      data-moment-opts='{"from": "base"}'
    >
      <div className="wrap">
        <div className="section-head">
          <h2>Lo que cuesta, dicho entero</h2>
          <p className="t-lead">
            Un préstamo corto en Perú es caro. Estas son las cifras con las que firmas, y las mismas
            que aparecen en tu Hoja Resumen.
          </p>
        </div>

        <div className="grid">
          <div className="span-5">
            <ul className="rows">
              <li>
                <span className="rows__name">TEA</span>
                <span className="rows__value">95% a 112% al año</span>
              </li>
              <li>
                <span className="rows__name">Techo del BCRP</span>
                <span className="rows__value">113,16% al año</span>
              </li>
              <li>
                <span className="rows__name">Comisión de desembolso</span>
                <span className="rows__value">S/ 8 a S/ 35</span>
              </li>
              <li>
                <span className="rows__name">IGV</span>
                <span className="rows__value">18% de las comisiones</span>
              </li>
              <li>
                <span className="rows__name">Mora, a los 7 días</span>
                <span className="rows__value">S/ 5</span>
              </li>
              <li>
                <span className="rows__name">Mora, a los 15 días</span>
                <span className="rows__value">S/ 10</span>
              </li>
              <li>
                <span className="rows__name">Mora, a los 30 días</span>
                <span className="rows__value">S/ 20</span>
              </li>
              <li>
                <span className="rows__name">Mora, a los 45 días</span>
                <span className="rows__value">S/ 35 e Infocorp</span>
              </li>
            </ul>
          </div>

          <div className="span-6 start-7">
            <div className="panel">
              <div className="dg" data-diagram={JSON.stringify(TCEA_DIAGRAMA)} />
            </div>
            <p>
              La cobranza se hace de lunes a sábado, entre las 7 y las 20 horas, como manda la Ley
              27598. Sin hostigamiento y sin llamar a tus contactos.
            </p>
            <p>
              <a className="link" href="/tarifas">
                Ver el tarifario completo
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
