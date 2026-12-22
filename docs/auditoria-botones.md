# Auditoría de botones y enlaces

Segunda vuelta: migración de acciones completada; cierre pendiente de la revisión visual. El gate actual figura al final.

## Inventario y coherencia

El inventario pasó de 98 a 50 firmas locales de clases de fondo y texto. Incluye hover, variantes de tema y expresiones condicionales. Es un conteo de declaraciones, no de pares RGB renderizados. El detalle íntegro está en auditoria-botones-inventario.json.

Las acciones simples comparten cuatro intenciones: principal, secundaria, destructiva y enlace. Button contiene sus colores y estados. Las variantes inversas permiten texto sobre superficies oscuras; control conserva contenido compuesto y selección sin imponer tipografía ni dimensiones nuevas. No se eliminaron las diferencias semánticas de las categorías y pestañas.

| Uso                 | Antes                                                                         | Ahora                                                   |
| ------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------- |
| Principal en claro  | Petróleo sobre jade, jade sobre petróleo, blanco sobre petróleo, verde o azul | Blanco sobre jade; hover sobre jade profundo            |
| Principal en oscuro | Texto petróleo o blanco según la pantalla                                     | Grafito sobre jade claro                                |
| Secundaria          | Grises y tintes locales                                                       | Foreground/background, secondary o ghost del sistema    |
| Destructiva         | Rojos locales, incluidos algunos demasiado claros                             | Destructive y sus variantes de borde/superficie inversa |
| Enlace de acción    | Petróleo, jade o azul                                                         | Jade adaptado al tema y a las islas oscuras             |

## Contraste medido

Se usó WCAG 2.x: canales sRGB linealizados, luminancia 0.2126R + 0.7152G + 0.0722B y ratio (Lmayor + 0.05)/(Lmenor + 0.05). Umbral 4.5 para texto normal y 3 para texto de al menos 24 px, o 18.66 px en negrita. Son cálculos sobre los colores declarados; no se afirma que sustituyan una comprobación visual.

| Hallazgo real                                   | Ratio anterior | Ubicación                                                                                                                   | Corrección                                                                           |
| ----------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Petróleo #042f2e sobre jade #0f766e             | 2.64           | Acciones en loans, loan detail, kyc, learn y otras del inventario                                                           | Principal: blanco/jade, 5.47                                                         |
| Petróleo sobre jade profundo #0d5f59 en hover   | 1.93           | Mismas acciones; también el token hover de las islas oscuras                                                                | Blanco/jade profundo, 7.50                                                           |
| Jade sobre petróleo                             | 2.64           | CTA de tarifas, preguntas frecuentes, simulador, páginas de ciudad, sobre nosotros y NextCreditCard; hover de LandingFooter | CTA principal compartido; footer marcado data-surface=dark, jade claro/petróleo 7.77 |
| Blanco sobre verde #059669                      | 3.77           | EarlyPayoffCard, confirmar prepago                                                                                          | Principal compartido, 5.47 en claro                                                  |
| Rojo #ef4444 sobre blanco                       | 3.76           | profile, acción de eliminar                                                                                                 | Variante destructiva del sistema                                                     |
| Blanco sobre extremo jade #2dd4bf del degradado | 1.86           | Navbar: contadores e iniciales dentro de enlaces                                                                            | Par sólido de marca                                                                  |
| Extremo cyan oklch(0.8 0.13 198) sobre blanco   | 1.78           | Enlace de marca de Navbar, 20 px negrita; tampoco alcanza 3                                                                 | Texto jade, 5.47                                                                     |

En el principal oscuro, grafito #0e0e10 sobre jade #2dd4bf da 10.36 y sobre el hover #5eead4 da 13.04. En la isla oscura del modo claro, el hover cambia conjuntamente a tinta blanca para evitar el par petróleo/jade profundo.

Degradados revisados por sus extremos: petróleo → #1a365d con blanco, 14.47 y 12.14 (learn, security-info dos bloques, sobre-nosotros, loan detail y pay); petróleo → petróleo suave con blanco, 14.47 y 12.38 (RecoveryCodesModal y TwoFactorSetup); azul #1a56ff → #0a40cc con blanco, 5.50 y 8.02 (modal de loan detail). No encontré fallos en esos pares opacos. Los degradados translúcidos de NextCreditCard y el aviso de loan detail conservan sus superficies; sus CTA ya tienen fondo sólido propio. No se certifica el contraste de todos sus descendientes sin renderizado. El slider, la línea activa y la imagen OpenGraph no son texto de botón o enlace.

La revisión de clases de focus-visible y active no mostró cambios adicionales de fondo/texto que generasen otro fallo. No se verificaron esos estados en una pantalla funcional. Los controles deshabilitados conservan su atenuación; están exentos del requisito de contraste de texto de controles activos.

## Migración y cursor

Se migraron 115 botones nativos de 35 archivos y 28 enlaces de acción. Quedan 0 botones nativos dentro del alcance. Los 7 restantes pertenecen a las exclusiones explícitas: 5 en features/simulator y 2 en widgets/landing-hero. No se modificaron esas carpetas.

No había select o details nativos que migrar. El único table nativo es la implementación del componente compartido Table.

