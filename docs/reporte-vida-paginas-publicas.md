# Vida en las páginas públicas

Trabajo en `feat/vida-paginas-publicas`, exclusivamente en este worktree.

## Imágenes

Una sola fotografía documental, reutilizada en dos encuadres: vertical en la portada y panorámico en «Sobre nosotros». Muestra a dos vendedoras preparando comida en Pacasmayo, Perú. Aporta un contexto cotidiano real sin fingir clientes, testimonios, personal ni instalaciones de Crevo.

- Autor: **Joshuan Barboza**.
- Fuente: [Street Food Vendor in Pacasmayo, Peru Market — Pexels](https://www.pexels.com/photo/street-food-vendor-in-pacasmayo-peru-market-37666749/).
- Licencia: [Pexels](https://www.pexels.com/license/). Permite uso y modificación gratuitos; no se atribuye respaldo de las personas retratadas.
- Archivo: `public/images/pacasmayo-market-source.jpg`, copia de 1600 × 1065 px, **193.720 bytes / 189,2 KiB**.
- Los créditos están en una única línea del footer, con enlace a la fuente y aclaración de que las personas no representan clientes. No hay pies de foto.
- `next/image` reserva el marco y adapta la descarga al dispositivo mediante `sizes`; utiliza los formatos AVIF/WebP que ya configura el proyecto. Las dos apariciones están en sus respectivos heroes y se precargan. No se añadieron imágenes debajo del hero.

## Movimiento

- Una entrada del hero al cargar, de 300 ms con `ease-out`. No se usan observadores de scroll ni se repite al desplazarse.
- La foto amplía 1,025 dentro de un marco que no cambia de tamaño: 250 ms.
- Las tarjetas enlazadas suben 2 px y los enlaces de los párrafos dibujan su subrayado: 200 ms.
- `prefers-reduced-motion: reduce` desactiva animaciones y transiciones en toda la página pública, incluidos cabecera y footer. También elimina las transformaciones de hover. El contenido conserva su visibilidad.
- No se añadieron contadores de tasas, cuotas ni cifras financieras. El simulador sigue mostrando lo que devuelve su implementación existente.

## Cambios por ruta

| Ruta                    | Cambio                                                                                                                                                                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Hero con foto dominante. El simulador real pasa a la sección siguiente, conserva `#simulador` y se presenta en un marco de móvil. Se mantiene el ejemplo representativo junto al simulador. Márgenes comunes y secciones de al menos una pantalla en escritorio. |
| `/tarifas`              | Composición, separación entre secciones y entrada del encabezado. No se reescribieron textos, cargos ni cifras.                                                                                                                                                  |
| `/simulador`            | Composición del contenedor, encabezado y movimiento reducido; se conserva el componente existente.                                                                                                                                                               |
| `/sobre-nosotros`       | Foto panorámica, ritmo de secciones y lectura. La isla regulatoria utiliza el token petróleo y `data-surface="dark"`; se corrige el título claro sobre su fondo oscuro.                                                                                          |
| `/preguntas-frecuentes` | Hero separado del acordeón, márgenes y entrada. Se preservan las preguntas y las respuestas.                                                                                                                                                                     |
| `/blog`                 | Hero, márgenes y tarjetas enlazadas que responden al hover.                                                                                                                                                                                                      |
| `/prestamos-en/[city]`  | La plantilla compartida recibe los márgenes, ritmo y entrada. La comprobación visual utilizó Lima; el build genera las seis ciudades. No se añadieron fotos que pudieran confundirse con una ciudad distinta.                                                    |

Los cambios compartidos viven en `shared/ui`. No se tocaron `features/simulator/**`, `widgets/landing-hero/**` ni `LoanRates.tsx`. No se añadieron dependencias ni utilidades nuevas de Tailwind. La paleta y las variantes de botones se conservaron.

## Peso y rendimiento

Medición local con Chromium, servidor de desarrollo en el puerto 3012, sin limitar red ni CPU. Mediana de cuatro visitas por ruta: 1440 y 390 px, claro y oscuro. Los bytes corresponden a recursos transferidos que registra Performance API, excluyen el documento y están afectados por caché y recursos del servidor de desarrollo; no son el peso de producción.

| Ruta              | Recursos antes | Recursos después | LCP antes | LCP después | CLS antes / después |
| ----------------- | -------------: | ---------------: | --------: | ----------: | ------------------: |
| `/`               |    1.991.665 B |      2.050.207 B |  3.478 ms |    3.112 ms |               0 / 0 |
| `/sobre-nosotros` |     32.475,5 B |      156.669,5 B |    618 ms |      780 ms |               0 / 0 |

La foto añade transferencia, especialmente en «Sobre nosotros». Estos tiempos de desarrollo no demuestran una mejora ni una regresión de producción: hay compilación, calentamiento y caché, y el sandbox utilizó la fuente de respaldo al no alcanzar Google Fonts. El build fuera del sandbox sí descargó la fuente de marca. No se sustituyeron las fuentes ni se alteró su configuración.

Las 28 visitas posteriores a los cambios devolvieron HTTP 200, sin desbordamiento horizontal y con CLS 0. Las imágenes cargaron con dimensiones positivas. Otras ocho visitas verificaron las dos páginas con foto a 1024 y 768 px, en ambos temas, también sin desbordamiento y con CLS 0. En las 36 comprobaciones, las animaciones de `main` quedaron desactivadas con movimiento reducido.

Se hizo además una pasada de 28 visitas sobre el **build de producción**, servido localmente en 3012 con la fuente de marca: todas devolvieron HTTP 200, sin desbordamiento, con las imágenes cargadas y con movimiento reducido respetado. La mediana de LCP fue **650 ms en portada** y **588 ms en «Sobre nosotros»**; el CLS máximo de las 28 visitas fue **0,000179**. Los recursos transferidos medianos fueron 615.929 B y 95.208,5 B, respectivamente. Son resultados locales sin limitación de red y con caché compartida entre visitas del mismo contexto; no equivalen a métricas de usuarios reales ni tienen una medición anterior de producción con la que compararse.

Evidencias locales, excluidas de Git por la regla existente de `test-results/`:

- `test-results/public-visual-before/`: 28 capturas y `metrics.json`.
- `test-results/public-visual-after/`: 28 capturas y `metrics.json`.
- `test-results/public-visual-tablet/`: 8 capturas y `metrics.json`.
- `test-results/public-visual-production/`: 28 capturas del build y `metrics.json`.
- Script reproducible: `node scripts/public-visual-audit.mjs after`; tablets: `node scripts/public-visual-audit.mjs tablet --tablet`. Requiere Chrome y el servidor en 3012.

## Gate y límites de validación

| Comando                                                                | Resultado                                                                                                                                |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `yarn tsc --noEmit` (equivalente al `npx tsc --noEmit` solicitado)     | Correcto.                                                                                                                                |
| `yarn test`                                                            | 12 archivos y 78 tests correctos. La primera ejecución falló por restricciones de lectura de esbuild; al repetir fuera del sandbox pasó. |
| `yarn lint`                                                            | Correcto: 0 errores, 22 advertencias en código preexistente.                                                                             |
| `ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn build` | Correcto: 57 páginas generadas. Se ejecutó fuera del sandbox para acceder a la fuente de Google.                                         |

Se usaron los `.cmd` de Yarn por la política de ejecución de PowerShell. No se copiaron ni modificaron variables de entorno.

**Pendiente de verificar con backend disponible:** las cifras reales, el cronograma y la reacción del simulador. Con las variables públicas suministradas, el entorno no entrega tarifario ni simulación: el tarifario muestra su aviso existente y el simulador su estado de carga o error. No se falsearon respuestas, importes ni interfaces de verificación. Cualquier cambio dentro de los dos directorios reservados al otro agente queda para su integración posterior. El gate con las excepciones autorizadas comprueba la compilación, no certifica los datos financieros para publicar.
