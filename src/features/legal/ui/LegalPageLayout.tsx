import type { ReactNode } from 'react'
import { JsonLd } from '@/shared/seo/JsonLd'
import { breadcrumbSchema } from '@/shared/seo/schemas/breadcrumb'
import { LandingHeader } from '@/shared/ui/landing-header'
import { LandingFooter } from '@/shared/ui/landing-footer'

interface LegalPageLayoutProps {
  title: string
  version: string
  effectiveDate: string // ISO YYYY-MM-DD; rendered as-is in the header
  intro?: string
  /**
   * Path of the current page (e.g. `/terminos-y-condiciones`). Only used to
   * build the breadcrumb JSON-LD; without it the markup is skipped because an
   * Item URL cannot be formed.
   *
   * Hasta ahora tambien filtraba una tira de «Otros documentos legales» al pie
   * del documento. Se quito: al anadir el pie del sitio, esa tira quedaba
   * apilada 60px por encima de la columna «Informacion legal», que lista los
   * mismos enlaces.
   */
  currentHref?: string
  /**
   * Wraps children in `<article class="legal-prose">` so long-form legal copy
   * picks up the shared typography. Defaults to `true` — set to `false` for
   * pages that ship their own layout (e.g. the Tariff page, which uses cards
   * and tables and would fight with prose spacing/color rules).
   */
  proseWrap?: boolean
  children: ReactNode
}

/**
 * Shared chrome for every legal page (T&C, Privacy, Cookies). Keeps typography,
 * version banner and inter-document links consistent so we never end up with
 * three slightly different "look-and-feels" for legal copy.
 */
export function LegalPageLayout({
  title,
  version,
  effectiveDate,
  intro,
  currentHref,
  proseWrap = true,
  children,
}: LegalPageLayoutProps) {
  // BreadcrumbList JSON-LD: Inicio → {title}. Drives the breadcrumb rich
  // snippet Google shows above the page URL in search results, so users
  // see the hierarchy ("Crevo › Tarifas") instead of the raw path.
  // Only emit when we know the canonical path (currentHref) — without it
  // we can't build a valid Item URL and Google would silently drop the
  // markup.
  const breadcrumb = currentHref ? breadcrumbSchema([{ name: title, path: currentHref }]) : null

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0F172A] text-[#0A192F] dark:text-[#F1F5F9]">
      {breadcrumb && <JsonLd id="ld-breadcrumb" data={breadcrumb} />}
      <LandingHeader />

      {/* Estas paginas eran un callejon sin salida: ni cabecera ni pie, y como
          unica salida un «Volver al inicio». Quien llega aqui desde una busqueda
          no tenia forma de ver el resto del sitio. Ahora llevan el mismo marco
          que las demas publicas, y ese enlace sobra porque el logo ya lleva a la
          portada.
          El contenedor baja de max-w-5xl a max-w-3xl: a 5xl el texto corria a
          ~105 caracteres por linea, muy por encima de los 65-75 legibles. */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 sm:px-8 pt-28 pb-16">
        <header className="mb-10 pb-6 border-b border-gray-200 dark:border-[#334155]">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">{title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span>
              Versión{' '}
              <strong className="font-semibold text-[#0A192F] dark:text-[#D4AF37]">
                {version}
              </strong>
            </span>
            <span aria-hidden>•</span>
            <span>Vigente desde {effectiveDate}</span>
          </div>
          {intro && (
            <p className="mt-6 text-base text-gray-600 dark:text-gray-300 leading-relaxed">
              {intro}
            </p>
          )}
        </header>

        {proseWrap ? <article className="legal-prose">{children}</article> : <div>{children}</div>}
      </main>

      <LandingFooter />
    </div>
  )
}
