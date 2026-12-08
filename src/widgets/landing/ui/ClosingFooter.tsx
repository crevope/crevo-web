/**
 * `footer.closing`: fila 1 el cierre repartido (`close-word`), fila 2 el
 * directorio (`footer-columns`). Una sola seccion, como pide el kit.
 *
 * Sin linea de creditos: la pagina no usa ninguna fotografia. Sin iconos
 * sociales: la marca no nos dio las cuentas.
 *
 * El Libro de Reclamaciones va en la fila legal porque en Peru es obligatorio
 * que se vea desde cualquier pagina, no por diseno.
 */
export function ClosingFooter() {
  return (
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">Pide tu préstamo</h2>
              <p className="t-lead">
                La respuesta llega el mismo día. Si aprueba, el dinero va a tu cuenta bancaria.
              </p>
            </div>
            <a className="btn btn--primary" href="/register">
              Solicitar préstamo
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path className="m-arrow__stem" d="M1 6h8" />
                <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </a>
          </div>
          <p className="close__word" aria-hidden="true">
            Crevo
          </p>
        </div>

        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="#top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/wordmark-navy.svg" alt="Crevo" height={22} />
              </a>
              <p className="footer__lede">Préstamos online en Perú</p>
            </div>

            <div className="span-2 footer__col">
              <h3>Préstamos</h3>
              <ul>
                <li>
                  <a href="#prestamos">Express</a>
                </li>
                <li>
                  <a href="#prestamos">Flex</a>
                </li>
                <li>
                  <a href="#prestamos">Plus</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Cronograma</h3>
              <ul>
                <li>
                  <a href="#cronograma">Cuotas y fechas</a>
                </li>
                <li>
                  <a href="#pasos">Cómo funciona</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Costos</h3>
              <ul>
                <li>
                  <a href="#costos">Tasas y comisiones</a>
                </li>
                <li>
                  <a href="/tarifas">Tarifario</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Preguntas</h3>
              <ul>
                <li>
                  <a href="#preguntas">Dudas frecuentes</a>
                </li>
                <li>
                  <a href="/sobre-nosotros">Sobre Crevo</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer__legal">
            <span className="crv-legal">
              <span>© 2026 Crevo</span>
              <a href="/politica-de-privacidad">Privacidad</a>
              <a href="/terminos-y-condiciones">Términos</a>
              <a href="/libro-de-reclamaciones">Libro de Reclamaciones</a>
            </span>
            <div className="socials" />
          </div>
        </div>
      </div>
    </footer>
  )
}
