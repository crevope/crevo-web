/**
 * `steps`: como se usa el producto, en orden, con el resultado de cada paso a
 * la vista. Tres pasos reales, tres fragmentos distintos del kit.
 *
 * Los requisitos, el tiempo de respuesta y los bancos salen de las preguntas
 * frecuentes del propio sitio; nada esta inventado.
 */
export function Steps() {
  return (
    <section className="section" id="pasos">
      <div className="wrap">
        <div className="section-head">
          <h2>Tu préstamo en 3 pasos</h2>
          <p className="t-lead">
            Todo ocurre en el navegador. No pedimos boletas, declaraciones de SUNAT ni avales.
          </p>
        </div>

        <div className="grid">
          <article className="card card--row span-4">
            <span className="step-num">1</span>
            <h3>Completas tu solicitud</h3>
            <p>
              Tus datos, tu DNI y la cuenta donde quieres el dinero. La evaluación es 100% digital.
            </p>
            <div className="panel">
              <div className="stage stage--fade-b">
                <div className="ui ui-panel ui-checks at-rise fit">
                  {/* Lo que el solicitante va tachando, no los requisitos:
                      el kit tacha lo hecho, y una lista de requisitos tachados
                      se lee como si ya no hicieran falta. */}
                  <div className="ui-checks__head">
                    <div className="ui-title">Tu solicitud</div>
                    <span className="ui-spacer" />
                    <div className="ui-meta">2 de 4</div>
                  </div>
                  <div className="ui-checks__bar">
                    <i style={{ ['--k' as string]: '0.5' }} />
                  </div>
                  <ul className="ui-checks__list">
                    <li className="ui-check is-done">
                      <span className="ui-check__box">
                        <svg viewBox="0 0 16 16">
                          <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                        </svg>
                      </span>
                      <span className="ui-check__label">Tus datos y tu correo</span>
                    </li>
                    <li className="ui-check is-done">
                      <span className="ui-check__box">
                        <svg viewBox="0 0 16 16">
                          <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                        </svg>
                      </span>
                      <span className="ui-check__label">Foto de tu DNI</span>
                    </li>
                    <li className="ui-check">
                      <span className="ui-check__box">
                        <svg viewBox="0 0 16 16">
                          <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                        </svg>
                      </span>
                      <span className="ui-check__label">Selfie para verificar</span>
                    </li>
                    <li className="ui-check">
                      <span className="ui-check__box">
                        <svg viewBox="0 0 16 16">
                          <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                        </svg>
                      </span>
                      <span className="ui-check__label">Cuenta bancaria o CCI</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </article>

          <article className="card card--row span-4">
            <span className="step-num">2</span>
            <h3>Te evaluamos en minutos</h3>
            <p>
              La evaluación es automática. En la mayoría de casos sabes si fuiste aprobado en menos
              de 10 minutos.
            </p>
            <div className="panel">
              <div className="stage stage--fade-b">
                <div className="ui ui-notify at-rise fit">
                  <ul className="ui-notify__list">
                    <li className="ui-note">
                      <span className="ui-note__ico">
                        <svg className="ui-icon" viewBox="0 0 16 16">
                          <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                        </svg>
                      </span>
                      <span className="ui-note__text">
                        <span className="ui-note__title">
                          Solicitud recibida<time>ahora</time>
                        </span>
                        <span className="ui-note__body">Crevo Flex, S/ 300 a 6 cuotas</span>
                      </span>
                    </li>
                    <li className="ui-note">
                      <span className="ui-note__ico">
                        <svg className="ui-icon" viewBox="0 0 16 16">
                          <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                        </svg>
                      </span>
                      <span className="ui-note__text">
                        <span className="ui-note__title">
                          Identidad verificada<time>2m</time>
                        </span>
                        <span className="ui-note__body">DNI y selfie contrastados</span>
                      </span>
                    </li>
                    <li className="ui-note">
                      <span className="ui-note__ico">
                        <svg className="ui-icon" viewBox="0 0 16 16">
                          <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                        </svg>
                      </span>
                      <span className="ui-note__text">
                        <span className="ui-note__title">
                          Aprobado<time>6m</time>
                        </span>
                        <span className="ui-note__body">Revisa tu Hoja Resumen y firma</span>
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </article>

          <article className="card card--row span-4">
            <span className="step-num">3</span>
            <h3>Recibes el dinero el mismo día</h3>
            <p>
              Transferencia a tu cuenta en BCP, Interbank, BBVA, Scotiabank o cualquier banco
              peruano. También funciona con CCI.
            </p>
            <div className="panel panel--device">
              <div className="stage stage--fade-br">
                <div className="ui ui-panel ui-win at-corner">
                  <div className="ui-win__bar">
                    <span className="ui-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="ui-win__crumb">
                      Crevo <i>/</i> <b>Mis préstamos</b>
                    </span>
                  </div>
                  <div className="ui-win__body">
                    <div className="ui-win__main">
                      <ul className="ui-win__rows">
                        <li className="ui-win__row">
                          <span className="ui-avatar" data-tone="3" aria-hidden="true">
                            F
                          </span>
                          <span className="ui-win__who">S/ 288.00</span>
                          <span className="ui-win__sub">Flex · 6 cuotas</span>
                          <span className="ui-win__st is-done">Desembolsado</span>
                        </li>
                        <li className="ui-win__row">
                          <span className="ui-avatar" data-tone="2" aria-hidden="true">
                            E
                          </span>
                          <span className="ui-win__who">S/ 192.00</span>
                          <span className="ui-win__sub">Express · 1 cuota</span>
                          <span className="ui-win__st is-done">Pagado</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