La regla global de globals.css cubre botones, enlaces, roles interactivos, pestañas, inputs pulsables, etiquetas asociadas y elementos con onClick marcados data-clickable. La regla de deshabilitados aparece después y tiene mayor especificidad; usa not-allowed. Button deja de desactivar los eventos de puntero mediante CSS para que el cursor de un botón nativamente disabled pueda verse, manteniendo su atributo disabled.

## Pantallas

Se levantó yarn dev en el puerto 3012 con ALLOW_BUILD_WITHOUT_TARIFF=1 y ALLOW_BUILD_WITHOUT_SENTRY=1. El navegador interactivo agotó dos veces su tiempo de espera. El intento alternativo con Chrome headless encontró timeouts y respuestas 500 por falta de NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY. No se pudo validar visualmente ninguna de las ocho rutas funcionales, ni en claro ni en oscuro. Las capturas de error no cuentan como revisión de las pantallas solicitadas.

Existe .env.local en el checkout principal, pero no se leyó ni copió: la revisión automática rechazó la copia por posible contenido de credenciales. Se necesita autorización para reutilizar únicamente las variables públicas necesarias. No se crearon valores ficticios ni se modificó la configuración para eludir esa validación.

## Gate

| Comando                                                              | Resultado                                                                                                                                                                           |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tsc --noEmit (con Yarn)                                              | Pasó en la comprobación final.                                                                                                                                                      |
| yarn test                                                            | Pasó: 78/78 pruebas, 12 archivos, con el comando original fuera del sandbox. La primera ejecución tuvo cinco timeouts bajo carga; también pasó una repetición con un worker y 30 s. |
| yarn lint                                                            | Pasó: 0 errores y 22 avisos. Se conservó la excepción existente del enlace offline, moviéndola junto al ancla tras envolverla en Button para mantener la recarga completa.          |
| ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn build | Primero falló la descarga de Chivo. Con red, compiló y pasó TypeScript, pero falló al recopilar /api/firebase-messaging-sw por las tres variables públicas ausentes.                |

No se considera cerrado el encargo ni se hace commit mientras falte el gate completo. No se hizo push ni PR.

## Segunda vuelta (21 de diciembre de 2026)

Se conservaron los cambios sin commit de la primera vuelta y sus hallazgos de contraste, incluido el hover anterior de 1.93:1. Solo se trabajó en este worktree y en feat/botones-shadcn-cursor. Se utilizó el .env.local proporcionado, sin leer ni copiar configuración del checkout principal.

### Acciones migradas

De los 143 usos de size="content", se convirtieron 90 acciones: 59 a default, 26 a lg y 5 a sm. Comparten altura, padding, radio, tipografía, alineación, separación de iconos y estados del sistema. Se quitaron los estilos duplicados de botones y de enlaces hijos de asChild. Se mantuvieron anchos, márgenes y colocación. Los dos botones para regenerar códigos usan la acción principal del sistema, en lugar del fondo ámbar local. Se añadió inverseOutline al componente compartido para conservar el borde de la acción de soporte sobre petróleo sin escribirlo en el sitio de uso. No hicieron falta tamaños nuevos.

Se conservaron deliberadamente 53 usos de content:

- 13 controles compuestos: pestañas, filtros, selección y switch.
- 5 tarjetas o controles con contenido compuesto.
- 10 controles de chat.
- 12 controles de icono.
- 2 items de navegación.
- 11 acciones de texto en línea.

Conservan sus dimensiones o composición propias. El registro por archivo, con tamaño elegido o motivo de conservación, está en auditoria-botones-vuelta2.json. Sus líneas corresponden al estado previo a la conversión y al formateo.

### Revisión de pantallas pendiente

El servidor arrancó en http://localhost:3014 con ALLOW_BUILD_WITHOUT_TARIFF=1 y ALLOW_BUILD_WITHOUT_SENTRY=1; reconoció .env.local y anunció Ready. Se utilizó yarn.cmd porque PowerShell bloquea el lanzador yarn.ps1.

No se pudo abrir ninguna pantalla: la herramienta de navegador devolvió "The browser access host is unavailable"; al intentar el Chrome existente mediante la herramienta de escritorio devolvió "Computer Use was not approved to use Google Chrome". No se eludió esa restricción. No se vieron /, /tarifas, /simulador ni /login en claro u oscuro. Tampoco se vieron /dashboard, /loans, /payments, /profile ni /request-loan, ni se pudo determinar si había una sesión disponible.

El hover real, el cursor pointer y el cursor not-allowed en un botón deshabilitado siguen sin verificar en pantalla. Se revisaron sus declaraciones en Button y globals.css; esa inspección de código no sustituye la comprobación visual.

### Gate de esta vuelta

- yarn.cmd tsc --noEmit: pasó.
- yarn.cmd test: pasó, 78/78 pruebas en 12 archivos. El primer intento no arrancó por acceso denegado de esbuild bajo el sandbox; la ejecución autorizada fuera del sandbox pasó.
- yarn.cmd lint: pasó, 0 errores y 22 avisos.
- Build con ALLOW_BUILD_WITHOUT_TARIFF=1 y ALLOW_BUILD_WITHOUT_SENTRY=1: pasó; compilación, TypeScript y generación de las 57 páginas completadas.

No se hace commit: la instrucción de cierre lo condiciona a completar ambas tareas y la revisión visual sigue bloqueada. No se hizo push ni se abrió PR.
