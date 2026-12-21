'use client'
import {
  DashboardHeader,
  OnboardingSteps,
  RecentActivity,
  LoanStageSection,
  useDashboard,
} from '@/widgets/dashboard'

export default function DashboardPage() {
  const d = useDashboard()

  return (
    <div className="space-y-8">
      <DashboardHeader unreadCount={d.unreadCount} firstName={d.user?.firstName ?? ''} />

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

      <RecentActivity recentActivity={d.recentActivity} isLoading={d.isLoading} />
    </div>
  )
}
