/**
 * Barra fija del sitio de marketing, repartida como `nav-mega`.
 *
 * El menu de "Prestamos" abre el panel de columnas planas, sin tarjeta con
 * imagen: la receta lo permite para menus cortos, y Crevo no tiene fotografias
 * propias que poner ahi. Inventar una no es una opcion.
 *
 * El logotipo propio reemplaza a la marca repartida (`dots`).
 * La accion principal dice lo mismo aqui, en el heroe, en el cierre y en la
 * barra del telefono: "Solicitar prestamo".
 */
export function LandingNav() {
  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Ir al contenido
        </a>

        <a className="nav__logo" href="#top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark-navy.svg" alt="Crevo" height={22} />
        </a>

        <nav className="nav__links" aria-label="Principal">
          <div className="nav__item">
            <a className="nav__link" href="#prestamos">
              Préstamos{' '}
              <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d="M3 4.5l3 3 3-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-3">
                  <p className="t-label">Desde el primer préstamo</p>
                  <a href="#prestamos">
                    Crevo Express<span>S/ 100 a S/ 500, una sola cuota</span>
                  </a>
                  <a href="#prestamos">
                    Crevo Flex<span>S/ 100 a S/ 500, de 2 a 6 cuotas</span>
                  </a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Después de pagar</p>
                  <a href="#prestamos">
                    Crevo Plus<span>S/ 550 a S/ 2.000, 7 a 12 cuotas</span>
                  </a>
                  <a href="#costos">
                    Tasas y comisiones<span>TEA, TCEA y mora, al detalle</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="nav__item">
            <a className="nav__link" href="#cronograma">
              Cronograma
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#costos">
              Costos
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#preguntas">
              Preguntas
            </a>
          </div>
        </nav>

        <div className="nav__actions">
          <a className="nav__link" href="/login">
            Ingresar
          </a>
          <a className="btn btn--primary" href="/register">
            Solicitar préstamo
          </a>
        </div>

        {/* system.js lo convierte en la hoja a pantalla completa por debajo de
            640 y le mueve el aria-expanded. Sin este boton no hay menu movil. */}
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menú">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              d="M2 5h14M2 13h14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  )
}
