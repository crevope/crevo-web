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

## Hacia dónde va

Esta sección es el objetivo, no el estado. El criterio para que algo entre aquí es uno solo:
**qué cambio estructural habría evitado un fallo que este sistema produjo de verdad.**

### Que no se equivoque

**El contrato de la API en un solo sitio.** El backend define `PaymentMethod` en su dominio y
este portal lo vuelve a escribir a mano en al menos tres sitios: el `METHOD_LABELS` de la
pantalla de pagos, el `DeclarablePaymentMethod` de `entities/loan/model/types.ts` y los
literales sueltos de los formularios. El panel hace lo mismo por su cuenta. Es el mismo valor
escrito a mano en cuatro sitios de tres repositorios, y ya costó que una transferencia se
pintara con su código crudo.

El objetivo es que esa copia no exista: el backend publica el contrato (tipos generados, o un
OpenAPI del que se generen) y este portal lo consume. Una desalineación pasa de ser una etiqueta
rota en producción a un error de compilación.

Es lo que más fallos evita y la única pieza que cruza los tres repositorios.

**Que una cifra de negocio no se pueda calcular aquí.** La regla de oro lo dice, pero nada la
impide: la pantalla de Pagos calculó su propio importe y cobraba la cuota entera en vez de lo que
quedaba. El objetivo es que los tipos del contrato traigan las cifras ya calculadas y que no
exista en el repositorio ninguna función que las derive, de modo que la regla deje de depender de
que alguien la recuerde.

**Un solo FSD para los dos frontends.** El panel tiene `views/` —que es como llamó a lo que FSD
llama `pages/`— y no tiene `entities/`. Unificarlo convierte portar una pantalla en copiar, en
vez de traducir. Es el cambio más barato de la lista.

**Partir `app/(private)/payments/page.tsx`.** Las 921 líneas de la sección anterior no son solo
incómodas: son la razón de que el error del importe pasara desapercibido. Repartirla en widgets y
features como el resto del área privada es lo que hace revisable esa pantalla.

### Que no se caiga

**Las fronteras de error ya están, y hay que conservarlas.** Este repositorio tiene `error.tsx` y
`loading.tsx` en los dos grupos de rutas, más un `global-error.tsx`. Es más de lo que tiene el
panel, que no tiene ninguno. Cada grupo de rutas nuevo debería nacer con los suyos.

**Que un backend lento no deje la pantalla en blanco.** Toda lectura necesita su estado de carga y
su estado de fallo; toda acción que escribe, poder fracasar sin dejar la interfaz a medias. En el
área privada esto es lo que separa «el servicio va lento» de «la aplicación está rota» a ojos del
cliente.

**Que el sitio público no dependa del backend para renderizar.** Las rutas de `(public)` son la
cara comercial y se indexan. Lo ideal es que un backend caído degrade su contenido dinámico pero
no impida que la landing, las tarifas y el blog se sirvan.

### Lo que no haría

- **Cambiar de gestor de estado ni de librería de datos.** Lo que hay cubre el caso.
- **Añadir una capa de caché propia por delante del backend.** Multiplica los sitios donde una
  cifra puede quedar vieja, que es justo el fallo que este portal ya tuvo.
- **Mover lógica de negocio aquí para ahorrar una llamada.** Es el origen del bug del importe.

### Orden

Primero el contrato único, que es lo que evita la clase de fallo que este repositorio ya sufrió
dos veces y se decide junto con el backend. Después partir la pantalla de pagos. El unificado de
FSD es barato pero no urge, y hay que hacerlo a la vez en los dos frontends.

## Deuda conocida

**`app/(private)/payments/page.tsx` es demasiado grande**: 921 líneas en un solo archivo.
Debería repartirse en widgets y features como el resto del área privada.

**Hay una etiqueta de método de pago desalineada con el backend.** El `METHOD_LABELS` de esa
misma pantalla mapea `TRANSFER`, pero el backend manda `BANK_TRANSFER`: una transferencia se
pinta hoy con el código crudo en vez de «Transferencia». Al tocar métodos de pago, verificar
contra el enum `PaymentMethod` del backend y no contra el mapa existente.
