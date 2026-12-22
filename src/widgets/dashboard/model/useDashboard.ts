'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useAuthStore, authRepository } from '@/features/auth'
import { useLoanStore, loanRepository } from '@/features/request-loan'
import { useNotificationStore } from '@/features/notifications'
import { kycRepository } from '@/features/upload-kyc'
import { loanStage } from '@/entities/loan'
import { creditScoreRepository, type CreditScore } from '@/entities/credit-score'

/** Todo lo que el dashboard necesita saber, en un sitio: la pagina solo compone. */
export function useDashboard() {
  const { user } = useAuthStore()
  const { loans, activeLoan, balance, installments, isLoading, loadMyLoans, loadLoanDetails } =
    useLoanStore()
  const { unreadCount, load: loadNotifications } = useNotificationStore()
  const [kycApproved, setKycApproved] = useState(false)
  const [kycLoading, setKycLoading] = useState(true)
  const [availableAmount, setAvailableAmount] = useState<number | null>(null)
  const [limitsLoading, setLimitsLoading] = useState(true)
  const [score, setScore] = useState<CreditScore | null>(null)
  const [scoreLoading, setScoreLoading] = useState(true)
  // «No tiene prestamos» y «no pudimos preguntarlo» se veian igual: con la
  // lista vacia la pantalla concluia que el cliente es nuevo y le ofrecia
  // verificar su identidad y pedir su primer prestamo, teniendo uno activo.
  const [loadFailed, setLoadFailed] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [resendSent, setResendSent] = useState(false)

  const loadAll = useCallback(() => {
    setLoadFailed(false)
    loadMyLoans().catch(() => setLoadFailed(true))
    loadNotifications()
    // Sin KYC aun no hay evaluacion: el repositorio devuelve null y la
    // tarjeta no se pinta, en vez de ensuciar la consola con un 404.
    creditScoreRepository
      .getMine()
      .then(setScore)
      .finally(() => setScoreLoading(false))
    kycRepository
      .getStatus()
      .then((s) => setKycApproved(s.isIdentityVerified))
      // Si no se pudo preguntar, no afirmamos que falta: decir «verifica tu
      // identidad» a quien ya la verifico es exactamente el reclamo.
      .catch(() => setLoadFailed(true))
      .finally(() => setKycLoading(false))
    loanRepository
      .getMyLimits()
      // Solo EXPRESS y FLEX: PLUS llega a S/ 2.000 y prometerlo en la portada
      // seria ofrecer un monto que casi nadie tiene. Decision del negocio.
      //
      // Solo cuentan los `available`. Ojo con el resto: cuando el cliente aun
      // no tiene score, el backend manda available=false y de maxAmount el
      // tope teorico del producto (GetLoanLimits.ts:87). Ese numero no es un
      // monto aprobado, asi que pintarlo seria prometer un credito que nadie
      // ha concedido. Sin ninguno disponible, null: no se enseña cifra.
      .then((l) => {
        const topes = [l.limits.EXPRESS, l.limits.FLEX]
          .filter((p) => p.available)
          .map((p) => p.maxAmount)
        setAvailableAmount(topes.length ? Math.max(...topes) : null)
      })
      // Si falla se queda igual en null: mejor no decir nada que afirmar un
      // cero que el cliente leeria como «no tienes credito».
      .catch(() => {})
      .finally(() => setLimitsLoading(false))
  }, [loadMyLoans, loadNotifications])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  // El prestamo que manda en la pantalla es el mas reciente, no `activeLoan`:
  // ese filtra APPROVED/SIGNED/ACTIVE/OVERDUE y dejaria fuera justo las etapas
  // «en tramite» y «recien pagado».
  const currentLoan = loans[0] ?? null

  // El balance y el cronograma solo llegan con el detalle del prestamo.
  useEffect(() => {
    if (currentLoan) loadLoanDetails(currentLoan.id)
  }, [currentLoan, loadLoanDetails])

  const emailVerified = user?.emailVerified ?? false
  const hasLoan = loans.length > 0
  const completedSteps = [emailVerified, kycApproved, hasLoan].filter(Boolean).length

  const recentActivity = useMemo(() => loans.slice(0, 3), [loans])
  const stage = useMemo(() => loanStage(currentLoan), [currentLoan])

  const email = user?.email
  const onResendEmail = useCallback(async () => {
    if (!email) return
    setResendLoading(true)
    try {
      await authRepository.resendVerification(email)
      setResendSent(true)
    } catch {
      toast.error('No se pudo enviar el correo. Intenta de nuevo.')
    } finally {
      setResendLoading(false)
    }
  }, [email])

  return {
    user,
    loans,
    activeLoan,
    currentLoan,
    balance,
    installments,
    isLoading,
    kycLoading,
    availableAmount,
    limitsLoading,
    score,
    scoreLoading,
    unreadCount,
    kycApproved,
    emailVerified,
    hasLoan,
    loadFailed,
    onRetry: loadAll,
    completedSteps,
    allStepsComplete: emailVerified && kycApproved && hasLoan,
    activeStepId: (!emailVerified ? 'email' : !kycApproved ? 'kyc' : !hasLoan ? 'loan' : null) as
      'email' | 'kyc' | 'loan' | null,
    recentActivity,
    stage,
    resendLoading,
    resendSent,
    onResendEmail,
  }
}
