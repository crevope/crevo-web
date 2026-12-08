# Rediseño del sitio de Crevo — Lenguaje visual y landing

Sub-proyecto 0 (lenguaje visual) y sub-proyecto 1, primera pantalla (la landing).
Los otros tres sub-proyectos toman de aquí sus decisiones.

## Alcance

El sitio entero son 35 pantallas, repartidas así:

|     | Sub-proyecto                                                                      | Pantallas |
| --- | --------------------------------------------------------------------------------- | --------- |
| 0   | Lenguaje visual                                                                   | la base   |
| 1   | Marketing: landing, simulador, tarifas, sobre nosotros, preguntas, ciudades, blog | 8         |
| 2   | Confianza y sesión: legales, libro de reclamaciones, login, registro, recuperar   | 13        |
| 3   | Área privada: panel, solicitar, pagos, perfil, KYC, soporte                       | 14        |

Este documento cubre el 0 y la landing. Cada sub-proyecto siguiente tiene su propio ciclo.

## Frontera de sistemas

El kit de diseño manda en las páginas de marketing. **Tailwind 4 + shadcn siguen mandando en sesión
y área privada**, intactos. La frontera es la que ya separa al sitio que vende del producto que se
usa, y es la misma que trazan Figma o Linear.

El kit vive en `public/assets` y se carga como archivos planos. Ninguna página fuera de marketing
lo referencia.

## El lenguaje visual

1. **La paleta se mantiene, con reparto nuevo.** Navy `#0A192F` manda superficie, texto y acciones
   sobre claro. Oro `#D4AF37` manda las acciones sobre la banda oscura, donde sí contrasta. Cian
   `#00E5FF` queda para el dato vivo dentro del producto, nunca como adorno de página.
   El _blob_ difuso y el degradado de texto en oro desaparecen: son la huella que delata a una IA.
2. **Tipografía con jerarquía.** Chivo + Chivo Mono. La mono da cifras tabulares, que en una
   financiera son contenido. Plus Jakarta Sans sale de las páginas de marketing.
3. **Una sección por pantalla**, con los márgenes izquierdo y derecho iguales.
4. **Un solo marcado para los dos temas.** Nada de bloques duplicados con `dark:hidden`.
5. **Movimiento discreto.** Entrada del héroe al cargar, tarjetas que se levantan 2px, botones que
   se hunden. Nada aparece en cascada al hacer scroll salvo el momento de la banda oscura.
6. **Fotografía con licencia y crédito** en una línea del pie. Hoy la landing no necesita ninguna.
7. **Verificado en navegador real** a 1440, 1024, 820, 768, 390 y 320.

## Hoja de hechos

Todo sale del producto en marcha. Nada se inventa.

| Campo                   | Valor                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------- |
| Qué es                  | Préstamos personales online en Perú, 100% digitales                                    |
| Para quién              | Quien necesita liquidez corta y no pasa por un banco                                   |
| Primer préstamo         | S/ 100 a S/ 500 (Express a 1 cuota, Flex a 2–6 cuotas)                                 |
| Préstamo mayor          | Crevo Plus, S/ 550 a S/ 2.000, 7 a 12 cuotas mensuales                                 |
| El límite (la admisión) | **Plus exige 10 préstamos pagados.** Nadie empieza en S/ 2.000                         |
| TEA                     | 95% para score ≥ 800; 105%, 110% y 112% en los tramos siguientes                       |
| Techo legal             | BCRP 113,16%. Crevo queda debajo en los cuatro tramos                                  |
| Ejemplo real            | S/ 300 a 3 cuotas: recibes S/ 288, devuelves S/ 368,99. TCEA 777,22%                   |
| Comisión de desembolso  | S/ 8 a S/ 35 según el monto                                                            |
| Mora                    | S/ 5 a los 7 días, S/ 10 a los 15, S/ 20 a los 30, S/ 35 y reporte a Infocorp a los 45 |
| Antes de firmar         | Hoja Resumen descargable con TEA, TCEA y cronograma                                    |
| Cumplimiento            | SBS Res. 3274-2017, Ley 28587, Ley 29571. Libro de Reclamaciones en el sitio           |
| Lo que NO hay           | Fotos propias, cifras de volumen verificables, testimonios con permiso                 |

Los testimonios actuales se eliminan: son inventados, repiten una cita y citan S/ 5.000, un monto
que el producto no presta.

## Carta de voz

```
Voz: exacta y llana (copy-registers 1, hechos primero)
Pares: precisa, no fría; directa, no dura
Persona: "tú" para lo que recibes; "Crevo" para lo que hace la empresa
Frases: 8 a 16 palabras; una larga por sección, donde explica el costo
Humor: ninguno. Es dinero prestado
Palabras de la casa: cuota, cronograma, desembolso, TCEA, Hoja Resumen
Nunca: adjetivos sin cifra al lado, virtudes sobre nosotros, promesas de aprobación
```

