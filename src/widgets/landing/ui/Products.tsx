/**
 * Los tres productos, una tarjeta cada uno, con `.rows` del kit: cada fila
 * cerrada por su linea de un pixel, un alto por fila, nada inventado.
 *
 * Sin boton en cada tarjeta: tres "Solicitar prestamo" en una pantalla serian
 * la misma accion repetida tres veces, y la regla de copia lo prohibe. La
 * accion ya esta en la barra, en el heroe y en el cierre.
 *
 * Montos, cuotas, frecuencias y el requisito de prestamos pagados salen
 * del tarifario publico del backend.
 */

/* El diagrama del camino hasta Plus se retiro: el preset timeline dibuja un
   svg vacio y corta sus propias etiquetas en este ancho. Un marco vacio es
   peor que ninguno. Queda pendiente rehacerlo. */

interface Producto {
  nombre: string
  para: string
  filas: { campo: string; valor: string }[]
}

const PRODUCTOS: Producto[] = [
  {
    nombre: 'Crevo Express',
    para: 'Para un apuro corto.',
    filas: [
      { campo: 'Monto', valor: 'S/ 100 a S/ 500' },
      { campo: 'Cuotas', valor: 'Una' },
      { campo: 'Pagas', valor: 'Quincenal o mensual' },
      { campo: 'Se abre', valor: 'Desde el primer préstamo' },
    ],
  },
  {
    nombre: 'Crevo Flex',
    para: 'Para repartir un gasto en partes.',
    filas: [
      { campo: 'Monto', valor: 'S/ 100 a S/ 500' },
      { campo: 'Cuotas', valor: 'De 2 a 6' },
      { campo: 'Pagas', valor: 'Quincenal o mensual' },
      { campo: 'Se abre', valor: 'Desde el primer préstamo' },
    ],
  },
  {
    nombre: 'Crevo Plus',
    para: 'Para quien ya tiene historial aquí.',
    filas: [
      { campo: 'Monto', valor: 'S/ 550 a S/ 2.000' },
      { campo: 'Cuotas', valor: 'De 7 a 12' },
      { campo: 'Pagas', valor: 'Mensual' },
      { campo: 'Se abre', valor: 'Con 10 préstamos pagados' },
    ],
  },
]

export function Products() {
  return (
    <section className="section" id="prestamos">
      <div className="wrap">
        <div className="section-head">
          <h2>Los tres préstamos</h2>
          <p className="t-lead">
            Todos empiezan en Express o Flex. Tu TEA exacta depende de tu score.
          </p>
        </div>

        <div className="grid">
          {PRODUCTOS.map((p) => (
            <article className="card span-4" key={p.nombre}>
              <h3>{p.nombre}</h3>
              <p>{p.para}</p>
              <ul className="rows rows--spec">
                {p.filas.map((f) => (
                  <li key={f.campo}>
                    <span className="rows__name">{f.campo}</span>
                    <span className="rows__value">{f.valor}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
