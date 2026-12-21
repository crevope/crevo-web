'use client'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import {
  Loader2,
  RefreshCw,
  IdCard,
  ShieldCheck,
  HandCoins,
  Home,
  Clock,
  Check,
  CircleX,
  Lock,
  ArrowRight,
} from 'lucide-react'
import {
  kycRepository,
  getKycStatusMessage,
  type KycStatus,
  type KycVerificationStatus,
  type KycProviderStatus,
} from '@/features/upload-kyc'

const cardCls =
  'bg-white dark:bg-brand-card border border-gray-100 dark:border-brand-border rounded-lg'

// Didit returns here once the borrower finishes; the webhook may still be in flight.
const RETURN_POLL_INTERVAL_MS = 3000
const RETURN_POLL_ATTEMPTS = 10

// The business status is the verdict — a hold-for-review or a rejection is
// settled even when Didit's own status still reads 'Approved'.
const SETTLED_KYC_STATUSES: readonly KycVerificationStatus[] = [
  'IN_REVIEW',
  'APPROVED',
  'REJECTED',
  'ERROR',
]

// Provider states with no business-status equivalent: Didit maps a session
// that never got a verdict back to the same 'PENDING' as one still in
// progress, but no webhook is coming for these — waiting out the poll budget
// would just delay letting the borrower start over.
const PROVIDER_ONLY_SETTLED_STATUSES: readonly KycProviderStatus[] = [
  'Abandoned',
  'Expired',
  'Kyc Expired',
]

function isSettledStatus(
  status: Pick<KycStatus, 'isIdentityVerified' | 'kycStatus' | 'providerStatus'>,
): boolean {
  return (
    status.isIdentityVerified ||
    (status.kycStatus !== undefined && SETTLED_KYC_STATUSES.includes(status.kycStatus)) ||
    (status.providerStatus !== undefined &&
      PROVIDER_ONLY_SETTLED_STATUSES.includes(status.providerStatus))
  )
}

function KycVerified() {
  return (
    <div className={`${cardCls} p-10 text-center`}>
      <div className="w-24 h-24 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
        <ShieldCheck className="h-10 w-10 text-green-500" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-semibold text-brand-primary dark:text-white mb-3 tracking-tight">
        ¡Identidad Verificada!
      </h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
        Tu cuenta está completamente verificada. Ya puedes solicitar préstamos de hasta S/ 2,000.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href="/request-loan"
          className="bg-brand-secondary text-brand-primary font-semibold px-8 py-3 rounded-lg hover:bg-brand-secondary-hover transition-colors flex items-center justify-center gap-2"
        >
          <HandCoins className="h-4 w-4" aria-hidden="true" />
          Solicitar préstamo
        </a>
        <a
          href="/dashboard"
          className="bg-white dark:bg-brand-surface text-brand-primary dark:text-gray-200 font-medium px-8 py-3 rounded-lg border border-gray-100 dark:border-brand-border hover:bg-gray-50 dark:hover:bg-brand-border transition-colors flex items-center justify-center gap-2"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Ir al dashboard
        </a>
      </div>
    </div>
  )
}

function KycWaiting({
  title,
  description,
  onRefresh,
}: Readonly<{ title: string; description: string; onRefresh: () => void }>) {
  return (
    <div className={`${cardCls} p-8 text-center`}>
      <div className="w-20 h-20 rounded-full bg-yellow-50 dark:bg-yellow-900/30 flex items-center justify-center mx-auto mb-5">
        <Clock className="h-9 w-9 text-yellow-500" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-2 tracking-tight">
        {title}
      </h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-sm mx-auto">
        {description}
      </p>
      <button
        onClick={onRefresh}
        className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-lg border border-gray-100 dark:border-brand-border text-gray-700 dark:text-gray-300 font-medium text-sm hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors"
      >
        <RefreshCw className="h-4 w-4" />
        Verificar estado
      </button>
    </div>
  )
}

