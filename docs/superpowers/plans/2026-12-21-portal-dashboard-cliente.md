# Rediseño de la pantalla principal del portal — Plan de implementación

> **Para agentes:** SUB-SKILL OBLIGATORIA: usa `superpowers:subagent-driven-development` (recomendado) o `superpowers:executing-plans` para ejecutar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`) para seguimiento.

**Objetivo:** Que `/dashboard` cambie entera según el momento del cliente —sin préstamo, en trámite, al día, en mora, recién pagado— en vez de ser un archivo de 835 líneas que atiende a las cinco a la vez.

**Arquitectura:** Una función pura `loanStage()` traduce estado del préstamo + usuario a una de cinco etapas. Cada etapa es su propio componente en `widgets/dashboard/ui/`. `page.tsx` queda fino: resuelve la etapa y monta la vista. La pieza de la cuota es un único componente con dos intensidades (al día / en mora), no dos pantallas sin parentesco.

**Stack:** Next.js 16.4.6 (App Router, Turbopack) · React 19 · Tailwind v4 · shadcn · Zustand 5 · lucide-react 1.7 · TypeScript 5.7 · Vitest (se instala en la Tarea 1) · Playwright 1.49.

**Spec:** `docs/superpowers/specs/2026-12-21-portal-dashboard-cliente-design.md`

## Restricciones globales

Se aplican a **todas** las tareas:

- **yarn, nunca npm.** `yarn add`, `yarn test`, `yarn lint`.
- **Código e identificadores en inglés. Todo texto visible al usuario, en español.** Incluidos los mensajes de error.
- **Indentación de 2 espacios.** Comentarios concisos: uno corto por función cuando aporte.
- **Comentarios en español** en `crevo-web` (es el idioma de los archivos del portal).
- **Cero literales hexadecimales.** Solo tokens: `brand-primary`, `brand-accent`, `brand-surface`, `brand-card`, `brand-border`, `brand-text-muted`.
- **No inventar clases de Tailwind nuevas.** En este repo una clase que el proyecto no use ya puede no regenerarse (`gap-[3.5rem]` falló). Usa clases que aparezcan en otro archivo del repo.
- **Ningún componente nuevo declara `cardCls`.** Se usa `Card` de `@/shared/ui/card`.
- **Ningún número se escribe a mano en pantalla.** Monto disponible: `GET /my-limits`. Mora y comisiones: del backend. Si un dato no viene del backend, no se pinta.
- **Commits sin atribución a Claude.** Un solo autor, sin trailers `Co-Authored-By`.
- **Antes de cada commit:** `git checkout -- next-env.d.ts` (Next lo reescribe).
- **Build sin backend:** `ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn build`.
- **Rama:** todo el trabajo va en `feat/dashboard-cliente`, creada desde `develop` actualizado.

---

## Estructura de archivos

**Se crean:**

| Archivo                                         | Responsabilidad                     |
| ----------------------------------------------- | ----------------------------------- |
| `vitest.config.ts`                              | Configuración del runner (Tarea 1)  |
| `src/entities/loan/lib/loanStage.ts`            | Función pura: estado → etapa        |
| `src/__tests__/entities/loan/loanStage.test.ts` | Tabla de los 10 estados             |
| `src/widgets/dashboard/lib/texts.ts`            | Catálogo de textos del dashboard    |
| `src/widgets/dashboard/ui/InstallmentAlert.tsx` | Pieza de la cuota, dos intensidades |
| `src/widgets/dashboard/ui/StageNoLoan.tsx`      | Etapa sin préstamo                  |
| `src/widgets/dashboard/ui/StageInProgress.tsx`  | Etapa en trámite                    |
| `src/widgets/dashboard/ui/StageOnTrack.tsx`     | Etapa al día                        |
| `src/widgets/dashboard/ui/StageOverdue.tsx`     | Etapa en mora                       |
| `src/widgets/dashboard/ui/StageFinished.tsx`    | Etapa recién pagado                 |
| `src/widgets/dashboard/index.ts`                | Barrel de la feature                |
| `src/__tests__/widgets/dashboard/*.test.tsx`    | Un test por etapa                   |

**Se modifican:**

| Archivo                                    | Cambio                                       |
| ------------------------------------------ | -------------------------------------------- |
| `src/entities/loan/model/types.ts`         | Añadir `EVALUATING` a `LoanStatus`           |
| `src/entities/loan/ui/LoanStatusBadge.tsx` | Entrada `EVALUATING` en `STATUS_CLASSES`     |
| `src/shared/lib/constants.ts`              | Entrada `EVALUATING` en `LOAN_STATUS_LABELS` |
| `src/entities/loan/index.ts`               | Exportar `loanStage` y `LoanStage`           |
| `src/app/(private)/dashboard/page.tsx`     | De 835 líneas a ≤100                         |
| `package.json`                             | Script `test`, dependencias de Vitest        |

---

### Tarea 1: Montar el runner de tests unitarios

**Por qué existe esta tarea:** `crevo-web` no tiene ninguno. Solo Playwright e2e. Sin esto, el criterio de éxito del spec («test de tabla con los diez estados») es inalcanzable. Es la precondición de todo lo demás.

**Archivos:**

- Crear: `vitest.config.ts`
- Crear: `src/__tests__/setup.ts`
- Crear: `src/__tests__/smoke.test.ts`
- Modificar: `package.json`

**Interfaces:**

- Consume: nada.
- Produce: el comando `yarn test`, que todas las tareas siguientes usan. Los tests viven en `src/__tests__/` espejando la arquitectura de `src/`.

- [ ] **Paso 1: Crear la rama desde develop actualizado**

```bash
cd /c/Users/erosj/Desktop/Yo/Proyectos/crevo/crevo-web
git checkout develop && git pull
git checkout -b feat/dashboard-cliente
```

- [ ] **Paso 2: Instalar las dependencias**

```bash
yarn add -D vitest@^3 @vitejs/plugin-react@^5 jsdom@^26 @testing-library/react@^16 @testing-library/jest-dom@^6 @testing-library/user-event@^14 @testing-library/dom@^10
```

- [ ] **Paso 3: Escribir la configuración**

Crear `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    // Playwright vive en tests/e2e: que Vitest no la toque.
    exclude: ['node_modules/**', 'tests/e2e/**', '.next/**'],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```

Crear `src/__tests__/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Paso 4: Añadir el script a package.json**

En el bloque `"scripts"`, añadir después de `"format:check"`:

```json
    "test": "vitest run",
    "test:watch": "vitest",
```

- [ ] **Paso 5: Escribir el test de humo**

Crear `src/__tests__/smoke.test.ts`:

```ts
import { describe, it, expect } from 'vitest'

describe('runner de tests', () => {
  it('ejecuta y resuelve el alias @', async () => {
    const { formatCurrency } = await import('@/shared/lib/utils')
    expect(typeof formatCurrency).toBe('function')
  })
})
```

- [ ] **Paso 6: Ejecutar y verificar que pasa**

```bash
yarn test
```

Esperado: `1 passed`. Si falla al resolver `@`, revisar el alias del paso 3.

- [ ] **Paso 7: Verificar que no rompe nada**

```bash
yarn lint && ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn build
```

Esperado: lint 0 errores, build termina con las 57 rutas.

- [ ] **Paso 8: Commit**

```bash
git checkout -- next-env.d.ts
git add vitest.config.ts src/__tests__/setup.ts src/__tests__/smoke.test.ts package.json yarn.lock
git commit -m "chore: montar vitest para tests unitarios

El repo no tenia runner: solo Playwright e2e. Los tests van en
src/__tests__/ espejando la arquitectura de src/."
```

---

### Tarea 2: `EVALUATING` en el tipo `LoanStatus`

**Por qué:** El backend tiene diez estados (`PENDING → EVALUATING → APPROVED/REJECTED`). El frontend declara nueve. Si el backend empieza a emitir `EVALUATING`, hoy la insignia cae al estilo de `CANCELLED` y muestra el texto crudo. El backend es la fuente de verdad: se corrige el front.

**Archivos:**

- Modificar: `src/entities/loan/model/types.ts`
- Modificar: `src/entities/loan/ui/LoanStatusBadge.tsx:4-13`
- Modificar: `src/shared/lib/constants.ts:1-11`
- Test: `src/__tests__/entities/loan/LoanStatusBadge.test.tsx`

**Interfaces:**

- Consume: `yarn test` (Tarea 1).
- Produce: `LoanStatus` con diez miembros, incluido `'EVALUATING'`. Las tareas siguientes lo dan por hecho.

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/entities/loan/LoanStatusBadge.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoanStatusBadge } from '@/entities/loan'

describe('LoanStatusBadge', () => {
  it('muestra EVALUATING con su etiqueta propia, no el codigo crudo', () => {
    render(<LoanStatusBadge status="EVALUATING" />)
    expect(screen.getByText('En evaluación')).toBeInTheDocument()
  })

  it('no cae al estilo de CANCELLED cuando el estado es EVALUATING', () => {
    const { container } = render(<LoanStatusBadge status="EVALUATING" />)
    expect(container.firstChild).not.toHaveClass('bg-muted/40')
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/entities/loan/LoanStatusBadge.test.tsx
```

Esperado: FAIL. TypeScript rechaza `status="EVALUATING"` porque no está en la unión.

- [ ] **Paso 3: Añadir el estado al tipo**

En `src/entities/loan/model/types.ts`, sustituir el bloque `export type LoanStatus` entero por:

```ts
export type LoanStatus =
  | 'PENDING'
  | 'EVALUATING'
  | 'APPROVED'
  | 'REJECTED'
  | 'SIGNED'
  | 'DISBURSED'
  | 'ACTIVE'
  | 'OVERDUE'
  | 'PAID'
  | 'CANCELLED'
```

- [ ] **Paso 4: Añadir la etiqueta**

En `src/shared/lib/constants.ts`, dentro de `LOAN_STATUS_LABELS`, añadir tras la línea de `PENDING`:

```ts
  EVALUATING: 'En evaluación',
```

- [ ] **Paso 5: Añadir el estilo de la insignia**

En `src/entities/loan/ui/LoanStatusBadge.tsx`, dentro de `STATUS_CLASSES`, añadir tras la línea de `PENDING`:

```ts
  EVALUATING: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
```

- [ ] **Paso 6: Ejecutar los tests y el compilador**

```bash
yarn test && npx tsc --noEmit
```

Esperado: tests PASS, `tsc` 0 errores. `Record<LoanStatus, string>` en `LoanStatusBadge.tsx` era el único mapa exhaustivo del repo; si `tsc` señala otro, añadirle la entrada `EVALUATING` igual que arriba.

- [ ] **Paso 7: Commit**

```bash
git checkout -- next-env.d.ts
git add src/entities/loan/model/types.ts src/entities/loan/ui/LoanStatusBadge.tsx src/shared/lib/constants.ts src/__tests__/entities/loan/LoanStatusBadge.test.tsx
git commit -m "fix: anadir EVALUATING al tipo LoanStatus del front

El backend transiciona PENDING -> EVALUATING -> APPROVED/REJECTED y el
front solo declaraba nueve estados. Si el backend lo emitia, la insignia
caia al estilo de CANCELLED y mostraba el codigo crudo."
```

---

### Tarea 3: `loanStage()` — la función pura

**Archivos:**

- Crear: `src/entities/loan/lib/loanStage.ts`
- Modificar: `src/entities/loan/index.ts`
- Test: `src/__tests__/entities/loan/loanStage.test.ts`

**Interfaces:**

- Consume: `LoanStatus` con `EVALUATING` (Tarea 2); el patrón `Loan | LoanStatus` de `loanUtils.ts`.
- Produce:

  ```ts
  export type LoanStage = 'no-loan' | 'in-progress' | 'on-track' | 'overdue' | 'finished'
  export function loanStage(loan: Loan | LoanStatus | null | undefined, now?: Date): LoanStage
  export const FINISHED_WINDOW_DAYS = 30
  ```

  Las tareas 6-10 montan un componente por cada valor de `LoanStage`; la tarea 11 llama a `loanStage()` desde `page.tsx`.

- [ ] **Paso 1: Escribir el test de tabla que falla**

Crear `src/__tests__/entities/loan/loanStage.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { loanStage, type LoanStage } from '@/entities/loan'
import type { Loan, LoanStatus } from '@/entities/loan'

// Préstamo mínimo: loanStage solo mira status y updatedAt.
const makeLoan = (status: LoanStatus, updatedAt = '2026-12-21T10:00:00Z') =>
  ({ status, updatedAt }) as Loan

const NOW = new Date('2026-12-21T12:00:00Z')

describe('loanStage', () => {
  // Los diez estados del dominio, uno por fila.
  const table: Array<[LoanStatus, LoanStage]> = [
    ['PENDING', 'in-progress'],
    ['EVALUATING', 'in-progress'],
    ['APPROVED', 'in-progress'],
    ['SIGNED', 'in-progress'],
    ['DISBURSED', 'in-progress'],
    ['ACTIVE', 'on-track'],
    ['OVERDUE', 'overdue'],
    ['PAID', 'finished'],
    ['REJECTED', 'no-loan'],
    ['CANCELLED', 'no-loan'],
  ]

  it.each(table)('%s cae en la etapa %s', (status, expected) => {
    expect(loanStage(makeLoan(status), NOW)).toBe(expected)
  })

  it('acepta el estado suelto igual que loanUtils', () => {
    expect(loanStage('ACTIVE', NOW)).toBe('on-track')
  })

  it('sin prestamo es no-loan', () => {
    expect(loanStage(null, NOW)).toBe('no-loan')
    expect(loanStage(undefined, NOW)).toBe('no-loan')
  })

  it('un PAID de hace menos de 30 dias sigue siendo finished', () => {
    const loan = makeLoan('PAID', '2026-12-01T10:00:00Z')
    expect(loanStage(loan, NOW)).toBe('finished')
  })

  it('un PAID de hace mas de 30 dias vuelve a no-loan', () => {
    const loan = makeLoan('PAID', '2026-10-01T10:00:00Z')
    expect(loanStage(loan, NOW)).toBe('no-loan')
  })

  it('un estado desconocido cae en in-progress, no rompe la pantalla', () => {
    expect(loanStage('UNDER_REVIEW' as LoanStatus, NOW)).toBe('in-progress')
  })

  it('un PAID suelto, sin fecha, es finished', () => {
    // Sin updatedAt no se puede medir la ventana: se muestra la celebración.
    expect(loanStage('PAID', NOW)).toBe('finished')
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/entities/loan/loanStage.test.ts
```

Esperado: FAIL con `No "loanStage" export is defined`.

- [ ] **Paso 3: Escribir la implementación**

Crear `src/entities/loan/lib/loanStage.ts`:

```ts
import type { Loan, LoanStatus } from '../model/types'

export type LoanStage = 'no-loan' | 'in-progress' | 'on-track' | 'overdue' | 'finished'

/** Días que la pantalla celebra un préstamo pagado antes de volver a ofrecer uno nuevo. */
export const FINISHED_WINDOW_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

