# Arquitectura — crevo-web

Portal de Crevo: el sitio público y el área privada del cliente. Next.js 16 con App Router,
React 19, Tailwind v4 y shadcn/ui.

Este documento describe la arquitectura **que el repositorio usa hoy**. Donde se aparta de la
teoría, está dicho.

## La regla de oro

**El portal pinta; el backend decide.** Ninguna cuenta de negocio se hace aquí: ni cuotas, ni
intereses, ni mora, ni cuánto falta por pagar, ni en qué etapa está un préstamo si el backend
ya lo sabe. Si una pantalla necesita una cifra, se pide; no se deriva.

Esta regla tiene una cicatriz: la pantalla de Pagos llegó a calcular el importe a cobrar por su
cuenta y cobraba la cuota entera en vez de lo que quedaba de ella. Se corrigió trayendo la
cifra del backend. Cuando aparezca otra vez la tentación de «es solo una resta», esa es la
historia que lo desaconseja.

## Las capas

Feature-Sliced Design. Cinco carpetas en `src/`, de fuera hacia dentro:

```
app/       Rutas del App Router, agrupadas por audiencia    65 archivos
widgets/   Bloques compuestos de una página                 38 archivos
features/  Una capacidad: sus datos, su lógica y su UI      86 archivos
entities/  Los objetos del negocio y su presentación        13 archivos
shared/    Clientes HTTP, config, hooks, ui, SEO            53 archivos
```

Una capa usa las de abajo, nunca las de arriba. `shared/` no sabe que existe ninguna página;
`entities/` no sabe de ninguna feature.

> **Diferencia con el panel.** `crevo-admin` tiene `views/` y no tiene `entities/`; aquí es al
> revés. Al portar una pantalla de un repositorio al otro hay que traducir, no copiar.

### `app/` — rutas por audiencia

Tres grupos, y la frontera entre ellos importa:

| Grupo       | Qué es                                                                           |
| ----------- | -------------------------------------------------------------------------------- |
| `(public)`  | Sitio público: landing, tarifas, blog, FAQ, ciudades. Indexable, orientado a SEO |
| `(private)` | Área del cliente: dashboard, préstamos, pagos, solicitud, KYC, perfil, soporte   |
| `api/`      | Route handlers propios del portal                                                |

### `entities/` — los objetos del negocio

`entities/loan`, `credit-score`, `notification`, `user`. Cada uno con:

```
entities/loan/
  model/types.ts      la forma del objeto, tal como la manda el backend
  lib/                funciones puras sobre él: loanStage.ts, installmentDue.ts
  ui/                 cómo se representa, reutilizable entre pantallas
```

`lib/` es donde cabe lógica, y solo de presentación: traducir un estado que el backend ya
decidió a la etapa que se dibuja, saber qué cuota toca mostrar. Son funciones puras, sin React
ni red, y es lo que más se presta a tener tests.

### `features/` — una capacidad completa

`features/<slice>/` con `api/`, `model/`, `lib/` y `ui/` según necesite. A diferencia del panel,
aquí la UI vive dentro de la feature.

### `widgets/` — bloques de página

`landing-hero`, `loan-card`, `navbar`, `dashboard-sidebar`… Piezas compuestas que una página
coloca. Un widget puede usar features y entidades; nunca al revés.

### `shared/` — lo transversal

| Archivo                  | Para qué                                       |
| ------------------------ | ---------------------------------------------- |
| `api/client.ts`          | Cliente HTTP autenticado, para el área privada |
| `api/publicClient.ts`    | Cliente sin sesión, para el sitio público      |
| `api/backendEndpoint.ts` | Resolución de la URL del backend               |
| `api/rateLimit.ts`       | Límite en los route handlers propios           |
| `seo/`                   | Metadatos y datos estructurados                |
| `ui/`                    | shadcn y los componentes propios               |

Nadie llama a `fetch` por su cuenta: se usa el cliente que corresponda a la audiencia.

## Diseño

Paleta tokenizada en azul marino, dorado y cian, compartida con el sitio público. Dos reglas
que se incumplen con facilidad:

- **Una clase de Tailwind que el proyecto no use ya puede no regenerarse.** Antes de escribir
  `gap-[3.5rem]` o similar, comprobar que esa clase aparezca en algún sitio del repositorio.
  Si no, usar una que ya exista.
- **Nada de interfaz de adorno.** Barras de progreso, medidores o iconos que simulan informar
  sin tener detrás un dato real se borran, no se rediseñan: son el sello más visible de una
  pantalla hecha a la ligera.

## Tests

En `src/__tests__/`, espejando la estructura. Vitest con Testing Library y jsdom.

Lo que conviene cubrir primero: las funciones puras de `entities/*/lib/`, porque concentran las
decisiones de presentación y se prueban sin montar nada.

## Desarrollo

El servidor de desarrollo necesita dos banderas, o no arranca:

```bash
ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn dev
```

`next dev` reescribe `next-env.d.ts`. Antes de operar con git, `git checkout -- next-env.d.ts`.

Gestor de paquetes: **yarn**, nunca npm.

## Dónde poner algo nuevo

| Si es…                                | Va en                                                      |
| ------------------------------------- | ---------------------------------------------------------- |
| Una ruta                              | `app/(public)/` o `app/(private)/` según quién entra       |
| Un bloque que compone una página      | `widgets/<nombre>/`                                        |
| Una capacidad con sus datos y su UI   | `features/<slice>/`                                        |
| La forma de un objeto del backend     | `entities/<objeto>/model/types.ts`                         |
| Traducir un estado a lo que se dibuja | `entities/<objeto>/lib/`, función pura                     |
| Hablar con el backend                 | El cliente de `shared/api/` que corresponda                |
| Un cálculo de negocio                 | **En ningún sitio de este repositorio.** Pídelo al backend |

## Deuda conocida

**`app/(private)/payments/page.tsx` es demasiado grande**: 921 líneas en un solo archivo.
Debería repartirse en widgets y features como el resto del área privada.

**Hay una etiqueta de método de pago desalineada con el backend.** El `METHOD_LABELS` de esa
misma pantalla mapea `TRANSFER`, pero el backend manda `BANK_TRANSFER`: una transferencia se
pinta hoy con el código crudo en vez de «Transferencia». Al tocar métodos de pago, verificar
contra el enum `PaymentMethod` del backend y no contra el mapa existente.
