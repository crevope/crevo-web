'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useAuthStore, authRepository } from '@/features/auth'
import { useLoanStore } from '@/features/request-loan'
import { useNotificationStore } from '@/features/notifications'
import { kycRepository } from '@/features/upload-kyc'
import { loanStage } from '@/entities/loan'

/** Todo lo que el dashboard necesita saber, en un sitio: la pagina solo compone. */
export function useDashboard() {
  const { user } = useAuthStore()
  const { loans, activeLoan, balance, installments, isLoading, loadMyLoans, loadLoanDetails } =
    useLoanStore()
  const { unreadCount, load: loadNotifications } = useNotificationStore()
  const [kycApproved, setKycApproved] = useState(false)
  const [kycLoading, setKycLoading] = useState(true)
  const [resendLoading, setResendLoading] = useState(false)
  const [resendSent, setResendSent] = useState(false)

  useEffect(() => {
    loadMyLoans()
    loadNotifications()
    kycRepository
      .getStatus()
      .then((s) => setKycApproved(s.isIdentityVerified))
      .catch(() => {})
      .finally(() => setKycLoading(false))
  }, [loadMyLoans, loadNotifications])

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
    unreadCount,
    kycApproved,
    emailVerified,
    hasLoan,
    completedSteps,
    allStepsComplete: emailVerified && kycApproved && hasLoan,
    activeStepId: (!emailVerified ? 'email' : !kycApproved ? 'kyc' : !hasLoan ? 'loan' : null) as
      | 'email'
      | 'kyc'
      | 'loan'
      | null,
    recentActivity,
    stage,
    resendLoading,
    resendSent,
    onResendEmail,
  }
}