function KycStartAction({
  title,
  description,
  tone,
  isStarting,
  onStart,
}: Readonly<{
  title: string
  description: string
  tone: 'neutral' | 'danger'
  isStarting: boolean
  onStart: () => void
}>) {
  const isDanger = tone === 'danger'
  return (
    <div className={`${cardCls} p-8 text-center ${isDanger ? 'border-l-2 border-l-red-400' : ''}`}>
      <div
        className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
          isDanger ? 'bg-red-50 dark:bg-red-900/30' : 'bg-brand-secondary/10'
        }`}
      >
        {isDanger ? (
          <CircleX className="h-9 w-9 text-red-500" aria-hidden="true" />
        ) : (
          <IdCard className="h-9 w-9 text-brand-secondary" aria-hidden="true" />
        )}
      </div>
      <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-2 tracking-tight">
        {title}
      </h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-sm mx-auto">
        {description}
      </p>
      <button
        onClick={onStart}
        disabled={isStarting}
        className="w-full max-w-xs mx-auto bg-brand-primary dark:bg-brand-secondary text-white dark:text-brand-primary font-semibold py-3.5 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isStarting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Redirigiendo...
          </>
        ) : (
          <>
            Iniciar verificación
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
      <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
        <Lock className="inline h-3 w-3 mr-1" aria-hidden="true" />
        Te llevaremos a una plataforma segura para completar la verificación
      </p>
    </div>
  )
}

function KycPolling() {
  return (
    <div className={`${cardCls} p-8 text-center`}>
      <div className="w-20 h-20 rounded-full bg-brand-secondary/10 flex items-center justify-center mx-auto mb-5">
        <Loader2 className="h-9 w-9 text-brand-secondary animate-spin" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-semibold text-brand-primary dark:text-white mb-2 tracking-tight">
        Estamos procesando tu verificación
      </h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-sm mx-auto">
        Esto puede tomar unos segundos.
      </p>
    </div>
  )
}

function KycPageContent() {
  const [kycStatus, setKycStatus] = useState<KycStatus | null>(null)
  const [isStarting, setIsStarting] = useState(false)

  const searchParams = useSearchParams()
  // `verificationSessionId` marks a return from Didit; its `status` is user-controlled, never trusted.
  const isReturningFromProvider = !!searchParams.get('verificationSessionId')
  const [isWaitingForWebhook, setIsWaitingForWebhook] = useState(isReturningFromProvider)
  // True once the return poll exhausted its budget without a settled verdict —
  // guards against offering a paid re-verification while the webhook is still in flight.
  const [pollGaveUpUnsettled, setPollGaveUpUnsettled] = useState(false)

  const loadStatus = () => {
    kycRepository
      .getStatus()
      .then((fresh) => {
        setKycStatus(fresh)
        if (isSettledStatus(fresh)) setPollGaveUpUnsettled(false)
      })
      .catch(() => setKycStatus({ status: 'PENDING_VERIFICATION', isIdentityVerified: false }))
  }

  useEffect(() => {
    loadStatus()
  }, [])

  useEffect(() => {
    if (!isReturningFromProvider) return

    let attempts = 0
    let cancelled = false

    const tick = async () => {
      attempts += 1
      try {
        const fresh = await kycRepository.getStatus()
        if (cancelled) return
        setKycStatus(fresh)
        const settled = isSettledStatus(fresh)
        if (settled || attempts >= RETURN_POLL_ATTEMPTS) {
          setIsWaitingForWebhook(false)
          if (!settled) setPollGaveUpUnsettled(true)
          return
        }
      } catch {
        if (attempts >= RETURN_POLL_ATTEMPTS) {
          setIsWaitingForWebhook(false)
          setPollGaveUpUnsettled(true)
          return
        }
      }
      if (!cancelled) handle = setTimeout(tick, RETURN_POLL_INTERVAL_MS)
    }

    let handle = setTimeout(tick, RETURN_POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      clearTimeout(handle)
    }
  }, [isReturningFromProvider])

  const handleStartVerification = async () => {
    setIsStarting(true)
    try {
      const { sessionUrl } = await kycRepository.createSession()
      window.location.href = sessionUrl
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'No pudimos iniciar la verificación')
      setIsStarting(false)
    }
  }

  if (!kycStatus) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-10 w-10 animate-spin text-brand-primary dark:text-brand-secondary" />
      </div>
    )
  }

  const message = getKycStatusMessage(kycStatus)
  const isDeclined = kycStatus.providerStatus === 'Declined' || kycStatus.status === 'KYC_REJECTED'
  // The poll gave up without a verdict but the message still reads as "start a new one" —
  // a real confirmation (webhook or manual refresh) clears pollGaveUpUnsettled first.
  const unconfirmedAfterPoll =
    pollGaveUpUnsettled && !kycStatus.isIdentityVerified && message.canStart
  const needsAction = !kycStatus.isIdentityVerified && message.canStart && !unconfirmedAfterPoll
  const isWaiting = !kycStatus.isIdentityVerified && (!message.canStart || unconfirmedAfterPoll)

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-brand-primary dark:text-white mb-1 tracking-tight">
          Verificación de Identidad
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Requerida para solicitar préstamos en Crevo
        </p>
      </div>

      {/* Progress indicator */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { step: 1, label: 'Inicia verificación', done: !needsAction, active: needsAction },
          { step: 2, label: 'En revisión', done: kycStatus.isIdentityVerified, active: isWaiting },
          { step: 3, label: 'Verificado', done: kycStatus.isIdentityVerified, active: false },
        ].map((s) => (
          <div
            key={s.step}
            className={`p-4 rounded-lg text-center border transition-colors ${
              s.done
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/50'
                : s.active
                  ? 'bg-brand-secondary/10 dark:bg-brand-secondary/10 border-brand-secondary/30'
                  : 'bg-gray-50 dark:bg-brand-surface border-gray-100 dark:border-brand-border'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold ${
                s.done
                  ? 'bg-green-500 text-white'
                  : s.active
                    ? 'bg-brand-secondary text-brand-primary'
                    : 'bg-gray-200 dark:bg-brand-border text-gray-500 dark:text-gray-400'
              }`}
            >
              {s.done ? <Check className="h-3 w-3" aria-hidden="true" /> : s.step}
            </div>
            <p
              className={`text-xs font-medium ${s.done ? 'text-green-700 dark:text-green-400' : s.active ? 'text-brand-primary dark:text-brand-secondary' : 'text-gray-500 dark:text-gray-400'}`}
            >
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Status views */}
      {isWaitingForWebhook ? (
        <KycPolling />
      ) : (
        <>
          {kycStatus.isIdentityVerified && <KycVerified />}
          {isWaiting && (
            <KycWaiting
              title={unconfirmedAfterPoll ? 'Estamos confirmando tu verificación' : message.title}
              description={
                unconfirmedAfterPoll
                  ? 'Ya completaste el proceso con el proveedor. La confirmación está tardando más de lo usual; vuelve a intentarlo en unos segundos.'
                  : message.description
              }
              onRefresh={loadStatus}
            />
          )}
          {needsAction && (
            <KycStartAction
              title={message.title}
              description={message.description}
              tone={isDeclined ? 'danger' : 'neutral'}
              isStarting={isStarting}
              onStart={handleStartVerification}
            />
          )}
        </>
      )}
    </div>
  )
}

export default function KycPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-10 w-10 animate-spin text-brand-primary dark:text-brand-secondary" />
        </div>
      }
    >
      <KycPageContent />
    </Suspense>
  )
}
