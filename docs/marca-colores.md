# Crevo — Colores de marca

Una sola fuente: `src/app/globals.css`. Los colores se declaran ahí como
`--crevo-*` y **nada más en el repositorio declara un color de marca**. Los
roles (`--brand-*`) y los tokens de shadcn (`--primary`, `--card`, `--border`…)
los referencian con `var()`.

## Principales

|              | Hex       | Papel                                                               |
| ------------ | --------- | ------------------------------------------------------------------- |
| **Petróleo** | `#042F2E` | Estructura: fondo, barra lateral, títulos.                          |
| **Jade**     | `#0F766E` | La marca y la acción: botones, enlaces. En oscuro sube a `#2DD4BF`. |
| **Arena**    | `#E3C88F` | El acento cálido: superficies y sellos. Como texto, `#8A6A2F`.      |

Petróleo y jade son el mismo color a dos profundidades; la arena es el
contrapunto cálido. Son materiales —mar y desierto—, no colores vivos: de ahí
que acompañen cifras y contratos sin gritar.

## Secundarios

Acompañan a estados y gráficos. Nunca mandan en una pantalla.

|           | Hex claro | Hex oscuro | Papel                               |
| --------- | --------- | ---------- | ----------------------------------- |
| Bosque    | `#15803D` | `#4ADE80`  | Pagado, completado, verificado      |
| Carmesí   | `#BE123C` | `#FB7185`  | Error                               |
| Ámbar     | `#F59E0B` | `#FBBF24`  | Aviso: vence pronto, cuota atrasada |
| Terracota | `#DC6238` | `#FB923C`  | Series de gráficos                  |

## Neutros

Claro: `#FFFFFF` superficie · `#F8FAFC` fondo · `#E5E7EB` líneas · `#64748B` apoyo
Oscuro: `#0B3B38` superficie · `#022C28` fondo · `#134E4A` líneas · `#9FB8B4` apoyo

## Las cuatro reglas

1. **La marca no puede ser roja, verde ni ámbar.** El rojo significa error, el
   verde «pagado» y el ámbar «aviso». Una marca que pisa un semántico deja al
   producto sin forma de avisar — y al cliente dudando medio segundo cada vez
   que los ve juntos en una pantalla de cuotas.
2. **El acento tampoco.** Por eso la arena y no el ámbar: es cálida sin
   parecerse a ninguno de los tres estados.
3. **Los iconos que prometen seguridad** —candado, escudo, UIF— van en bosque,
   nunca en el color de la acción. Se comprobó en pantalla: con la marca en
   coral, el candado de «Tus datos viajan cifrados» se leía como una alerta.
4. **El botón principal lleva la marca de fondo** (`--brand-secondary`) y
   encima `--brand-on-secondary`. Nunca el fondo oscuro con la marca de texto.

## Por qué estos y no otros

El morado está cuádruplemente ocupado (Nubank, Yape, Solventa, Merite); el
magenta es Nequi y Merite; el azul es Ualá, BBVA, Plin, Interbank y BCP; el
naranja de acento lo llevan Apurata, Merite y BCP; el verde brillante, Apurata,
Solventa e Interbank.

El teal profundo no lo lleva nadie como color principal en préstamos peruanos.
Y los tres competidores directos usan paletas saturadas y calientes —el código
visual del «préstamo rápido»—; en un sector donde el obstáculo real es la
desconfianza, ser el sobrio del grupo es posicionamiento.

## El dorado

`#D4AF37` sale del producto. Dos colores de marca compiten y ninguno gana, y el
oro metálico dice banca privada, que choca con préstamos de S/ 100 a S/ 500. Su
sitio es el logo.
