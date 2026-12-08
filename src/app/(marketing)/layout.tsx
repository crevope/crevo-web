import { PageViewTracker } from '@/features/analytics/ui/PageViewTracker'
import { KitScripts } from '@/widgets/landing/ui/KitScripts'

/**
 * Grupo de rutas de marketing. Aqui manda el kit de diseno (public/assets),
 * no Tailwind + shadcn: la landing, el simulador, tarifas, sobre nosotros,
 * preguntas, ciudades y blog. Sesion y area privada se quedan en shadcn.
 *
 * El orden de las hojas es el que pide el kit, y `crevo-brand.css` va ultima
 * porque layout.css reinicia --ly-scale.
 */

/** Atributos que el kit lee del <html>, puestos antes del primer pintado. */
const HTML_SETUP = `
(function () {
  var h = document.documentElement;
  h.setAttribute('data-type', 'software');
  h.setAttribute('data-radius', 'sharp');
  h.setAttribute('data-ground', 'sky');
  h.setAttribute('data-buttons', 'tonal');
  h.setAttribute('data-motion', '');
  h.classList.add('m-enter', 'mo-js');
  setTimeout(function () { h.classList.add('m-enter-done'); }, 700);
  setTimeout(function () { h.classList.add('mo-safe'); }, 2500);
})();
`

export default function MarketingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* El kit se carga como archivos planos desde public/assets, que es como
          pide montarse en un proyecto que ya tiene su stack. No son modulos
          que Next pueda empaquetar, asi que la regla no aplica aqui. */}
      {/* eslint-disable @next/next/no-css-tags */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Chivo:wght@400..700&family=Chivo+Mono:wght@400..500&display=swap"
      />
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/assets/ui/cards.css" />
      <link rel="stylesheet" href="/assets/ui/base.css" />
      <link rel="stylesheet" href="/assets/motion/motion.css" />
      <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
      <link rel="stylesheet" href="/assets/layout/layout.css" />
      <link rel="stylesheet" href="/assets/icons/icon.css" />
      {/* Una linea por fragmento que usa la pagina, para que se dibuje aunque
          ui.js llegue tarde o no llegue. */}
      <link rel="stylesheet" href="/assets/ui/window/fragment.css" />
      <link rel="stylesheet" href="/assets/ui/doc/fragment.css" />
      <link rel="stylesheet" href="/assets/ui/checklist/fragment.css" />
      <link rel="stylesheet" href="/assets/ui/notify/fragment.css" />
      <link rel="stylesheet" href="/assets/diagrams/diagram.css" />
      <link rel="stylesheet" href="/assets/crevo-brand.css" />

      {/* eslint-enable @next/next/no-css-tags */}

      <script dangerouslySetInnerHTML={{ __html: HTML_SETUP }} />

      {/* El tema claro de estas rutas lo fuerza AppThemeProvider desde la raiz:
          anidar un segundo proveedor aqui no funciona, el de arriba reaplica el
          suyo al montar. */}
      <PageViewTracker />
      {children}

      {/* Los modulos del kit entran despues de hidratar: ver KitScripts. */}
      <KitScripts />
    </>
  )
}
