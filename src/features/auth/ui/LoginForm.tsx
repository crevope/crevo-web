'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useState } from 'react'
import Link from 'next/link'
import { Loader2, ArrowRight, CircleAlert, Eye, EyeOff } from 'lucide-react'
import { Checkbox } from '@/shared/ui/checkbox'
import { loginSchema, type LoginInput } from '../lib/authSchemas'
import { inputCls } from '../lib/authStyles'
import { useAuthStore } from '../model/useAuthStore'
import { getAdminPanelUrl } from '../lib/adminPanel'
import { TwoFactorChallenge } from './TwoFactorChallenge'

export function LoginForm() {
  const router = useRouter()
  const { login, setUser } = useAuthStore()
  const [showPass, setShowPass] = useState(false)
  const [challengeToken, setChallengeToken] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginInput) => {
    try {
      const result = await login(values.email, values.password)
      if (result.outcome === 'success') {
        router.push('/dashboard')
        return
      }
      if (result.outcome === 'requires_2fa') {
        setChallengeToken(result.challengeToken)
        return
      }
      // 'requires_2fa_setup' is the backend saying "this is a STAFF account":
      // LoginUser only returns it for user.isStaff() (crevo-backend,
      // application/auth/use-cases/LoginUser.ts). Staff enroll in 2FA from the
      // panel, which this site does not host, so name the actual situation and
      // point there — the previous copy sent them to support for something
      // support cannot fix.
      const panelUrl = getAdminPanelUrl()
      toast.error('Esta cuenta es del panel de administración', {
        description:
          'Las cuentas del equipo inician sesión en el panel, no en el portal de clientes. Si querías entrar como cliente, usa tu cuenta de cliente.',
        duration: 10000,
        ...(panelUrl
          ? { action: { label: 'Ir al panel', onClick: () => window.location.assign(panelUrl) } }
          : {}),
      })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Credenciales incorrectas')
    }
  }

  if (challengeToken) {
    return (
      <TwoFactorChallenge
        challengeToken={challengeToken}
        onVerified={(user) => {
          setUser(user)
          router.push('/dashboard')
        }}
        onCancel={() => setChallengeToken(null)}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Email */}
      <div className="space-y-1.5">
        <label
          htmlFor="login-email"
          className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
        >
          Email
        </label>
        <input
          id="login-email"
          type="email"
          placeholder="tu@email.com"
          autoComplete="email"
          className={inputCls}
          {...register('email')}
        />
        {errors.email && (
          <p className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1 mt-1">
            <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" /> {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
        >
          Contraseña
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPass ? 'text' : 'password'}
            placeholder="Tu contraseña"
            autoComplete="current-password"
            className={`${inputCls} pr-12`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPass}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            {showPass ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1 mt-1">
            <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" /> {errors.password.message}
          </p>
        )}
      </div>

      {/* Remember + Forgot */}
      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <Checkbox />
          <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">Recordarme</span>
        </label>
        <Link
          href="/forgot-password"
          className="text-sm font-semibold text-brand-primary dark:text-brand-secondary hover:underline"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 cursor-pointer rounded-lg bg-brand-secondary text-brand-on-secondary font-bold text-base hover:bg-brand-secondary-hover hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0 transition-all flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Iniciando sesión...
            </>
          ) : (
            <>
              <span>Iniciar sesión</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
