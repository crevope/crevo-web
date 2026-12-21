'use client'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Loader2,
  Check,
  TriangleAlert,
  CircleAlert,
  RotateCw,
  ArrowLeft,
  MailCheck,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authRepository } from '@/features/auth'
import { toast } from 'sonner'
import { AuthHeader } from '@/shared/ui/auth-header'
import { CURRENT_YEAR } from '@/shared/lib/constants'

const resendSchema = z.object({
  email: z.string().email('Ingresa un email válido'),
})
type ResendFormValues = z.infer<typeof resendSchema>

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResendFormValues>({ resolver: zodResolver(resendSchema) })

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Token de verificación no encontrado.')
      return
    }
    authRepository
      .verifyEmail(token)
      .then((res) => {
        setStatus('success')
        setMessage(res.message || '¡Email verificado con éxito!')
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err instanceof Error ? err.message : 'El enlace expiró o es inválido.')
      })
  }, [token])

  const onResend = async (values: ResendFormValues) => {
    try {
      await authRepository.resendVerification(values.email)
      toast.success('Si el correo está registrado, recibirás un nuevo enlace.')
    } catch {
      toast.error('Error al reenviar. Intenta de nuevo.')
    }
  }

  if (status === 'loading') {
    return (
      <div className="text-center space-y-5 py-4">
        <div className="w-14 h-14 rounded-full bg-brand-accent/10 flex items-center justify-center mx-auto border border-brand-accent/30">
          <Loader2 className="h-6 w-6 animate-spin text-brand-accent" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-1">
            Verificando tu email
          </h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm">Por favor espera un momento...</p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="text-center space-y-5 py-4">
        <div className="w-14 h-14 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto border border-green-400">
          <Check className="h-6 w-6 text-green-500" aria-hidden="true" />
        </div>
        <div>
          <span className="text-brand-accent text-xs tracking-wider uppercase mb-2 block">
            Verificación exitosa
          </span>
          <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-2">
            ¡Email verificado!
          </h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
            {message}
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="w-full py-3 rounded-lg bg-brand-primary text-brand-secondary font-medium text-sm hover:bg-brand-primary-hover transition-all"
        >
          Ir al panel
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5 py-2">
      <div className="text-center space-y-3">
        <div className="w-14 h-14 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto border border-red-400">
          <TriangleAlert className="h-6 w-6 text-red-500" aria-hidden="true" />
        </div>
        <div>
          <span className="text-red-500 text-xs tracking-wider uppercase mb-2 block">
            Error de verificación
          </span>
          <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-1">
            Enlace inválido
          </h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm">{message}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onResend)}
        className="bg-gray-50 dark:bg-brand-surface rounded-lg p-5 border border-gray-100 dark:border-white/6 space-y-3"
      >
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          ¿Quieres que te enviemos un nuevo enlace?
        </p>
        <div>
          <input
            type="email"
            placeholder="tucorreo@ejemplo.com"
            autoComplete="email"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-white/10 bg-brand-card text-brand-text text-sm placeholder-gray-400 dark:placeholder-[#64748B] focus:outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/10 transition-all"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-1.5 flex items-center gap-1">
              <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" /> {errors.email.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-lg bg-brand-primary text-brand-secondary font-medium text-sm hover:bg-brand-primary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Enviando...
            </>
          ) : (
            <>
              <RotateCw className="h-3 w-3" aria-hidden="true" /> Reenviar correo de verificación
            </>
          )}
        </button>
      </form>

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-brand-accent dark:hover:text-brand-accent transition-colors group"
        >
          <ArrowLeft
            className="h-3 w-3 mr-2 group-hover:-translate-x-1 transition-transform"
            aria-hidden="true"
          />
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <div className="bg-brand-surface min-h-screen flex flex-col text-gray-800 dark:text-brand-text antialiased overflow-x-hidden relative transition-colors duration-300">
      <AuthHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-[1000px] flex flex-col lg:flex-row bg-brand-card shadow-sm overflow-hidden border border-gray-200 dark:border-white/6 min-h-[560px]">
          {/* ── Left Hero ─────────────────────────────────────────────── */}
          <div className="hidden lg:flex flex-col justify-center items-center w-1/2 p-10 relative overflow-hidden bg-brand-primary">
            <div className="relative z-10 w-full max-w-sm text-center">
              <div className="w-16 h-16 rounded-full bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center mx-auto mb-5">
                <MailCheck className="h-6 w-6 text-brand-accent" aria-hidden="true" />
              </div>
              <h3 className="text-white text-lg font-semibold mb-2">Verifica tu correo</h3>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                Confirma tu correo para activar tu cuenta y gestionar tus préstamos en Soles.
              </p>

              <div className="space-y-2 text-left">
                <div className="flex items-center gap-3 bg-white/8 rounded-lg px-3 py-2.5 border border-white/15">
                  <ShieldCheck className="h-4 w-4 text-brand-accent" aria-hidden="true" />
                  <span className="text-white/70 text-sm">Cuenta protegida y verificada</span>
                </div>
                <div className="flex items-center gap-3 bg-white/8 rounded-lg px-3 py-2.5 border border-white/15">
                  <Zap className="h-4 w-4 text-brand-secondary" aria-hidden="true" />
                  <span className="text-white/70 text-sm">Acceso inmediato a tu panel</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Content ──────────────────────────────────────────── */}
          <div className="w-full lg:w-1/2 p-8 sm:p-10 flex flex-col justify-center bg-brand-card">
            <div className="max-w-md w-full mx-auto">
              <Suspense
                fallback={
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-10 w-10 animate-spin text-brand-accent" />
                  </div>
                }
              >
                <VerifyEmailContent />
              </Suspense>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 px-4 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          © {CURRENT_YEAR} Crevo. Sujeto Obligado UIF-Perú. Conexión segura 256-bits.
        </p>
      </footer>
    </div>
  )
}
