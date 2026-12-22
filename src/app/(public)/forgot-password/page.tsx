'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Loader2,
  ShieldCheck,
  ArrowLeft,
  MailCheck,
  CircleAlert,
  Lock,
  Landmark,
} from 'lucide-react'
import { authRepository } from '@/features/auth'
import { AuthHeader } from '@/shared/ui/auth-header'
import { CURRENT_YEAR } from '@/shared/lib/constants'

const schema = z.object({
  email: z.string().email('Ingresa un email válido'),
})
type FormValues = z.infer<typeof schema>

const inputCls =
  'w-full px-4 py-3 rounded-lg border border-brand-border bg-brand-card text-brand-text text-sm placeholder-gray-400 dark:placeholder-brand-text-muted focus:outline-none focus:border-brand-accent dark:focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/10 transition-all'

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    await authRepository.forgotPassword(values.email)
    setSent(true)
  }

  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased overflow-x-hidden relative transition-colors duration-300">
      <AuthHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-[1000px] flex flex-col lg:flex-row bg-brand-card shadow-sm overflow-hidden border border-brand-border min-h-[560px]">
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

          {/* ── Right Form ────────────────────────────────────────────── */}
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

              {sent ? (
                <div className="text-center space-y-5 py-4">
                  <div className="w-14 h-14 rounded-full bg-brand-accent/10 dark:bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center mx-auto">
                    <MailCheck className="h-6 w-6 text-brand-accent" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-2">
                      ¡Revisa tu correo!
                    </h2>
                    <p className="text-brand-text-muted text-sm leading-relaxed max-w-xs mx-auto">
                      Si el correo{' '}
                      <span className="font-medium text-brand-primary dark:text-brand-secondary">
                        {getValues('email')}
                      </span>{' '}
                      está registrado, recibirás un enlace en los próximos minutos.
                    </p>
                  </div>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center w-full py-3 rounded-lg bg-brand-secondary text-brand-on-secondary font-medium text-sm hover:bg-brand-secondary-hover transition-all gap-2"
                  >
                    Volver a iniciar sesión
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <span className="text-brand-primary dark:text-brand-accent text-xs tracking-wider uppercase mb-2 block">
                      Recuperación de cuenta
                    </span>
                    <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-2">
                      ¿Olvidaste tu contraseña?
                    </h2>
                    <p className="text-brand-text-muted text-sm leading-relaxed">
                      Ingresa tu correo Crevo y te enviaremos un enlace para restablecerla.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="ejemplo@correo.com"
                        autoComplete="email"
                        className={inputCls}
                        {...register('email')}
                      />
                      {errors.email && (
                        <p className="text-xs text-red-500 dark:text-red-400 mt-1.5 flex items-center gap-1">
                          <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />{' '}
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 rounded-lg bg-brand-secondary text-brand-on-secondary font-medium text-sm hover:bg-brand-secondary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Enviando...
                        </>
                      ) : (
                        'Enviar enlace'
                      )}
                    </button>
                  </form>
                </>
              )}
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
