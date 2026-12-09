/**
 * Bases de la API que el SERVIDOR puede usar, en orden de preferencia.
 *
 * Hay dos necesidades distintas y antes estaban confundidas en una sola
 * variable:
 *
 *  - **Al servir**, el host interno de Docker (`BACKEND_UPSTREAM_URL`,
 *    `http://backend-sbx:3000`) es el bueno: no sale a internet, no pasa
 *    por Caddy y no gasta TLS.
 *  - **Al construir**, ese host no existe. El build corre en un runner de
 *    GitHub, fuera de la red del VPS. Para eso está `BACKEND_PUBLIC_URL`
 *    (`https://api.sandbox.crevo.pe`), que se alcanza desde cualquier
 *    sitio.
 *
 * Confundirlas fue el bug del 08-dic: el build no alcanzaba el backend,
 * las secciones que leen el tarifario se horneaban vacías, y la solución
 * de entonces —`force-dynamic`— dejó la portada sin caché de CDN.
 *
 * No se distingue por fase de build sino probando en orden: al servir, la
 * primera funciona y la segunda no se usa nunca.
 *
 * `NEXT_PUBLIC_API_URL` va al final y solo si es absoluta. En el
 * despliegue por dominios separados (Vercel) es la \u00fanica que hay y ya trae
 * el `/api` dentro; en sandbox es `/api` a secas, relativa, y en el
 * servidor no hay origen al que colgarla.
 */
export function backendApiBases(): string[] {
  const limpia = (u: string | undefined) => u?.trim().replace(/\/+$/, '') || null

  const interna = limpia(process.env.BACKEND_UPSTREAM_URL)
  const publica = limpia(process.env.BACKEND_PUBLIC_URL)
  const expuesta = limpia(process.env.NEXT_PUBLIC_API_URL)

  const bases = [
    interna ? `${interna}/api` : null,
    publica ? `${publica}/api` : null,
    expuesta?.startsWith('http') ? expuesta : null,
  ].filter((b): b is string => b !== null)

  return [...new Set(bases)]
}

/**
 * Un build sin backend alcanzable debe fallar, no publicar una portada sin
 * costos. La \u00fanica excepci\u00f3n es el job de CI, que compila con valores de
 * relleno para comprobar que el c\u00f3digo compila y tira el resultado.
 */
export function seToleraBuildSinBackend(): boolean {
  return process.env.ALLOW_BUILD_WITHOUT_TARIFF === '1'
}
