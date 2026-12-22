'use client'
import {
  DashboardHeader,
  DashboardLoadError,
  OnboardingSteps,
  CreditHealthCard,
  NextCreditCard,
  CrevoHistoryCard,
  RecentActivity,
  LoanStageSection,
  useDashboard,
} from '@/widgets/dashboard'

export default function DashboardPage() {
  const d = useDashboard()

  return (
    <div className="space-y-8">
      <DashboardHeader unreadCount={d.unreadCount} firstName={d.user?.firstName ?? ''} />

      {/* Si no pudimos leer la cuenta, se dice; no se dibuja un cliente nuevo. */}
      {d.loadFailed ? (
        <DashboardLoadError onRetry={d.onRetry} />
      ) : (
        <>
          <OnboardingSteps
            isLoading={d.isLoading}
            kycLoading={d.kycLoading}
            emailVerified={d.emailVerified}
            kycApproved={d.kycApproved}
            hasLoan={d.hasLoan}
            completedSteps={d.completedSteps}
            allStepsComplete={d.allStepsComplete}
            activeStepId={d.activeStepId}
            resendLoading={d.resendLoading}
            resendSent={d.resendSent}
            onResendEmail={d.onResendEmail}
          />

          <LoanStageSection
            stage={d.stage}
            loan={d.currentLoan}
            balance={d.balance}
            installments={d.installments}
            isLoading={d.isLoading}
            availableAmount={d.availableAmount}
            limitsLoading={d.limitsLoading}
            emailVerified={d.emailVerified}
            kycApproved={d.kycApproved}
            onVerifyEmail={d.onResendEmail}
          />

          {/* Tres lecturas de la propia cuenta: que puede pedir, como va su
          historial y que lo sostiene. Cada una se calla sola si todavia no
          tiene datos que contar. */}
          <div className="grid gap-6 lg:grid-cols-3">
            <NextCreditCard
              availableAmount={d.availableAmount}
              isLoading={d.limitsLoading}
              hasOpenLoan={d.hasLoan}
            />
            <CreditHealthCard score={d.score} isLoading={d.scoreLoading} delayMs={90} />
            <CrevoHistoryCard loans={d.loans} isLoading={d.isLoading} delayMs={180} />
          </div>

          <RecentActivity recentActivity={d.recentActivity} isLoading={d.isLoading} />
        </>
      )}
    </div>
  )
}
