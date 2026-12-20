import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

/**
 * Años cumplidos a día de hoy en Lima.
 *
 * "Hoy" es el día del calendario limeño, no el día UTC del instante: cerca de
 * la noche de Lima, UTC ya pasó a mañana.
 */
function edadCumplidaEnLima(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  const partesLima = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const parte = (type: string) => Number(partesLima.find((p) => p.type === type)?.value)
  let edad = parte('year') - y!
  const difMes = parte('month') - m!
  const difDia = parte('day') - d!
  if (difMes < 0 || (difMes === 0 && difDia < 0)) edad -= 1
  return edad
}

/** El backend revalida fecha y edad (ver el VO BirthDate); esto solo evita el viaje. */
function fechaDeNacimientoSchema(edadMinima: number | null) {
  const fecha = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ingresa tu fecha de nacimiento')
    .refine((v) => {
      const d = new Date(`${v}T00:00:00Z`)
      // La ida y vuelta atrapa una fecha que no existe: '1990-02-30' se
      // normaliza en silencio al 1 de marzo, así que ya no coincide.
      return (
        !Number.isNaN(d.getTime()) &&
        d.toISOString().slice(0, 10) === v &&
        d.getTime() <= Date.now()
      )
    }, 'La fecha no es válida')

  if (edadMinima === null) return fecha

  return fecha.refine(
    (v) => edadCumplidaEnLima(v) >= edadMinima,
    `Debes tener al menos ${edadMinima} años para registrarte`,
  )
}

/**
 * El esquema de registro se construye con la edad mínima que publica el
 * tarifario (`eligibility.minimumAge`), no con un número escrito aquí. Tenerlo
 * a mano en los dos lados es lo que dejó que los T&C y el FAQ dijeran «18 a 70»
 * durante meses mientras el backend exigía 21 sin tope.
 *
 * `edadMinima` llega en `null` solo cuando el build no alcanzó el backend
 * (`ALLOW_BUILD_WITHOUT_TARIFF=1`, que únicamente usa el CI). Entonces el
 * formulario no aplica la regla y la decide quien la aplica de verdad:
 * `RegisterUser` rechaza igual la solicitud.
 */
export const buildRegisterSchema = (edadMinima: number | null) =>
  z
    .object({
      firstName: z.string().min(2, 'Mínimo 2 caracteres').max(50),
      lastName: z.string().min(2, 'Mínimo 2 caracteres').max(50),
      dni: z
        .string()
        .length(8, 'El DNI debe tener exactamente 8 dígitos')
        .regex(/^\d+$/, 'Solo números'),
      // Móvil peruano: 9 dígitos empezando en 9. Antes esto era min(9).max(12) y
      // por eso entró a producción un número con el prefijo +51 pegado adelante.
      // El backend normaliza el +51 (ver el VO Phone), pero el formulario debe
      // pedir el formato limpio: es más claro para quien lo llena.
      phone: z
        .string()
        .length(9, 'El celular debe tener exactamente 9 dígitos')
        .regex(/^9\d{8}$/, 'Debe empezar en 9 y contener solo números'),
      birthDate: fechaDeNacimientoSchema(edadMinima),
      email: z.string().email('Email inválido'),
      password: z.string().min(8, 'Mínimo 8 caracteres'),
      confirmPassword: z.string(),
      // zod 4 quita `errorMap`: `error` recibe el texto sin el objeto envuelto.
      acceptTerms: z.literal(true, {
        error:
          'Debes aceptar los Términos, la Política de Privacidad y la consulta a centrales de riesgo para crear tu cuenta',
      }),
    })
    .refine((d) => d.password === d.confirmPassword, {
      message: 'Las contraseñas no coinciden',
      path: ['confirmPassword'],
    })

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<ReturnType<typeof buildRegisterSchema>>

// The single source of truth for POST /auth/register's body: RegisterInput
// minus the two client-only guard fields. authRepository and useAuthStore
// both consume this instead of redeclaring it, so a field added here cannot
// be forgotten in one of the copies (see birthDate's tsc breakage).
export type RegisterDto = Omit<RegisterInput, 'confirmPassword' | 'acceptTerms'>
