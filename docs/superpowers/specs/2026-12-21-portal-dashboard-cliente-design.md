# Rediseño del portal del cliente — la pantalla principal

**Fecha:** 2026-12-21
**Repo:** `crevo-web`
**Alcance:** `/dashboard` y solo `/dashboard`, en sus cinco estados.

---

## 1. Por qué

El sitio público se rediseñó entero (21 rutas, v1.2.16 → v1.2.22). El portal privado se quedó
atrás y hoy desentona. Pero el problema no es solo que se vea viejo:

- `dashboard/page.tsx` son **835 líneas** que atienden a cinco situaciones distintas a la vez,
  con condicionales entremezcladas y 23 iconos importados en la cabecera.
- El portal **no usa el sistema que ya existe**. Hay `card.tsx`, `button.tsx`, `badge.tsx` y
  `table.tsx` de shadcn en `shared/ui` sin estrenar, mientras el portal declara a mano
  `const cardCls = 'bg-white dark:bg-brand-card border border-brand-border rounded-lg'` y lo
  repite **16 veces**.
- `EVALUATING` no existe en el frontend. Cero apariciones en todo `src/`. El backend lo tiene en
  su mapa de transiciones (`PENDING → EVALUATING → APPROVED/REJECTED`) aunque hoy ningún caso de
  uso lo asigne: es una trampa esperando a que alguien la pise.

### Estado real del producto

En **producción** hay **11 usuarios y 1 préstamo, en `PENDING`**. Las pantallas de préstamo al
día, en mora y pagado no las ha visto nunca nadie con datos reales. Esto se diseña para lo que
viene, no para corregir algo que esté fallando hoy ante clientes.

---

## 2. Decisión de estructura

La pantalla principal **cambia entera según el momento del cliente**, en vez de ser una sola
pantalla con secciones que aparecen y desaparecen.

```
entities/loan/lib/loanStage.ts        función pura: (loan, user, kyc) → Stage
widgets/dashboard/ui/
  StageNoLoan.tsx                     sin préstamo
  StageInProgress.tsx                 en trámite
  StageOnTrack.tsx                    al día
  StageOverdue.tsx                    en mora
  StageFinished.tsx                   recién pagado
app/(private)/dashboard/page.tsx      resuelve la etapa y monta la vista
```

### `loanStage.ts` es una función pura, no un hook

Diez estados entran, cinco etapas salen. Se prueba con una tabla de casos sin renderizar nada, y
la regla queda escrita en un solo sitio. Vive en `entities/loan` porque derivar el momento a
partir del estado del préstamo es conocimiento de la entidad, no del widget.

Esto no es una idea importada: `frontend-rayocr` ya trabaja así en
`features/portal/miembros/member.logic.ts` — 60 líneas de funciones puras exportadas
(`currentLines`, `memberLevel`, `isNewPlus`, `canContinue`) con su `member.logic.spec.ts` al lado.

### El mapeo

| Etapa         | Estados que cubre                                          |
| ------------- | ---------------------------------------------------------- |
| `no-loan`     | sin préstamo, o `PAID`/`REJECTED`/`CANCELLED` ya cerrado   |
| `in-progress` | `PENDING`, `EVALUATING`, `APPROVED`, `SIGNED`, `DISBURSED` |
| `on-track`    | `ACTIVE`                                                   |
| `overdue`     | `OVERDUE`                                                  |
| `finished`    | `PAID` dentro de los **30 días** siguientes al último pago |

**El `default` es `in-progress`.** Cualquier estado que el front no reconozca —`EVALUATING` hoy, y
los que vengan— aterriza ahí, que es la respuesta honesta: _tu solicitud sigue en curso_. La
trampa se desactiva sin tener que adivinar el futuro.

Un cliente tiene **como mucho un préstamo en curso** (`findActiveByUserId` devuelve uno o
ninguno, y cualquier estado no terminal bloquea pedir otro). La pantalla nunca tiene que resolver
«¿cuál de tus préstamos?», y por eso no hay tabla ni pestañas.