La prueba del rival: cualquier línea que siga siendo cierta cambiando "Crevo" por otra financiera
se reescribe desde la hoja de hechos.

## Plan de la landing

**Línea 1 — tipo:** software (fintech). `data-type="software"`, `site-kind="software"`.

**Línea 2 — el reparto:** héroe `collage` · paleta propia del cliente (navy acción en claro, oro
acción en oscuro; el kit la resolvió así desde `start.mjs brand`) · tipografía `chivo` ·
radio `sharp` (fintech) · nav `nav-mega` · pie `footer-columns` · cierre `close-word` · ritmo
`dark-band` · botones `tonal` · marca: el logotipo propio de Crevo, que reemplaza a `dots`.
Momento: `line-carries-colour` en la banda oscura. **`counter-rolls` se repartió de nuevo**: pedía
cifras de prueba verificables y no las hay.

| #   | id                  | La idea                                          | La imagen                                      | Pantallas |
| --- | ------------------- | ------------------------------------------------ | ---------------------------------------------- | --------- |
| 1   | hero (collage)      | Lo que pides y lo que devuelves, calculado ahora | El simulador real, funcionando, en el marco    | 1         |
| 2   | app-frame           | El cronograma completo antes de firmar           | La ventana real del producto: cuotas y detalle | 1         |
| 3   | steps               | Tu préstamo en tres pasos                        | Tres tarjetas, cada una con su fragmento       | 1         |
| 4   | split-text-left     | Los tres préstamos y qué abre cada uno           | La comparación con montos y cuotas reales      | 1         |
| 5   | dark-band + momento | Lo que cuesta, dicho entero                      | Panel de costos; la línea de oro lo descubre   | 1         |
| 6   | faq                 | Las últimas dudas, abiertas                      | —                                              | 1         |
| 7   | footer.closing      | `close-word` + `footer-columns`                  | El nombre a lo ancho                           | 1         |

Sección 5 lleva el momento y es la banda oscura: es donde el oro contrasta y donde la página dice
el precio sin rodeos. Ninguna sección sin imagen queda junto a otra sin imagen.

La acción principal, idéntica en nav, héroe, cierre y barra de teléfono: **Simular mi préstamo**.

## Lo construido, y en qué se apartó del plan

Siete secciones, no seis: los costos y las preguntas pidieron dos pantallas
cada una, y la comparación de productos salió de la sección de costos a una
propia. Alturas finales (1440): héroe 1, cronograma 1, pasos 1, préstamos 1,
costos 2, preguntas 2, cierre 1.

Cambios de criterio durante la construcción, cada uno con su razón:

- **`nav-mega` se repartió dos veces y salió igual**, así que se construyó,
  con columnas planas y sin tarjeta de imagen: la receta lo permite para menús
  cortos, y Crevo no tiene fotografías propias.
- **El control del simulador va dentro de la ventana del héroe**, que es más
  de lo que la receta pide (reescribir nombres y cifras). Se hizo porque el
  simulador real de Crevo tiene ese control, y enseñar el producto haciendo lo
  que hace vale más que una captura quieta.
- **El cronograma se simula en el servidor**: `/api/loans/simulate` tiene
  límite de peticiones, y así el HTML sale con las cifras dentro.
- **El diagrama del camino hasta Plus se retiró**: el preset `timeline` dibuja
  un svg vacío y corta sus etiquetas a este ancho. Queda pendiente rehacerlo.
- **La fila TEA salió de las tarjetas de producto**: estaba repetida en la
  banda de costos, y el kit prohíbe decir un dato dos veces.

Las exenciones de la verja están en `.taste-skill/waivers.json`, cada una con
su razón: la sección de costos que el momento mide vacía en reposo, las dos
secciones sin imagen que el kit sí admite (tabla de especificaciones y FAQ), y
las dos utilidades de Tailwind que quitan el anillo de foco en las otras 34
pantallas.

## Lo que queda abierto

- **El aviso de cookies.** Es un elemento fijo que tapa parte de la primera
  pantalla y mete una tercera familia de botones. El kit no admite nada fijo
  fuera de la barra; una notificación de consentimiento sí lo exige. Hay que
  decidir cómo convive, y la decisión tiene implicaciones legales.
- **El límite de peticiones de `/api/loans/simulate`.** El héroe simula
  mientras se mueve el control; con 700 ms de espera sigue siendo mucho para un
  visitante indeciso. Conviene decidir si la landing merece su propia cuota.
- El cliente debe aportar fotografías propias si más adelante quiere secciones
  con gente.
- Testimonios reales con permiso: hoy la página no los tiene y no los finge.
- El diagrama del camino hasta Plus, por rehacer.
- Las otras siete páginas de marketing, y los sub-proyectos 2 y 3.