/** Traduce el momento del cliente a la etapa que manda en la pantalla principal. */
export function loanStage(
  loan: Loan | LoanStatus | null | undefined,
  now: Date = new Date(),
): LoanStage {
  if (!loan) return 'no-loan'
  const status = typeof loan === 'string' ? loan : loan.status
  const closedAt = typeof loan === 'string' ? undefined : loan.updatedAt

  switch (status) {
    case 'REJECTED':
    case 'CANCELLED':
      return 'no-loan'
    case 'ACTIVE':
      return 'on-track'
    case 'OVERDUE':
      return 'overdue'
    case 'PAID':
      return isRecent(closedAt, now) ? 'finished' : 'no-loan'
    default:
      // PENDING, EVALUATING, APPROVED, SIGNED, DISBURSED y cualquier estado
      // que el backend añada: la respuesta honesta es que sigue en curso.
      return 'in-progress'
  }
}

/** Sin fecha no se puede medir la ventana: se trata como reciente. */
function isRecent(isoDate: string | undefined, now: Date): boolean {
  if (!isoDate) return true
  const closed = new Date(isoDate).getTime()
  if (Number.isNaN(closed)) return true
  return now.getTime() - closed <= FINISHED_WINDOW_DAYS * DAY_MS
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/entities/loan/index.ts`, sustituir la línea de `loanUtils` por estas dos:

```ts
export { canPay, canSign, isActiveLoan } from './lib/loanUtils'
export { loanStage, FINISHED_WINDOW_DAYS, type LoanStage } from './lib/loanStage'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/entities/loan/loanStage.test.ts
```

Esperado: PASS, 16 tests (10 de la tabla + 6 sueltos).

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/entities/loan/lib/loanStage.ts src/entities/loan/index.ts src/__tests__/entities/loan/loanStage.test.ts
git commit -m "feat: loanStage, la funcion que resuelve la etapa del cliente

Diez estados entran, cinco etapas salen. El default manda cualquier
estado desconocido a 'en tramite', que es la respuesta honesta y evita
que un estado nuevo del backend rompa la pantalla."
```

---

### Tarea 4: Catálogo de textos del dashboard

**Por qué:** Patrón tomado de `core/texts/texts.ts` de la app de Costa Rica. Los textos en un sitio se revisan de una vez; repartidos por seis componentes, se contradicen entre sí.

**Archivos:**

- Crear: `src/widgets/dashboard/lib/texts.ts`
- Test: `src/__tests__/widgets/dashboard/texts.test.ts`

**Interfaces:**

- Consume: nada.
- Produce: `dashboardTexts`, objeto con las claves que usan las tareas 5-10. Funciones para el texto que depende de datos:

  ```ts
  dashboardTexts.onTrack.dueIn(days: number): string
  dashboardTexts.overdue.overdueSince(days: number): string
  dashboardTexts.inProgress.stepLabels: readonly string[]  // los 5 pasos
  ```

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/texts.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { dashboardTexts } from '@/widgets/dashboard'

describe('dashboardTexts', () => {
  it('tiene los cinco pasos del tramite en orden', () => {
    expect(dashboardTexts.inProgress.stepLabels).toHaveLength(5)
    expect(dashboardTexts.inProgress.stepLabels[0]).toBe('Enviaste tu solicitud')
    expect(dashboardTexts.inProgress.stepLabels[4]).toBe('Recibes tu dinero')
  })

  it('concuerda el singular y el plural de los dias que faltan', () => {
    expect(dashboardTexts.onTrack.dueIn(1)).toBe('Vence mañana')
    expect(dashboardTexts.onTrack.dueIn(15)).toBe('Faltan 15 días')
    expect(dashboardTexts.onTrack.dueIn(0)).toBe('Vence hoy')
  })

  it('concuerda el singular y el plural de los dias de mora', () => {
    expect(dashboardTexts.overdue.overdueSince(1)).toBe('Venció hace 1 día')
    expect(dashboardTexts.overdue.overdueSince(5)).toBe('Venció hace 5 días')
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/texts.test.ts
```

Esperado: FAIL, el módulo `@/widgets/dashboard` no existe.

- [ ] **Paso 3: Escribir el catálogo**

Crear `src/widgets/dashboard/lib/texts.ts`:

```ts
/** Textos de la pantalla principal del portal, en un solo sitio para poder
 *  revisarlos juntos y que no se contradigan entre etapas. */
export const dashboardTexts = {
  noLoan: {
    greeting: (name: string) => `Hola, ${name}`,
    subtitle: 'Puedes pedir tu préstamo ahora',
    availableLabel: 'Tienes disponible',
    explainer: 'Elige cuánto necesitas y en cuántas cuotas. Ves el costo total antes de aceptar.',
    cta: 'Pedir mi préstamo',
    pendingRequirements: 'Antes de pedir, completa esto',
    verifyEmail: 'Verifica tu correo',
    verifyIdentity: 'Verifica tu identidad',
    done: 'Listo',
  },
  inProgress: {
    title: '¿Cómo va tu solicitud?',
    stepLabels: [
      'Enviaste tu solicitud',
      'Estamos evaluándola',
      'Aceptas la propuesta',
      'Firmas el contrato',
      'Recibes tu dinero',
    ] as const,
    waitingTitle: 'No tienes que hacer nada ahora',
    waitingBody: 'Te avisamos por correo y aquí mismo en cuanto haya respuesta.',
    evaluatingHint: 'Suele tomar menos de 10 minutos',
    signCta: 'Revisar y firmar',
    signPrompt: 'Tu préstamo está aprobado. Falta tu firma para recibir el dinero.',
  },
  onTrack: {
    title: 'Tu préstamo',
    nextInstallmentLabel: 'Tu próxima cuota',
    payCta: 'Pagar ahora',
    paidLabel: 'Llevas pagado',
    scheduleCta: 'Ver cronograma completo',
    noEarlyFee: 'Adelantar cuotas no tiene cargo',
    dueIn: (days: number) => {
      if (days === 0) return 'Vence hoy'
      if (days === 1) return 'Vence mañana'
      return `Faltan ${days} días`
    },
  },
  overdue: {
    title: 'Tienes una cuota vencida',
    toCatchUpLabel: 'Para ponerte al día',
    payCta: 'Pagar y ponerme al día',
    helpTitle: '¿No puedes pagar todo hoy?',
    helpBody: 'Escríbenos y vemos tu caso. Es mejor avisar que dejarlo pasar.',
    helpCta: 'Hablar con soporte',
    installmentRow: 'Cuota',
    moraRow: 'Mora',
    collectionRow: 'Gastos de cobranza',
    overdueSince: (days: number) => `Venció hace ${days} ${days === 1 ? 'día' : 'días'}`,
  },
  finished: {
    title: 'Pagaste todo tu préstamo',
    totalPaidLabel: 'Pagaste en total',
    newAvailableLabel: 'Tu nuevo disponible',
    newAvailableBody: 'Puedes pedir de nuevo cuando quieras.',
    cta: 'Pedir otro préstamo',
    certificateCta: 'Descargar mi constancia',
  },
} as const
```

- [ ] **Paso 4: Crear el barrel de la feature**

Crear `src/widgets/dashboard/index.ts`:

```ts
export { dashboardTexts } from './lib/texts'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/widgets/dashboard/texts.test.ts
```

Esperado: PASS, 3 tests.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/lib/texts.ts src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/texts.test.ts
git commit -m "feat: catalogo de textos del dashboard

Patron de la app de Costa Rica (core/texts/texts.ts). Repartidos por
componente los textos acaban contradiciendose entre etapas."
```

---

### Tarea 5: `InstallmentAlert` — la pieza de la cuota, en dos intensidades

**Por qué:** Es la decisión de diseño que vino de `due-alert.tsx` de la app de CR. Un solo componente cubre «al día» y «en mora» cambiando de intensidad, para que el cliente reconozca la pieza de siempre, encendida, en vez de aterrizar en una pantalla desconocida en el peor momento.

**Archivos:**

- Crear: `src/widgets/dashboard/ui/InstallmentAlert.tsx`
- Modificar: `src/widgets/dashboard/index.ts`
- Test: `src/__tests__/widgets/dashboard/InstallmentAlert.test.tsx`

**Interfaces:**

- Consume: `dashboardTexts` (Tarea 4); `formatCurrency` y `formatDate` de `@/shared/lib/utils`; `Card` de `@/shared/ui/card`; `Button` de `@/shared/ui/button`.
- Produce:

  ```ts
  export interface InstallmentAlertProps {
    amount: number
    dueDate: string
    daysUntilDue: number // negativo = vencida
    onPay: () => void
  }
  export function InstallmentAlert(props: InstallmentAlertProps): JSX.Element
  ```

  La usan `StageOnTrack` (Tarea 8) y `StageOverdue` (Tarea 9).

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/InstallmentAlert.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InstallmentAlert } from '@/widgets/dashboard'

const base = {
  amount: 118.5,
  dueDate: '2027-01-05T00:00:00Z',
  daysUntilDue: 15,
  onPay: () => {},
}

describe('InstallmentAlert', () => {
  it('muestra el monto y los dias que faltan cuando esta al dia', () => {
    render(<InstallmentAlert {...base} />)
    expect(screen.getByText(/118/)).toBeInTheDocument()
    expect(screen.getByText(/Faltan 15 días/)).toBeInTheDocument()
  })

  it('se enciende cuando la cuota esta vencida', () => {
    const { container } = render(<InstallmentAlert {...base} daysUntilDue={-1} />)
    expect(container.querySelector('[data-overdue="true"]')).toBeInTheDocument()
  })

  it('no se enciende cuando falta un dia', () => {
    const { container } = render(<InstallmentAlert {...base} daysUntilDue={1} />)
    expect(container.querySelector('[data-overdue="true"]')).not.toBeInTheDocument()
  })

  it('avisa al pulsar pagar', async () => {
    const onPay = vi.fn()
    render(<InstallmentAlert {...base} onPay={onPay} />)
    await userEvent.click(screen.getByRole('button', { name: /pagar/i }))
    expect(onPay).toHaveBeenCalledOnce()
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/InstallmentAlert.test.tsx
```

Esperado: FAIL, `InstallmentAlert` no está exportado.

- [ ] **Paso 3: Escribir el componente**

Crear `src/widgets/dashboard/ui/InstallmentAlert.tsx`:

```tsx
'use client'
import { AlertTriangle, CalendarClock } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import { dashboardTexts } from '../lib/texts'

export interface InstallmentAlertProps {
  amount: number
  dueDate: string
  /** Negativo cuando la cuota ya venció. */
  daysUntilDue: number
  onPay: () => void
}

/** La cuota del cliente. La misma pieza al día y en mora: en mora se enciende
 *  (rojo, borde grueso, icono de aviso) en vez de ser otra pantalla. */
export function InstallmentAlert({ amount, dueDate, daysUntilDue, onPay }: InstallmentAlertProps) {
  const overdue = daysUntilDue < 0
  const Icon = overdue ? AlertTriangle : CalendarClock
  const texts = dashboardTexts

  return (
    <Card
      data-overdue={overdue || undefined}
      className={
        overdue
          ? 'border-2 border-destructive/40 bg-destructive/5 p-5'
          : 'border-brand-accent/40 bg-white dark:bg-brand-card p-5'
      }
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`h-5 w-5 shrink-0 ${overdue ? 'text-destructive' : 'text-brand-accent'}`}
          aria-hidden="true"
        />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
            {overdue ? texts.overdue.toCatchUpLabel : texts.onTrack.nextInstallmentLabel}
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
            {formatCurrency(amount)}
          </p>
          <p className="mt-1 text-sm text-brand-text-muted">
            {overdue
              ? texts.overdue.overdueSince(Math.abs(daysUntilDue))
              : `${formatDate(dueDate)} · ${texts.onTrack.dueIn(daysUntilDue)}`}
          </p>
        </div>
      </div>
      <Button onClick={onPay} className="mt-4 w-full">
        {overdue ? texts.overdue.payCta : texts.onTrack.payCta}
      </Button>
    </Card>
  )
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/widgets/dashboard/index.ts`, añadir:

```ts
export { InstallmentAlert, type InstallmentAlertProps } from './ui/InstallmentAlert'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/widgets/dashboard/InstallmentAlert.test.tsx
```

Esperado: PASS, 4 tests.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/ui/InstallmentAlert.tsx src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/InstallmentAlert.test.tsx
git commit -m "feat: InstallmentAlert, la cuota en dos intensidades

Un solo componente para al dia y en mora, como due-alert.tsx de la app
de CR: en mora se enciende en vez de ser otra pantalla, para que el
cliente reconozca la pieza de siempre en el peor momento."
```

---

### Tarea 6: `StageNoLoan` — sin préstamo

**Archivos:**

- Crear: `src/widgets/dashboard/ui/StageNoLoan.tsx`
- Modificar: `src/widgets/dashboard/index.ts`
- Test: `src/__tests__/widgets/dashboard/StageNoLoan.test.tsx`

**Interfaces:**

- Consume: `dashboardTexts` (Tarea 4); `Card`, `Button`; `formatCurrency`.
- Produce:

  ```ts
  export interface StageNoLoanProps {
    firstName: string
    availableAmount: number | null // null mientras /my-limits no responde
    emailVerified: boolean
    kycVerified: boolean
    onRequest: () => void
    onVerifyEmail: () => void
    onVerifyIdentity: () => void
  }
  export function StageNoLoan(props: StageNoLoanProps): JSX.Element
  ```

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/StageNoLoan.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StageNoLoan } from '@/widgets/dashboard'

const base = {
  firstName: 'Eros',
  availableAmount: 500,
  emailVerified: true,
  kycVerified: true,
  onRequest: () => {},
  onVerifyEmail: () => {},
  onVerifyIdentity: () => {},
}

describe('StageNoLoan', () => {
  it('saluda y ofrece pedir cuando todo esta verificado', () => {
    render(<StageNoLoan {...base} />)
    expect(screen.getByText('Hola, Eros')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir mi préstamo' })).toBeInTheDocument()
  })

  it('la accion primaria pasa a verificar cuando falta el KYC', () => {
    render(<StageNoLoan {...base} kycVerified={false} />)
    expect(screen.getByRole('button', { name: 'Verifica tu identidad' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pedir mi préstamo' })).not.toBeInTheDocument()
  })

  it('no escribe un monto mientras el limite no ha llegado', () => {
    render(<StageNoLoan {...base} availableAmount={null} />)
    expect(screen.queryByText(/S\/|500/)).not.toBeInTheDocument()
  })

  it('avisa al pedir el prestamo', async () => {
    const onRequest = vi.fn()
    render(<StageNoLoan {...base} onRequest={onRequest} />)
    await userEvent.click(screen.getByRole('button', { name: 'Pedir mi préstamo' }))
    expect(onRequest).toHaveBeenCalledOnce()
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/StageNoLoan.test.tsx
```

Esperado: FAIL, `StageNoLoan` no está exportado.

- [ ] **Paso 3: Escribir el componente**

Crear `src/widgets/dashboard/ui/StageNoLoan.tsx`:

```tsx
'use client'
import { Check, IdCard, Mail } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { formatCurrency } from '@/shared/lib/utils'
import { dashboardTexts } from '../lib/texts'

export interface StageNoLoanProps {
  firstName: string
  /** null mientras /my-limits no ha respondido: no se inventa un monto. */
  availableAmount: number | null
  emailVerified: boolean
  kycVerified: boolean
  onRequest: () => void
  onVerifyEmail: () => void
  onVerifyIdentity: () => void
}

/** Sin préstamo en curso. Si falta un requisito, él se lleva la acción en
 *  dorado: ofrecer "pedir" a quien no puede todavía es mandarlo a un error. */
export function StageNoLoan({
  firstName,
  availableAmount,
  emailVerified,
  kycVerified,
  onRequest,
  onVerifyEmail,
  onVerifyIdentity,
}: StageNoLoanProps) {
  const t = dashboardTexts.noLoan
  const blocked = !emailVerified || !kycVerified

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t.greeting(firstName)}</h1>
        <p className="mt-1 text-sm text-brand-text-muted">
          {blocked ? t.pendingRequirements : t.subtitle}
        </p>
      </div>

      <Card className="border-brand-accent/40 bg-white dark:bg-brand-card p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
          {t.availableLabel}
        </p>
        {availableAmount === null ? (
          <Skeleton className="mt-2 h-9 w-32" />
        ) : (
          <p className="mt-1 text-4xl font-bold tracking-tight text-foreground">
            {formatCurrency(availableAmount)}
          </p>
        )}
        <p className="mt-2 text-sm text-brand-text-muted">{t.explainer}</p>

        {!emailVerified ? (
          <Button onClick={onVerifyEmail} className="mt-4 w-full">
            {t.verifyEmail}
          </Button>
        ) : !kycVerified ? (
          <Button onClick={onVerifyIdentity} className="mt-4 w-full">
            {t.verifyIdentity}
          </Button>
        ) : (
          <Button onClick={onRequest} className="mt-4 w-full">
            {t.cta}
          </Button>
        )}
      </Card>

      <Card className="bg-white dark:bg-brand-card p-4">
        <Requirement icon={Mail} label={t.verifyEmail} done={emailVerified} />
        <Requirement icon={IdCard} label={t.verifyIdentity} done={kycVerified} />
      </Card>
    </div>
  )
}

function Requirement({
  icon: Icon,
  label,
  done,
}: {
  icon: typeof Mail
  label: string
  done: boolean
}) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="flex items-center gap-2 text-foreground">
        <Icon className="h-4 w-4 text-brand-text-muted" aria-hidden="true" />
        {label}
      </span>
      {done ? (
        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {dashboardTexts.noLoan.done}
        </span>
      ) : null}
    </div>
  )
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/widgets/dashboard/index.ts`, añadir:

```ts
export { StageNoLoan, type StageNoLoanProps } from './ui/StageNoLoan'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/widgets/dashboard/StageNoLoan.test.tsx
```

Esperado: PASS, 4 tests.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/ui/StageNoLoan.tsx src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/StageNoLoan.test.tsx
git commit -m "feat: etapa sin prestamo del dashboard

Si falta verificar correo o identidad, ese paso se lleva la accion en
dorado: ofrecer 'pedir' a quien todavia no puede es mandarlo a un error."
```

---

### Tarea 7: `StageInProgress` — en trámite

**Archivos:**

- Crear: `src/widgets/dashboard/ui/StageInProgress.tsx`
- Modificar: `src/widgets/dashboard/index.ts`
- Test: `src/__tests__/widgets/dashboard/StageInProgress.test.tsx`

**Interfaces:**

- Consume: `dashboardTexts.inProgress` con `stepLabels` de 5 entradas (Tarea 4); `LoanStatus` con `EVALUATING` (Tarea 2).
- Produce:

  ```ts
  export interface StageInProgressProps {
    status: LoanStatus
    amount: number
    requestedAt: string
    onSign: () => void
  }
  export function StageInProgress(props: StageInProgressProps): JSX.Element
  ```

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/StageInProgress.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StageInProgress } from '@/widgets/dashboard'

const base = {
  status: 'PENDING' as const,
  amount: 300,
  requestedAt: '2026-12-21T10:42:00Z',
  onSign: () => {},
}

describe('StageInProgress', () => {
  it('pinta los cinco pasos del tramite', () => {
    render(<StageInProgress {...base} />)
    expect(screen.getByText('Enviaste tu solicitud')).toBeInTheDocument()
    expect(screen.getByText('Recibes tu dinero')).toBeInTheDocument()
  })

  it('NO ofrece boton mientras solo hay que esperar', () => {
    render(<StageInProgress {...base} status="EVALUATING" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('No tienes que hacer nada ahora')).toBeInTheDocument()
  })

  it('ofrece firmar cuando el prestamo esta aprobado', () => {
    render(<StageInProgress {...base} status="APPROVED" />)
    expect(screen.getByRole('button', { name: 'Revisar y firmar' })).toBeInTheDocument()
  })

  it('un estado desconocido no rompe: muestra el tramite sin boton', () => {
    render(<StageInProgress {...base} status={'UNDER_REVIEW' as never} />)
    expect(screen.getByText('¿Cómo va tu solicitud?')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/StageInProgress.test.tsx
```

Esperado: FAIL, `StageInProgress` no está exportado.

- [ ] **Paso 3: Escribir el componente**

Crear `src/widgets/dashboard/ui/StageInProgress.tsx`:

```tsx
'use client'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import type { LoanStatus } from '@/entities/loan'
import { dashboardTexts } from '../lib/texts'

export interface StageInProgressProps {
  status: LoanStatus
  amount: number
  requestedAt: string
  onSign: () => void
}

/** Paso del recorrido (1-5) en el que está cada estado del préstamo. */
const STEP_BY_STATUS: Partial<Record<LoanStatus, number>> = {
  PENDING: 1,
  EVALUATING: 2,
  APPROVED: 3,
  SIGNED: 4,
  DISBURSED: 5,
}

export function StageInProgress({ status, amount, requestedAt, onSign }: StageInProgressProps) {
  const t = dashboardTexts.inProgress
  // Un estado que no conocemos se queda en el paso 1: nunca adelanta el recorrido.
  const currentStep = STEP_BY_STATUS[status] ?? 1
  // Solo hay algo que pulsar cuando el préstamo espera la firma del cliente.
  const actionable = status === 'APPROVED'

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
        <p className="mt-1 text-sm text-brand-text-muted">
          {formatCurrency(amount)} · {formatDate(requestedAt)}
        </p>
      </div>

      <Card className="bg-white dark:bg-brand-card p-5">
        <ol className="space-y-1">
          {t.stepLabels.map((label, index) => {
            const step = index + 1
            const done = step < currentStep
            const current = step === currentStep
            return (
              <li
                key={label}
                aria-current={current ? 'step' : undefined}
                className="flex items-start gap-3 py-1.5"
              >
                <span
                  className={`mt-1 h-3 w-3 shrink-0 rounded-full border-2 ${
                    done
                      ? 'border-brand-accent bg-brand-accent'
                      : current
                        ? 'border-brand-primary bg-white dark:bg-brand-card'
                        : 'border-brand-border bg-transparent'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`text-sm ${
                    current
                      ? 'font-semibold text-foreground'
                      : done
                        ? 'text-foreground'
                        : 'text-brand-text-muted'
                  }`}
                >
                  {label}
                  {current && status === 'EVALUATING' ? (
                    <span className="block text-xs font-normal text-brand-text-muted">
                      {t.evaluatingHint}
                    </span>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ol>
      </Card>

      {actionable ? (
        <Card className="border-brand-accent/40 bg-white dark:bg-brand-card p-5">
          <p className="text-sm text-foreground">{t.signPrompt}</p>
          <Button onClick={onSign} className="mt-4 w-full">
            {t.signCta}
          </Button>
        </Card>
      ) : (
        <Card className="border-brand-primary/30 bg-brand-primary/5 p-5">
          <p className="text-sm font-semibold text-foreground">{t.waitingTitle}</p>
          <p className="mt-1 text-sm text-brand-text-muted">{t.waitingBody}</p>
        </Card>
      )}
    </div>
  )
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/widgets/dashboard/index.ts`, añadir:

```ts
export { StageInProgress, type StageInProgressProps } from './ui/StageInProgress'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/widgets/dashboard/StageInProgress.test.tsx
```

Esperado: PASS, 4 tests.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/ui/StageInProgress.tsx src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/StageInProgress.test.tsx
git commit -m "feat: etapa en tramite del dashboard

Recorrido de cinco pasos, con boton SOLO cuando el prestamo espera la
firma. Esperando evaluacion la pantalla dice que no hay nada que hacer
en vez de ofrecer un boton inutil."
```

---

### Tarea 8: `StageOnTrack` — al día

**Archivos:**

- Crear: `src/widgets/dashboard/ui/StageOnTrack.tsx`
- Modificar: `src/widgets/dashboard/index.ts`
- Test: `src/__tests__/widgets/dashboard/StageOnTrack.test.tsx`

**Interfaces:**

- Consume: `InstallmentAlert` con props `{ amount, dueDate, daysUntilDue, onPay }` (Tarea 5); `dashboardTexts.onTrack` (Tarea 4); `Installment` y `LoanBalance` de `@/entities/loan`.
- Produce:

  ```ts
  export interface StageOnTrackProps {
    loanAmount: number
    numInstallments: number
    balance: LoanBalance
    nextInstallment: Installment
    onPay: () => void
    onSeeSchedule: () => void
  }
  export function StageOnTrack(props: StageOnTrackProps): JSX.Element
  ```

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/StageOnTrack.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StageOnTrack } from '@/widgets/dashboard'
import type { Installment, LoanBalance } from '@/entities/loan'

const balance = {
  loanId: 'l1',
  totalAmount: 355.5,
  totalPaid: 118.5,
  remaining: 237,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: false,
  moraLevel: 0,
  moraAccrued: 0,
  collectionFeesAccrued: 0,
  daysOverdue: 0,
} as LoanBalance

const nextInstallment = {
  id: 'i2',
  loanId: 'l1',
  installmentNumber: 2,
  dueDate: '2027-01-05T00:00:00Z',
  principal: 100,
  interest: 18.5,
  amount: 118.5,
  paidAmount: 0,
  status: 'PENDING',
} as Installment

const base = {
  loanAmount: 300,
  numInstallments: 3,
  balance,
  nextInstallment,
  onPay: () => {},
  onSeeSchedule: () => {},
}

describe('StageOnTrack', () => {
  it('muestra la cuota proxima con su monto', () => {
    render(<StageOnTrack {...base} />)
    expect(screen.getByText('Tu próxima cuota')).toBeInTheDocument()
  })

  it('muestra cuanto lleva pagado del total', () => {
    render(<StageOnTrack {...base} />)
    expect(screen.getByText('Llevas pagado')).toBeInTheDocument()
  })

  it('la barra de avance refleja la proporcion pagada', () => {
    const { container } = render(<StageOnTrack {...base} />)
    const bar = container.querySelector('[role="progressbar"]')
    expect(bar).toHaveAttribute('aria-valuenow', '33')
  })

  it('la cuota NO aparece encendida cuando esta al dia', () => {
    const { container } = render(<StageOnTrack {...base} />)
    expect(container.querySelector('[data-overdue="true"]')).not.toBeInTheDocument()
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/StageOnTrack.test.tsx
```

Esperado: FAIL, `StageOnTrack` no está exportado.

- [ ] **Paso 3: Escribir el componente**

Crear `src/widgets/dashboard/ui/StageOnTrack.tsx`:

```tsx
'use client'
import { useState } from 'react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency } from '@/shared/lib/utils'
import type { Installment, LoanBalance } from '@/entities/loan'
import { dashboardTexts } from '../lib/texts'
import { InstallmentAlert } from './InstallmentAlert'

export interface StageOnTrackProps {
  loanAmount: number
  numInstallments: number
  balance: LoanBalance
  nextInstallment: Installment
  onPay: () => void
  onSeeSchedule: () => void
}

const DAY_MS = 24 * 60 * 60 * 1000

export function StageOnTrack({
  loanAmount,
  numInstallments,
  balance,
  nextInstallment,
  onPay,
  onSeeSchedule,
}: StageOnTrackProps) {
  const t = dashboardTexts.onTrack
  // Se fija al montar: Date.now() en el render es impuro (react-hooks/purity) y
  // ademas haria que los dias cambiaran en cada repintado.
  const [now] = useState(() => Date.now())
  const daysUntilDue = Math.ceil((new Date(nextInstallment.dueDate).getTime() - now) / DAY_MS)
  const progress =
    balance.totalAmount > 0 ? Math.round((balance.totalPaid / balance.totalAmount) * 100) : 0
  const paidCount = nextInstallment.installmentNumber - 1

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
        <p className="mt-1 text-sm text-brand-text-muted">
          {formatCurrency(loanAmount)} · {numInstallments} cuotas
        </p>
      </div>

      <InstallmentAlert
        amount={nextInstallment.amount}
        dueDate={nextInstallment.dueDate}
        daysUntilDue={daysUntilDue}
        onPay={onPay}
      />

      <Card className="bg-white dark:bg-brand-card p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
          {t.paidLabel}
        </p>
        <p className="mt-1 text-xl font-bold text-foreground">
          {formatCurrency(balance.totalPaid)}
          <span className="ml-1.5 text-sm font-normal text-brand-text-muted">
            de {formatCurrency(balance.totalAmount)}
          </span>
        </p>

        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.paidLabel}
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-brand-border"
        >
          <div className="h-full rounded-full bg-brand-primary" style={{ width: `${progress}%` }} />
        </div>

        <p className="mt-2 text-sm text-brand-text-muted">
          {paidCount} de {numInstallments} cuotas
        </p>

        <Button variant="outline" onClick={onSeeSchedule} className="mt-4 w-full">
          {t.scheduleCta}
        </Button>
      </Card>

      <p className="text-center text-xs text-brand-text-muted">{t.noEarlyFee}</p>
    </div>
  )
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/widgets/dashboard/index.ts`, añadir:

```ts
export { StageOnTrack, type StageOnTrackProps } from './ui/StageOnTrack'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/widgets/dashboard/StageOnTrack.test.tsx
```

Esperado: PASS, 4 tests.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/ui/StageOnTrack.tsx src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/StageOnTrack.test.tsx
git commit -m "feat: etapa al dia del dashboard

La cuota proxima arriba y el avance debajo. La pieza de la cuota es
InstallmentAlert, la misma que usa la etapa en mora."
```

---

### Tarea 9: `StageOverdue` — en mora

**Por qué el desglose sale del backend:** `LoanBalance` ya trae `moraAccrued`, `collectionFeesAccrued`, `moraLevel` y `daysOverdue`. La incógnita que el spec declaraba sobre la fórmula de mora no afecta a esta pantalla: se muestra lo que el backend calcula, sin recalcular nada.

**Archivos:**

- Crear: `src/widgets/dashboard/ui/StageOverdue.tsx`
- Modificar: `src/widgets/dashboard/index.ts`
- Test: `src/__tests__/widgets/dashboard/StageOverdue.test.tsx`

**Interfaces:**

- Consume: `InstallmentAlert` con props `{ amount, dueDate, daysUntilDue, onPay }` (Tarea 5); `dashboardTexts.overdue` (Tarea 4).
- Produce:

  ```ts
  export interface StageOverdueProps {
    balance: LoanBalance
    overdueInstallment: Installment
    onPay: () => void
    onContactSupport: () => void
  }
  export function StageOverdue(props: StageOverdueProps): JSX.Element
  ```

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/StageOverdue.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StageOverdue } from '@/widgets/dashboard'
import type { Installment, LoanBalance } from '@/entities/loan'

const balance = {
  loanId: 'l1',
  totalAmount: 355.5,
  totalPaid: 118.5,
  remaining: 237,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: true,
  moraLevel: 1,
  moraAccrued: 4.7,
  collectionFeesAccrued: 0,
  daysOverdue: 1,
} as LoanBalance

const overdueInstallment = {
  id: 'i2',
  loanId: 'l1',
  installmentNumber: 2,
  dueDate: '2026-12-20T00:00:00Z',
  principal: 100,
  interest: 18.5,
  amount: 118.5,
  paidAmount: 0,
  status: 'OVERDUE',
} as Installment

const base = {
  balance,
  overdueInstallment,
  onPay: () => {},
  onContactSupport: () => {},
}

describe('StageOverdue', () => {
  it('enciende la pieza de la cuota', () => {
    const { container } = render(<StageOverdue {...base} />)
    expect(container.querySelector('[data-overdue="true"]')).toBeInTheDocument()
  })

  it('desglosa cuota y mora con los valores del backend', () => {
    render(<StageOverdue {...base} />)
    expect(screen.getByText('Mora')).toBeInTheDocument()
    expect(screen.getByText(/4[.,]70/)).toBeInTheDocument()
  })

  it('no muestra la fila de cobranza cuando el backend manda cero', () => {
    render(<StageOverdue {...base} />)
    expect(screen.queryByText('Gastos de cobranza')).not.toBeInTheDocument()
  })

  it('muestra la fila de cobranza cuando el backend la manda', () => {
    const withFees = { ...balance, collectionFeesAccrued: 10 } as LoanBalance
    render(<StageOverdue {...base} balance={withFees} />)
    expect(screen.getByText('Gastos de cobranza')).toBeInTheDocument()
  })

  it('ofrece una salida a soporte', async () => {
    const onContactSupport = vi.fn()
    render(<StageOverdue {...base} onContactSupport={onContactSupport} />)
    await userEvent.click(screen.getByRole('button', { name: 'Hablar con soporte' }))
    expect(onContactSupport).toHaveBeenCalledOnce()
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/StageOverdue.test.tsx
```

Esperado: FAIL, `StageOverdue` no está exportado.

- [ ] **Paso 3: Escribir el componente**

Crear `src/widgets/dashboard/ui/StageOverdue.tsx`:

```tsx
'use client'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency } from '@/shared/lib/utils'
import type { Installment, LoanBalance } from '@/entities/loan'
import { dashboardTexts } from '../lib/texts'
import { InstallmentAlert } from './InstallmentAlert'

export interface StageOverdueProps {
  balance: LoanBalance
  overdueInstallment: Installment
  onPay: () => void
  onContactSupport: () => void
}

/** Cuota vencida. Muestra el número exacto y una salida; sin tono de cobranza:
 *  la fórmula de la mora la calcula el backend, aquí solo se desglosa. */
export function StageOverdue({
  balance,
  overdueInstallment,
  onPay,
  onContactSupport,
}: StageOverdueProps) {
  const t = dashboardTexts.overdue
  const toCatchUp =
    overdueInstallment.amount -
    overdueInstallment.paidAmount +
    balance.moraAccrued +
    balance.collectionFeesAccrued

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>
        <p className="mt-1 text-sm text-brand-text-muted">{t.overdueSince(balance.daysOverdue)}</p>
      </div>

      <InstallmentAlert
        amount={toCatchUp}
        dueDate={overdueInstallment.dueDate}
        daysUntilDue={-balance.daysOverdue}
        onPay={onPay}
      />

      <Card className="bg-white dark:bg-brand-card p-5">
        <Row
          label={`${t.installmentRow} ${overdueInstallment.installmentNumber}`}
          value={overdueInstallment.amount - overdueInstallment.paidAmount}
        />
        <Row label={t.moraRow} value={balance.moraAccrued} />
        {balance.collectionFeesAccrued > 0 ? (
          <Row label={t.collectionRow} value={balance.collectionFeesAccrued} />
        ) : null}
      </Card>

      <Card className="bg-white dark:bg-brand-card p-5">
        <p className="text-sm font-semibold text-foreground">{t.helpTitle}</p>
        <p className="mt-1 text-sm text-brand-text-muted">{t.helpBody}</p>
        <Button variant="outline" onClick={onContactSupport} className="mt-4 w-full">
          {t.helpCta}
        </Button>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-brand-border py-2 text-sm last:border-b-0">
      <span className="text-brand-text-muted">{label}</span>
      <span className="font-semibold text-foreground">{formatCurrency(value)}</span>
    </div>
  )
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/widgets/dashboard/index.ts`, añadir:

```ts
export { StageOverdue, type StageOverdueProps } from './ui/StageOverdue'
```

- [ ] **Paso 5: Ejecutar los tests y verificar que pasan**

```bash
yarn test src/__tests__/widgets/dashboard/StageOverdue.test.tsx
```

Esperado: PASS, 5 tests.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/ui/StageOverdue.tsx src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/StageOverdue.test.tsx
git commit -m "feat: etapa en mora del dashboard

Reutiliza InstallmentAlert encendida y anade el desglose. Los importes
de mora y cobranza salen de LoanBalance: el front no recalcula nada.
Sin tono de cobranza, con salida visible a soporte."
```

---

### Tarea 10: `StageFinished` — recién pagado

**Archivos:**

- Crear: `src/widgets/dashboard/ui/StageFinished.tsx`
- Modificar: `src/widgets/dashboard/index.ts`
- Test: `src/__tests__/widgets/dashboard/StageFinished.test.tsx`

**Interfaces:**

- Consume: `dashboardTexts.finished` (Tarea 4).
- Produce:

  ```ts
  export interface StageFinishedProps {
    totalPaid: number
    numInstallments: number
    paidOnTime: boolean
    availableAmount: number | null
    certificateUrl?: string
    onRequest: () => void
  }
  export function StageFinished(props: StageFinishedProps): JSX.Element
  ```

- [ ] **Paso 1: Escribir el test que falla**

Crear `src/__tests__/widgets/dashboard/StageFinished.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StageFinished } from '@/widgets/dashboard'

const base = {
  totalPaid: 355.5,
  numInstallments: 3,
  paidOnTime: true,
  availableAmount: 500,
  certificateUrl: 'https://example.test/constancia.pdf',
  onRequest: () => {},
}

describe('StageFinished', () => {
  it('celebra el prestamo pagado y ofrece pedir otro', () => {
    render(<StageFinished {...base} />)
    expect(screen.getByText('Pagaste todo tu préstamo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pedir otro préstamo' })).toBeInTheDocument()
  })

  it('no ofrece constancia cuando el backend no manda la URL', () => {
    render(<StageFinished {...base} certificateUrl={undefined} />)
    expect(screen.queryByText('Descargar mi constancia')).not.toBeInTheDocument()
  })

  it('no escribe un monto mientras el limite no ha llegado', () => {
    render(<StageFinished {...base} availableAmount={null} />)
    expect(screen.queryByText('Tu nuevo disponible')).not.toBeInTheDocument()
  })

  it('no afirma que pago a tiempo si hubo retrasos', () => {
    render(<StageFinished {...base} paidOnTime={false} />)
    expect(screen.queryByText(/ninguna con retraso/)).not.toBeInTheDocument()
  })
})
```

- [ ] **Paso 2: Ejecutar y verificar que falla**

```bash
yarn test src/__tests__/widgets/dashboard/StageFinished.test.tsx
```

Esperado: FAIL, `StageFinished` no está exportado.

- [ ] **Paso 3: Escribir el componente**

Crear `src/widgets/dashboard/ui/StageFinished.tsx`:

```tsx
'use client'
import { CircleCheck, Download } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'
import { formatCurrency } from '@/shared/lib/utils'
import { dashboardTexts } from '../lib/texts'

export interface StageFinishedProps {
  totalPaid: number
  numInstallments: number
  paidOnTime: boolean
  /** null mientras /my-limits no ha respondido: no se inventa un monto. */
  availableAmount: number | null
  certificateUrl?: string
  onRequest: () => void
}

/** Préstamo recién terminado. Dura 30 días (FINISHED_WINDOW_DAYS); después el
 *  cliente ve StageNoLoan, porque celebrar algo de hace medio año es ruido. */
export function StageFinished({
  totalPaid,
  numInstallments,
  paidOnTime,
  availableAmount,
  certificateUrl,
  onRequest,
}: StageFinishedProps) {
  const t = dashboardTexts.finished

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-foreground">{t.title}</h1>

      <Card className="border-emerald-500/30 bg-emerald-500/5 p-5">
        <div className="flex items-start gap-3">
          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
              {t.totalPaidLabel}
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
              {formatCurrency(totalPaid)}
            </p>
            <p className="mt-1 text-sm text-brand-text-muted">
              {numInstallments} de {numInstallments} cuotas
              {paidOnTime ? ' · ninguna con retraso' : null}
            </p>
          </div>
        </div>
      </Card>

      {availableAmount !== null ? (
        <Card className="border-brand-accent/40 bg-white dark:bg-brand-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text-muted">
            {t.newAvailableLabel}
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {formatCurrency(availableAmount)}
          </p>
          <p className="mt-2 text-sm text-brand-text-muted">{t.newAvailableBody}</p>
          <Button onClick={onRequest} className="mt-4 w-full">
            {t.cta}
          </Button>
        </Card>
      ) : (
        <Button onClick={onRequest} className="w-full">
          {t.cta}
        </Button>
      )}

      {certificateUrl ? (
        <a
          href={certificateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg border border-brand-border py-2.5 text-sm font-medium text-foreground hover:bg-brand-surface"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {t.certificateCta}
        </a>
      ) : null}
    </div>
  )
}
```

- [ ] **Paso 4: Exportar desde el barrel**

En `src/widgets/dashboard/index.ts`, añadir:

```ts
export { StageFinished, type StageFinishedProps } from './ui/StageFinished'
```

- [ ] **Paso 5: Ejecutar toda la suite**

```bash
yarn test
```

Esperado: PASS en todos los archivos.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add src/widgets/dashboard/ui/StageFinished.tsx src/widgets/dashboard/index.ts src/__tests__/widgets/dashboard/StageFinished.test.tsx
git commit -m "feat: etapa recien pagado del dashboard

Hoy quien termina de pagar cae en un dashboard vacio, justo cuando su
monto disponible subio. La constancia solo aparece si el backend manda
la URL."
```

---

### Tarea 11: Adelgazar `page.tsx`

**Archivos:**

- Modificar: `src/app/(private)/dashboard/page.tsx` (835 → ≤100 líneas)

**Interfaces:**

- Consume: `loanStage` (Tarea 3) y los cinco `Stage*` con las props exactas de las tareas 6-10.
- Produce: la ruta `/dashboard` funcionando.

- [ ] **Paso 1: Anotar lo que hay que conservar**

Antes de tocar nada, listar del archivo actual los efectos que no son de presentación (cargas iniciales de los stores, redirecciones, `toast`) para no perderlos:

```bash
grep -nE "useEffect|router\.(push|replace)|toast\.|fetch|\.load|\.fetch" "src/app/(private)/dashboard/page.tsx"
```

Guardar la salida: cada línea debe seguir existiendo al terminar, en el `page.tsx` nuevo o en el store que corresponda.

- [ ] **Paso 2: Reescribir el archivo**

Sustituir el contenido completo de `src/app/(private)/dashboard/page.tsx` por:

```tsx
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/features/auth'
import { useLoanStore } from '@/features/request-loan'
import { loanStage } from '@/entities/loan'
import { Skeleton } from '@/shared/ui/skeleton'
import {
  StageNoLoan,
  StageInProgress,
  StageOnTrack,
  StageOverdue,
  StageFinished,
} from '@/widgets/dashboard'

/** Resuelve la etapa del cliente y monta su vista. Toda la presentación vive
 *  en widgets/dashboard; aquí no se decide nada más. */
export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { activeLoan, balance, installments, limits, isLoading, loadDashboard } = useLoanStore()

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  if (isLoading || !user) {
    return <Skeleton className="h-96 w-full" />
  }

  const stage = loanStage(activeLoan)
  const availableAmount = limits?.limits.EXPRESS.maxAmount ?? null
  const firstName = user.firstName ?? ''

  switch (stage) {
    case 'in-progress':
      return (
        <StageInProgress
          status={activeLoan!.status}
          amount={activeLoan!.amount}
          requestedAt={activeLoan!.createdAt}
          onSign={() => router.push(`/loans/${activeLoan!.id}`)}
        />
      )

    case 'on-track':
      return (
        <StageOnTrack
          loanAmount={activeLoan!.amount}
          numInstallments={activeLoan!.numInstallments}
          balance={balance!}
          nextInstallment={installments.find((i) => i.status === 'PENDING')!}
          onPay={() => router.push(`/loans/${activeLoan!.id}/pay`)}
          onSeeSchedule={() => router.push(`/loans/${activeLoan!.id}`)}
        />
      )

    case 'overdue':
      return (
        <StageOverdue
          balance={balance!}
          overdueInstallment={installments.find((i) => i.status === 'OVERDUE')!}
          onPay={() => router.push(`/loans/${activeLoan!.id}/pay`)}
          onContactSupport={() => router.push('/support')}
        />
      )

    case 'finished':
      return (
        <StageFinished
          totalPaid={balance?.totalPaid ?? activeLoan!.totalAmount}
          numInstallments={activeLoan!.numInstallments}
          paidOnTime={installments.every((i) => i.status === 'PAID')}
          availableAmount={availableAmount}
          certificateUrl={activeLoan!.summaryUrl}
          onRequest={() => router.push('/request-loan')}
        />
      )

    default:
      return (
        <StageNoLoan
          firstName={firstName}
          availableAmount={availableAmount}
          emailVerified={Boolean(user.emailVerified)}
          kycVerified={Boolean(user.kycVerified)}
          onRequest={() => router.push('/request-loan')}
          onVerifyEmail={() => router.push('/profile')}
          onVerifyIdentity={() => router.push('/kyc')}
        />
      )
  }
}
```

- [ ] **Paso 3: Ajustar al store real**

El bloque de arriba asume `useLoanStore` con `{ activeLoan, balance, installments, limits, isLoading, loadDashboard }`. Comprobar los nombres reales:

```bash
grep -nE "^\s+(activeLoan|balance|installments|limits|isLoading|load|fetch)" src/features/request-loan/model/*.ts
```

Si algún nombre difiere, usar el real en `page.tsx`. Si el store **no** expone `limits`, dejar `availableAmount={null}` y anotarlo para la Tarea 12 (las etapas ya lo soportan: no pintan monto).

Si algún campo del Paso 1 se perdió (una redirección, un `toast`), devolverlo ahora.

- [ ] **Paso 4: Verificar que ya no queda `cardCls` ni hexadecimales**

```bash
grep -rn "cardCls" "src/app/(private)/dashboard/" src/widgets/dashboard/ || echo "OK: sin cardCls"
grep -rnE "#[0-9a-fA-F]{6}" "src/app/(private)/dashboard/" src/widgets/dashboard/ || echo "OK: sin hexadecimales"
wc -l "src/app/(private)/dashboard/page.tsx"
```

Esperado: ambos "OK", y el recuento **≤100 líneas**.

- [ ] **Paso 5: Compilar y pasar la suite**

```bash
npx tsc --noEmit && yarn test && yarn lint
```

Esperado: 0 errores de tipos, todos los tests PASS, lint 0 errores.

- [ ] **Paso 6: Commit**

```bash
git checkout -- next-env.d.ts
git add "src/app/(private)/dashboard/page.tsx"
git commit -m "refactor: dashboard fino, de 835 lineas a la resolucion de etapa

El archivo atendia a cinco situaciones a la vez con condicionales
entremezcladas y 23 iconos importados. Ahora resuelve la etapa y monta
la vista; la presentacion vive en widgets/dashboard. Adios a cardCls."
```

---

### Tarea 12: Verificación en el navegador y cierre

**Archivos:**

- Modificar: `package.json` (bump de versión)
- Modificar: `ARCHITECTURE.md`

- [ ] **Paso 1: Levantar el servidor de desarrollo**

```bash
ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn dev
```

Dar al usuario la URL **http://localhost:3001/dashboard** y dejarlo corriendo en segundo plano.

- [ ] **Paso 2: Ver las cinco etapas en el navegador**

Como en producción solo hay un préstamo en `PENDING`, las otras cuatro no se pueden ver con datos reales. Forzar cada una temporalmente en `page.tsx`, sustituyendo la línea de `const stage` por el valor a revisar:

```tsx
const stage = 'overdue' as const // TEMPORAL: solo para la revisión visual
```

Para cada una de las cinco: capturar a 390px y a 1440px, en tema claro y oscuro. **Revertir la línea** al terminar:

```bash
git checkout -- "src/app/(private)/dashboard/page.tsx"
```

- [ ] **Paso 3: Medir el contraste**

En el navegador, sobre cada etapa, con el método de la v1.2.22: medir el fondo efectivo real, excluir lo que tenga `aria-hidden`, umbral 4,5:1 para texto normal y 3:1 para texto grande (≥24px, o ≥18,66px en negrita).

Esperado: **0 fallos** en las cinco etapas, en los dos temas. Si aparece alguno, corregirlo con tokens y volver a medir.

- [ ] **Paso 4: Suite completa**

```bash
yarn lint && yarn format:check && npx tsc --noEmit && yarn test && ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn build && yarn test:e2e
```

Esperado: lint 0 errores · prettier limpio · tsc 0 errores · tests PASS · build con las 57 rutas · **11/11 e2e**.

- [ ] **Paso 5: Actualizar ARCHITECTURE.md**

Añadir una sección que documente el portal privado, que hoy el documento no menciona:

```markdown
### Portal privado — pantalla principal

`/dashboard` cambia entera según el momento del cliente. `entities/loan/lib/loanStage.ts`
es una función pura que traduce el estado del préstamo a una de cinco etapas; cada una es
un componente en `widgets/dashboard/ui/`. `page.tsx` solo resuelve la etapa y monta la
vista. Los estados que el front no conoce caen en «en trámite» por el `default`.
```

- [ ] **Paso 6: Bump de versión**

En `package.json`, subir la versión menor (de `1.2.22` a `1.3.0`: es funcionalidad nueva, no un parche).

- [ ] **Paso 7: Detener el servidor y commitear**

Detener el `yarn dev` del Paso 1 por su id de tarea.

```bash
git checkout -- next-env.d.ts
git status --short   # confirmar que no quedó el `const stage` temporal del Paso 2
git add package.json ARCHITECTURE.md
git commit -m "chore: bump 1.3.0 y documentar el portal privado en ARCHITECTURE"
```

- [ ] **Paso 8: Abrir el PR**

```bash
git push -u origin feat/dashboard-cliente
gh pr create --base develop --title "Rediseño de la pantalla principal del portal" --body "$(cat <<'EOF'
Primera tanda del rediseño del portal del cliente: `/dashboard` en sus cinco
estados. Las otras 17 pantallas privadas quedan para después.

Spec: `docs/superpowers/specs/2026-12-21-portal-dashboard-cliente-design.md`

## Qué cambia

`/dashboard` pasa de 835 líneas que atendían a cinco situaciones a la vez a un
archivo que resuelve la etapa y monta la vista. La presentación vive en
`widgets/dashboard/`, y `entities/loan/lib/loanStage.ts` es una función pura con
test de tabla sobre los diez estados del dominio.

## De paso

- **Vitest**, que el repo no tenía: solo había Playwright e2e.
- **`EVALUATING` añadido a `LoanStatus`.** El backend transiciona
  `PENDING → EVALUATING → APPROVED/REJECTED` y el front declaraba nueve estados;
  si el backend lo emitía, la insignia mostraba el código crudo.
- **`cardCls` eliminado.** Sus 16 usos pasan al `card.tsx` de shadcn que ya existía.

## Verificado

lint · prettier · tsc · build (57 rutas) · tests unitarios · 11/11 e2e ·
contraste AA medido en navegador en las cinco etapas, en claro y oscuro.

## Sin verificar

Las cinco etapas se revisaron forzando el estado en local: en producción hay un
solo préstamo, en `PENDING`, así que ninguna se ha visto con datos reales.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

---

## Autorrevisión del plan

**Cobertura del spec, sección por sección:**

| Sección del spec                                      | Tarea                           |
| ----------------------------------------------------- | ------------------------------- |
| §2 `loanStage` como función pura                      | 3                               |
| §2 mapeo de los 10 estados, `default` a `in-progress` | 3                               |
| §2 ventana de 30 días de `finished`                   | 3                               |
| §3 una sola acción en dorado                          | 6, 8, 9, 10                     |
| §3 ningún botón cuando no hay nada que pulsar         | 7 (test explícito)              |
| §3 siempre se dice qué pasa después                   | 4 (catálogo)                    |
| §4.1-4.5 las cinco etapas                             | 6, 7, 8, 9, 10                  |
| §4.4 misma pieza con otra intensidad                  | 5                               |
| §5 ningún número a mano, `/my-limits`                 | 6, 10 (`availableAmount: null`) |
| §5 mora del backend sin recalcular                    | 9                               |
| §6 `cardCls` muere                                    | 11 (verificación explícita)     |
| §6 catálogo de textos                                 | 4                               |
| §8.1 `page.tsx` ≤100, Stages ≤200                     | 11                              |
| §8.2 test de tabla con los 10 estados                 | 3                               |
| §8.3 claro/oscuro, 390/1440                           | 12                              |
| §8.4 contraste AA medido                              | 12                              |
| §8.5 lint, build, e2e                                 | 12                              |
| §8.6 cero hexadecimales                               | 11 (verificación explícita)     |

**Hueco encontrado y cerrado:** el spec daba por hecho que se podían escribir tests, pero el repo no tenía runner. De ahí la Tarea 1, que el spec no contempla.

**Incógnita del spec que resultó resuelta:** §9 declaraba desconocido el desglose de la mora. `LoanBalance` ya expone `moraAccrued`, `collectionFeesAccrued`, `moraLevel` y `daysOverdue`, así que la Tarea 9 lo muestra sin recalcular nada.

**Consistencia de tipos:** `InstallmentAlertProps` (`amount`, `dueDate`, `daysUntilDue`, `onPay`) se usa con esos cuatro nombres en las tareas 8 y 9. `availableAmount: number | null` es el mismo en 6 y 10. `LoanStage` se define en 3 y se consume en 11 con los cinco valores exactos.

**Formateo de moneda:** todas las tareas usan `formatCurrency` de `@/shared/lib/utils`, que ya existe y es lo que usa el resto del portal.

**Riesgo conocido:** el Paso 3 de la Tarea 11 depende de los nombres reales de `useLoanStore`, que no se verificaron al escribir el plan. Por eso ese paso empieza comprobándolos en vez de asumirlos.
