'use client'
import Link from 'next/link'
import {
  Loader2,
  ShieldCheck,
  Rocket,
  Check,
  CircleCheck,
  Send,
  Mail,
  IdCard,
  HandCoins,
} from 'lucide-react'
import { Skeleton } from '@/shared/ui/skeleton'

const cardCls = 'bg-white dark:bg-brand-card border border-brand-border rounded-lg'

export const ONBOARDING_STEPS = [
  {
    id: 'email' as const,
    icon: Mail,
    title: 'Verifica tu email',
    desc: 'Confirma tu correo para activar tu cuenta.',
  },
  {
    id: 'kyc' as const,
    icon: IdCard,
    title: 'Verifica tu identidad',
    desc: 'Verificación guiada. Menos de 2 minutos.',
  },
  {
    id: 'loan' as const,
    icon: HandCoins,
    title: 'Solicita tu primer préstamo',
    desc: 'De S/ 100 a S/ 500 con aprobación en minutos.',
  },
]

export interface OnboardingStepsProps {
  isLoading: boolean
  kycLoading: boolean
  emailVerified: boolean
  kycApproved: boolean
  hasLoan: boolean
  completedSteps: number
  allStepsComplete: boolean
  activeStepId: 'email' | 'kyc' | 'loan' | null
  resendLoading: boolean
  resendSent: boolean
  onResendEmail: () => void
}

/** Banner de proteccion de cuenta y los tres primeros pasos. Es la pieza que
 *  acompana al cliente hasta su primer prestamo: se conserva entera. */
export function OnboardingSteps({
  isLoading,
  kycLoading,
  emailVerified,
  kycApproved,
  hasLoan,
  completedSteps,
  allStepsComplete,
  activeStepId,
  resendLoading,
  resendSent,
  onResendEmail,
}: OnboardingStepsProps) {
  return (
    <>
      {kycLoading || isLoading ? (
        <div className="space-y-4">
          <div
            className={`${cardCls} p-4 flex items-center justify-between border-l-2 border-l-brand-border`}
          >
            <div className="flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-full shrink-0" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-52" />
                <Skeleton className="h-3 w-72" />
              </div>
            </div>
            <Skeleton className="h-4 w-20 shrink-0" />
          </div>
          <div className={`${cardCls} p-6`}>
            <div className="flex items-center gap-3 mb-6">
              <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col items-center gap-3 p-4">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-36" />
                  <Skeleton className="h-7 w-24 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Security Banner */}
          <div
            className={`${cardCls} p-4 flex items-center justify-between border-l-2 border-l-brand-accent`}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-brand-primary dark:text-white font-medium text-sm">
                  Protección de cuenta activada
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-xs">
                  Tu información financiera está protegida con cifrado AES-256 de nivel bancario.
                </p>
              </div>
            </div>
            <Link
              href="/security-info"
              className="text-sm text-brand-accent font-medium hover:text-brand-primary dark:hover:text-brand-secondary transition-colors shrink-0 whitespace-nowrap"
            >
              Ver detalles
            </Link>
          </div>

          {/* Onboarding Stepper */}
          {!allStepsComplete && (
            <div className={`${cardCls} p-6`}>
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-accent/10 flex items-center justify-center">
                    <Rocket className="h-4 w-4 text-brand-accent" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-brand-primary dark:text-white">
                      Primeros pasos
                    </h3>
                    <p className="text-xs text-brand-text-muted">
                      {completedSteps} de 3 completados
                    </p>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-28 h-1.5 bg-gray-100 dark:bg-brand-surface rounded-full overflow-hidden">
                    <div
                      className="h-1.5 bg-brand-accent rounded-full transition-all duration-500"
                      style={{ width: `${(completedSteps / 3) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-brand-text-muted tabular-nums">
                    {Math.round((completedSteps / 3) * 100)}%
                  </span>
                </div>
              </div>

              {/* Steps */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
                {/* Connector line (desktop) */}
                <div className="hidden sm:block absolute top-5 left-[calc(33.33%-12px)] right-[calc(33.33%-12px)] h-px bg-gray-100 dark:bg-white/6 z-0" />

                {ONBOARDING_STEPS.map((step) => {
                  const isComplete =
                    step.id === 'email' ? emailVerified : step.id === 'kyc' ? kycApproved : hasLoan
                  const isActive = step.id === activeStepId

                  return (
                    <div
                      key={step.id}
                      className={`relative z-10 flex flex-col items-center text-center gap-2.5 p-4 rounded-xl transition-all ${
                        isActive
                          ? 'bg-brand-accent/5 dark:bg-brand-accent/5 border border-brand-accent/20'
                          : ''
                      }`}
                    >
                      {/* Circle */}
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ring-4 transition-all ${
                          isComplete
                            ? 'bg-green-500 text-white ring-green-100 dark:ring-green-900/30'
                            : isActive
                              ? 'bg-brand-accent text-brand-primary ring-brand-accent/20'
                              : 'bg-gray-100 dark:bg-brand-surface text-gray-400 dark:text-gray-500 ring-transparent'
                        }`}
                      >
                        {isComplete ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          (() => {
                            const StepIcon = step.icon
                            return <StepIcon className="h-4 w-4" aria-hidden="true" />
                          })()
                        )}
                      </div>

                      {/* Label */}
                      <div>
                        <p
                          className={`text-sm font-semibold leading-tight ${
                            isComplete
                              ? 'text-green-600 dark:text-green-400'
                              : isActive
                                ? 'text-brand-primary dark:text-white'
                                : 'text-gray-400 dark:text-gray-500'
                          }`}
                        >
                          {step.title}
                        </p>
                        <p
                          className={`text-xs mt-0.5 leading-relaxed ${
                            isActive
                              ? 'text-gray-500 dark:text-gray-400'
                              : 'text-gray-400 dark:text-gray-600'
                          }`}
                        >
                          {step.desc}
                        </p>
                      </div>

                      {/* CTA */}
                      {isComplete && (
                        <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                          <CircleCheck className="h-2.5 w-2.5" aria-hidden="true" />
                          Completado
                        </span>
                      )}

                      {isActive &&
                        step.id === 'email' &&
                        (resendSent ? (
                          <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                            <CircleCheck className="h-2.5 w-2.5" aria-hidden="true" />
                            Correo enviado — revisa tu bandeja
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={resendLoading}
                            onClick={onResendEmail}
                            className="text-xs font-semibold bg-brand-primary dark:bg-brand-accent text-white dark:text-brand-primary px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-1.5"
                          >
                            {resendLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Send className="h-2.5 w-2.5" aria-hidden="true" />
                            )}
                            Reenviar correo
                          </button>
                        ))}

                      {isActive && step.id === 'kyc' && (
                        <Link
                          href="/kyc"
                          className="text-xs font-semibold bg-brand-primary dark:bg-brand-accent text-white dark:text-brand-primary px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
                        >
                          Verificar ahora
                        </Link>
                      )}

                      {isActive && step.id === 'loan' && (
                        <Link
                          href="/request-loan"
                          className="text-xs font-semibold bg-brand-secondary text-brand-primary px-4 py-1.5 rounded-lg hover:bg-brand-secondary-hover transition-colors"
                        >
                          Solicitar préstamo
                        </Link>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