---

## 3. Las tres reglas de las cinco pantallas

1. **Una sola acción en dorado.** Nunca dos cosas compitiendo. Lo secundario va en gris y más
   abajo.
2. **Ningún botón cuando no hay nada que pulsar.** En `in-progress` esperando evaluación, la
   pantalla dice _no tienes que hacer nada ahora_ en vez de ofrecer un botón inútil. Cuando el
   estado pase a `APPROVED`, esa misma pantalla saca el botón de firmar. Tomado del
   `proceso-credito-banner` de CR, que distingue «aún accionable» (pasos 1-3, con CTA) de «ya no
   hay nada que retomar» (pasos 4-5, solo estado).
3. **Siempre se dice qué pasa después.** «Suele tomar menos de 10 minutos», «te avisamos por
   correo», «faltan 15 días». El silencio sobre lo que viene es lo que genera consultas al chat.

---

## 4. Qué muestra cada etapa

### 4.1 `no-loan`

Protagonista: el monto disponible y el botón de pedir. Debajo, el estado de los requisitos
(identidad verificada, correo confirmado) como lista corta, y si alguno falta, **ese** pasa a ser
la acción en dorado en vez de «pedir préstamo».

### 4.2 `in-progress`

Un recorrido vertical de cinco pasos con el actual marcado:

> Enviaste tu solicitud → Estamos evaluándola → Aceptas la propuesta → Firmas el contrato →
> Recibes tu dinero

Adaptado del vocabulario de CR (`Registrá tus datos / Aceptá la propuesta / Firmá los documentos
/ Tu crédito aprobado / Desembolso en camino`), en español peruano y sin voseo.

Con botón solo cuando el estado es accionable (`APPROVED` → firmar). En `PENDING`/`EVALUATING`,
un aviso de que no hay nada que hacer y por dónde llegará la respuesta.

### 4.3 `on-track`

La cuota próxima arriba (monto, fecha, días que faltan, botón de pagar), y debajo el avance:
cuánto lleva pagado del total, barra de progreso, las cuotas restantes con sus fechas, y acceso al
cronograma completo.

### 4.4 `overdue`

**La pieza de la cuota es el mismo componente que en `on-track`, con otra intensidad** — ámbar →
rojo, icono de advertencia, borde más grueso. Copiado del criterio de `due-alert.tsx` de la app
de CR (52 líneas que cubren los dos casos con `daysUntilDue < 0`). El cliente reconoce la pieza de
siempre, encendida, en vez de aterrizar en una pantalla desconocida en el peor momento.

Encima, lo propio de la mora: el desglose (cuánto es cuota, cuánto es mora, cuánto es comisión) y
una salida visible a soporte. **Sin tono de cobranza:** se muestra el número y se ofrece ayuda.

### 4.5 `finished`

Lo pagado, que no hubo retrasos, y el monto disponible nuevo. Es el mejor momento comercial para
volver a pedir y hoy esa persona cae en un dashboard vacío.

**Dura 30 días desde el último pago.** Pasados, el cliente ve `no-loan`: celebrar un préstamo que
terminó hace medio año es ruido, y lo que necesita entonces es el botón de pedir.

---

## 5. De dónde sale cada número

Ningún número se escribe en el frontend. Esta sección existe porque los mockups iniciales tenían
dos cifras inventadas que no habrían sobrevivido al contacto con los datos.

| Dato                      | Origen                              | Nota                                                                                                                                                                                                                            |
| ------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monto disponible          | `GET /my-limits`                    | **Nunca un literal.** Depende del tier del cliente, la fase activa y el producto. Hoy `ACTIVE_PHASE_LIMITS = PHASE_1_LIMITS`: un TIER_C ve S/ 150 y un TIER_D, S/ 100 — no S/ 500.                                              |
| Cuota, fechas, cronograma | préstamo e installments del backend |                                                                                                                                                                                                                                 |
| Mora                      | backend                             | **No es una fórmula simple.** `ApplyMoraInterest` usa días de gracia, niveles y una comisión de cobranza al subir de nivel, todo parametrizado en BD. La pantalla muestra el desglose que entregue el backend; no lo recalcula. |
| Estado del préstamo       | `loan.status`                       | Vía `loanStage.ts`.                                                                                                                                                                                                             |

