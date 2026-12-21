'use client'
import { Suspense, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Loader2,
  TriangleAlert,
  Check,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Lock,
  Landmark,
} from 'lucide-react'
import { authRepository } from '@/features/auth'
import { toast } from 'sonner'
import { AuthHeader } from '@/shared/ui/auth-header'
import { CURRENT_YEAR } from '@/shared/lib/constants'

const schema = z
  .object({
    newPassword: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })
type FormValues = z.infer<typeof schema>

const inputCls =
  'w-full px-4 py-3 rounded-lg border border-brand-border bg-brand-card text-brand-text text-sm placeholder-gray-400 dark:placeholder-brand-text-muted focus:outline-none focus:border-brand-accent dark:focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/10 transition-all'

function PasswordStrength({ password }: { password: string }) {
  const len = password.length
  let level = 0
  let label = 'La contraseña debe tener al menos 8 caracteres'
  let labelCls = 'text-gray-500 dark:text-gray-400'

  if (len > 0 && len < 6) {
    level = 1
    label = 'Débil — Usa más caracteres'
    labelCls = 'text-red-500'
  } else if (len >= 6 && (len < 10 || !/\d/.test(password))) {
    level = 2
    label = 'Media — Agrega números o símbolos'
    labelCls = 'text-yellow-500'
  } else if (len >= 10 && /\d/.test(password)) {
    level = 3
    label = '¡Fuerte — Excelente!'
    labelCls = 'text-green-500'
  }

  const barColors = ['bg-brand-border', 'bg-red-500', 'bg-yellow-500', 'bg-green-500']

  return (
    <div className="pt-2">
      <div className="flex gap-2 mb-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all ${level >= i ? barColors[level] : 'bg-brand-border'}`}
          />
        ))}
      </div>
      <p className={`text-xs ${labelCls}`}>{label}</p>
    </div>
  )
}

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [done, setDone] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const newPassword = watch('newPassword', '')

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      toast.error('Enlace inválido. Solicita uno nuevo.')
      return
    }
    try {
      await authRepository.resetPassword(token, values.newPassword)
      setDone(true)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al restablecer la contraseña')
    }
  }

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center mx-auto">
          <TriangleAlert className="h-6 w-6 text-red-500" aria-hidden="true" />
        </div>
        <p className="text-brand-text-muted text-sm">Enlace inválido o expirado.</p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center justify-center w-full py-3 rounded-lg bg-brand-secondary text-brand-on-secondary font-medium text-sm hover:bg-brand-secondary-hover transition-all"
        >
          Solicitar nuevo enlace
        </Link>
      </div>
    )
  }

  if (done) {
    return (
      <div className="text-center space-y-5 py-4">
        <div className="w-14 h-14 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto border border-green-400">
          <Check className="h-7 w-7 text-green-500" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-2">
            ¡Contraseña actualizada!
          </h2>
          <p className="text-brand-text-muted text-sm leading-relaxed max-w-xs mx-auto">
            Ahora puedes iniciar sesión con tu nueva credencial.
          </p>
        </div>
        <button
          onClick={() => router.push('/login')}
          className="w-full py-3 rounded-lg bg-brand-secondary text-brand-on-secondary font-medium text-sm hover:bg-brand-secondary-hover transition-all"
        >
          Ir a iniciar sesión
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6">
        <span className="text-brand-primary dark:text-brand-accent text-xs tracking-wider uppercase mb-2 block">
          Nueva contraseña
        </span>
        <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-2">
          Crea una nueva contraseña
        </h2>
        <p className="text-brand-text-muted text-sm leading-relaxed">
          Tu nueva contraseña debe ser diferente a las utilizadas anteriormente.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
            Nueva contraseña
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              className={`${inputCls} pr-12`}
              {...register('newPassword')}
            />
            <button
              type="button"
              onClick={() => setShowNew((p) => !p)}
              aria-label={showNew ? 'Ocultar nueva contraseña' : 'Mostrar nueva contraseña'}
              aria-pressed={showNew}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {showNew ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs text-red-500 mt-1">{errors.newPassword.message}</p>
          )}
          <PasswordStrength password={newPassword} />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
            Confirmar Contraseña
          </label>
          <div className="relative">
            <input
              type={showConfirm ? 'text' : 'password'}
              placeholder="Repite la contraseña"
              autoComplete="new-password"
              className={`${inputCls} pr-12`}
              {...register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              aria-label={
                showConfirm
                  ? 'Ocultar confirmación de contraseña'
                  : 'Mostrar confirmación de contraseña'
              }
              aria-pressed={showConfirm}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-red-500 mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-lg bg-brand-secondary text-brand-on-secondary font-medium text-sm hover:bg-brand-secondary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 mt-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Guardando...
            </>
          ) : (
            'Guardar y Continuar'
          )}
        </button>
      </form>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased overflow-x-hidden relative transition-colors duration-300">
      <AuthHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-250 flex flex-col lg:flex-row bg-brand-card shadow-sm overflow-hidden border border-brand-border min-h-[560px]">
          {/* ── Left Hero ─────────────────────────────────────────────── */}
          {/* Antes era una tarjeta flotante con DOS BARRAS DE PROGRESO fijas
              (w-3/4 y w-1/2) que no median nada: interfaz de adorno simulando
              datos. En reset-password convivian con el medidor de fuerza de
              contraseña, que SI es real, y le restaban credibilidad. El texto
              («Proteccion Avanzada», «Tu seguridad es nuestra prioridad») no
              decia nada. Ahora van los mismos tres hechos concretos que ya
              afirma /login, para que el flujo entero hable con una sola voz. */}
          <div className="hidden lg:flex flex-col justify-center gap-12 w-1/2 p-10 bg-brand-primary text-white">
            <div>
              <h2 className="text-2xl font-semibold mb-3 leading-tight">
                Tu cuenta sigue protegida
              </h2>
              <p className="text-gray-300 text-base leading-relaxed max-w-sm">
                Recuperar el acceso no cambia nada de tu préstamo ni de tus cuotas.
              </p>
            </div>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Lock
                  className="h-4 w-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Tus datos viajan cifrados y su tratamiento se rige por la Ley 29733.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck
                  className="h-4 w-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Crevo <strong className="font-semibold text-white">nunca</strong> te pedirá tu
                  contraseña por teléfono, correo ni WhatsApp.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Landmark
                  className="h-4 w-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
                <span className="text-gray-200 leading-relaxed">
                  Si no pediste este cambio, escríbenos a{' '}
                  <a
                    className="underline hover:text-brand-secondary"
                    href="mailto:soporte@crevo.pe"
                  >
                    soporte@crevo.pe
                  </a>
                  .
                </span>
              </li>
            </ul>
          </div>

          {/* ── Right Content ──────────────────────────────────────────── */}
          <div className="w-full lg:w-1/2 p-8 sm:p-10 flex flex-col justify-center bg-brand-card">
            <div className="max-w-md w-full mx-auto">
              <Link
                href="/login"
                className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-brand-accent dark:hover:text-brand-accent transition-colors mb-7 group"
              >
                <ArrowLeft
                  className="h-3 w-3 mr-2 group-hover:-translate-x-1 transition-transform"
                  aria-hidden="true"
                />
                Volver a iniciar sesión
              </Link>

              <Suspense
                fallback={
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-10 w-10 animate-spin text-brand-accent" />
                  </div>
                }
              >
                <ResetPasswordContent />
              </Suspense>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 px-4 text-center">
        <p className="text-xs text-brand-text-muted">
          © {CURRENT_YEAR} Crevo. Sujeto Obligado UIF-Perú. Conexión segura 256-bits.
        </p>
      </footer>
    </div>
  )
}
