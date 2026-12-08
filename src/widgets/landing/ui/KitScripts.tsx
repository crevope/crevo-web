'use client'

import { useEffect } from 'react'

/**
 * Carga los modulos del kit DESPUES de hidratar.
 *
 * Un `<script type="module">` en el marcado corre antes de que React hidrate,
 * y motion.js marca el `header` con `data-m-nav`: React encuentra un DOM que
 * no es el que mando el servidor y rehace el arbol entero. Inyectandolos al
 * montar, el kit toma una pagina ya hidratada y nadie se pisa.
 *
 * La entrada del heroe no sufre: la clase `m-enter` ya esta puesta antes del
 * primer pintado y el propio kit la libera a los 700 ms si el script tarda.
 */
/** Los tokens de los fondos; es un script plano, no un modulo. */
const PLANOS = ['/assets/backgrounds/backgrounds.js']

const MODULES = [
  '/assets/system.js',
  '/assets/motion/motion.js',
  '/assets/layout/layout.js',
  '/assets/diagrams/mount.js',
]

export function KitScripts() {
  useEffect(() => {
    const pendientes = [...PLANOS, ...MODULES].filter(
      (src) => !document.querySelector(`script[src="${src}"]`),
    )
    const added = pendientes.map((src) => {
      const el = document.createElement('script')
      if (MODULES.includes(src)) el.type = 'module'
      el.src = src
      document.body.appendChild(el)
      return el
    })
    // No los quitamos al desmontar: el kit engancha oyentes globales y
    // volver a ejecutarlos al navegar duplicaria el trabajo.
    return () => void added
  }, [])

  return null
}