Si un dato no viene del backend, **no se pinta**. Nada de barras ni indicadores que simulen
informar sin datos detrás.

---

## 6. Lo que se extrae de paso

La base se arregla rediseñando, no en un refactor aparte:

- **`cardCls` muere.** Los 16 usos pasan al `card.tsx` de shadcn que ya existe.
- **Catálogo central de textos** del dashboard, en vez de cadenas sueltas por componente (patrón
  de `core/texts/texts.ts` en la app de CR).
- **Formateo de moneda y fecha** en un solo sitio, reutilizando lo que ya haya en `shared/lib`.

---

## 7. Qué NO entra

Las otras 17 pantallas privadas siguen como están. `loans/[loanId]` seguirá teniendo sus 1815
líneas al terminar esta tanda, y `profile` sus 1461. Son la tanda siguiente.

Tampoco entra: cambiar la navegación lateral, el chat de soporte, las notificaciones ni nada del
backend, salvo que aparezca un dato que el portal necesite y no exista.

---

## 8. Criterios de éxito

1. **Ningún archivo monolítico.** Medible, no aspiracional:
   - `dashboard/page.tsx` ≤ **100 líneas** (hoy 835). Solo resuelve la etapa y monta la vista.
   - Ningún `Stage*.tsx` por encima de **200 líneas**. El que se pase, se parte.

   La referencia son las dos del equipo: el rediseño de CR (`feat/seccion-miembros-cr`) quitó ~680
   líneas netas —`profile.component.ts` perdió 127 y `profile.component.css`, 305— y la app de CR,
   donde `home.tsx` son 5 líneas y `home-screen.tsx`, 90.

   La suma total **sí puede subir**, porque aparecen componentes y tests que antes no existían. Lo
   que no puede es que siga habiendo un archivo que lo haga todo.

2. `loanStage.ts` tiene test de tabla que cubre **los diez estados**, incluido `EVALUATING`.
3. Las cinco etapas se ven en claro y en oscuro, a 390px y a 1440px.
4. Contraste WCAG AA en las cinco, medido en el navegador con el fondo efectivo real (el método
   de la v1.2.22), no a ojo.
5. `yarn lint` sin errores, `yarn build` verde, los 11 tests e2e pasando.
6. Cero literales hexadecimales nuevos: todo por tokens.

---

## 9. Riesgos y lo que no sé

- **Ninguna de estas pantallas se ha visto con datos reales**, porque en producción no hay
  préstamos más allá de uno en `PENDING`. El diseño se apoya en el modelo del backend, no en
  observación de uso.
- **No hay QA visual del portal privado** y sigue sin haberlo: entrar requiere una cuenta de
  cliente con préstamos en cada estado. Habrá que sembrar datos en sandbox por cada etapa, o las
  cinco pantallas se entregan sin haberlas visto nunca con datos.
- **El desglose de la mora está sin confirmar.** Sé que hay días de gracia, niveles y comisión,
  pero no he leído la fórmula completa ni qué expone la API. Hay que hacerlo antes de diseñar esa
  pantalla en detalle.
- **`EVALUATING` queda cubierto pero no resuelto**: el `default` evita la pantalla rota, pero si
  algún día el backend empieza a usarlo, conviene darle su propio texto.

---

## 10. Pruebas

- `loanStage.ts`: test de tabla, los diez estados más los casos de usuario sin KYC y sin correo
  verificado.
- Cada `Stage*.tsx`: render con datos de ejemplo, comprobando que **la acción primaria es la que
  toca** y que en `in-progress` no accionable **no hay ninguna**.
- Contraste: medición en navegador de las cinco etapas, en los dos temas.
- e2e: la suite actual debe seguir en verde; no se añaden casos nuevos en esta tanda.
