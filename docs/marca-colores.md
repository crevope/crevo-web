# Crevo — Colores de marca

Una sola fuente: `src/app/globals.css`. Los colores se declaran ahí como
`--crevo-*` y **nada más en todo el repositorio declara un color de marca**.
Los roles (`--brand-*`) y los tokens de shadcn (`--primary`, `--card`,
`--border`…) los referencian con `var()`.

## Principales

|           | Hex       | Papel                                                                                                |
| --------- | --------- | ---------------------------------------------------------------------------------------------------- |
| **Navy**  | `#0A192F` | Estructura: títulos, barra lateral, texto fuerte. Es la confianza.                                   |
| **Jade**  | `#0F766E` | La marca y la acción: botones, enlaces, el anillo del score.                                         |
| **Ámbar** | `#F59E0B` | La energía: datos destacados, avisos, sellos. **Nunca un botón principal** — competiría con el jade. |

Navy y jade son fríos; el ámbar es el contrapunto cálido, el mismo papel que
el amarillo cumple junto al azul en Rayo.

## Secundarios

Acompañan. Sirven a estados y gráficos, nunca mandan en una pantalla.

|           | Hex       | Papel                                                                           |
| --------- | --------- | ------------------------------------------------------------------------------- |
| Terracota | `#DC6238` | Series de gráficos, ilustración                                                 |
| Bosque    | `#15803D` | Pagado, completado, verificado                                                  |
| Carmesí   | `#BE123C` | Error. Carmesí y no rojo puro, para que no compita con el ámbar ni con la marca |

## Neutros

`#FFFFFF` superficie · `#F8FAFC` fondo · `#E5E7EB` líneas · `#64748B` texto de apoyo

## En modo oscuro

No hay una segunda paleta: los mismos colores suben de peso, porque sobre
fondo oscuro los tonos profundos se apagan.

|         | Claro     | Oscuro    |
| ------- | --------- | --------- |
| Jade    | `#0F766E` | `#2DD4BF` |
| Ámbar   | `#F59E0B` | `#FBBF24` |
| Bosque  | `#15803D` | `#4ADE80` |
| Carmesí | `#BE123C` | `#FB7185` |

El navy no invierte: es la estructura en ambos temas.

## Tres reglas que la paleta sostiene

1. **El color de marca no puede ser rojo, verde ni ámbar puro.** El rojo
   significa error, el verde «pagado» y el ámbar «aviso». Una marca que pisa
   un semántico deja al producto sin forma de avisar. Se comprobó en pantalla:
   con la marca en coral, el candado de «Tus datos viajan cifrados» se leía
   como una alerta.
2. **Los iconos que prometen seguridad no llevan el color de la acción.** Van
   en bosque.
3. **El botón principal lleva la marca de fondo** (`--brand-secondary`) y
   encima `--brand-on-secondary`, que es blanco en claro y navy en oscuro.
   Nunca el navy de fondo con la marca como texto.

## El dorado

`#D4AF37` sale del producto. Dos colores de marca compiten y ninguno gana, y
era el que alejaba a Crevo de parecer cercana: el oro metálico dice banca
privada, que choca con préstamos de S/ 100 a S/ 500. Su sitio es el logo.
