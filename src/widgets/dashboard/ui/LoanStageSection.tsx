'use client'
import { useRouter } from 'next/navigation'
import { Skeleton } from '@/shared/ui/skeleton'
import type { Installment, Loan, LoanBalance, LoanStage, LoanStatus } from '@/entities/loan'
import { StageNoLoan } from './StageNoLoan'
import { StageInProgress } from './StageInProgress'
import { StageOnTrack } from './StageOnTrack'
import { StageOverdue } from './StageOverdue'
import { StageFinished } from './StageFinished'
import { LoanRates } from './LoanRates'

export interface LoanStageSectionProps {
  stage: LoanStage
  loan: Loan | null
  balance: LoanBalance | null
  installments: Installment[]
  isLoading: boolean
  firstName: string
  availableAmount: number | null
  limitsLoading: boolean
  emailVerified: boolean
  kycApproved: boolean
  onVerifyEmail: () => void
}

/** Elige que etapa ve el cliente. Una sola a la vez: es la pieza central de la
 *  pantalla. Si el dato que una etapa necesita no ha llegado, no se inventa
 *  nada — se deja el esqueleto hasta que el backend responda. */
export function LoanStageSection({
  stage,
  loan,
  balance,
  installments,
  isLoading,
  firstName,
  availableAmount,
  limitsLoading,
  emailVerified,
  kycApproved,
  onVerifyEmail,
}: LoanStageSectionProps) {
  const router = useRouter()

  if (isLoading) return <Skeleton className="h-64 w-full rounded-lg" />

  if (stage === 'no-loan' || !loan) {
    return (
      <StageNoLoan
        firstName={firstName}
        availableAmount={availableAmount}
        limitsLoading={limitsLoading}
        emailVerified={emailVerified}
        kycVerified={kycApproved}
        onRequest={() => router.push('/request-loan')}
        onVerifyEmail={onVerifyEmail}
        onVerifyIdentity={() => router.push('/kyc')}
      />
    )
  }

  if (stage === 'in-progress') {
    return (
      <StageInProgress
        status={loan.status as LoanStatus}
        amount={loan.amount}
        requestedAt={loan.createdAt}
        onSign={() => router.push(`/loans/${loan.id}`)}
      />
    )
  }

  if (stage === 'finished') {
    return (
      <StageFinished
        totalPaid={balance?.totalPaid ?? loan.totalAmount}
        numInstallments={loan.numInstallments}
        paidOnTime={balance?.paidOnTime ?? false}
        availableAmount={availableAmount}
        onRequest={() => router.push('/request-loan')}
      />
    )
  }

  // Al dia y en mora necesitan el balance y el cronograma del backend.
  if (!balance) return <Skeleton className="h-64 w-full rounded-lg" />

  if (stage === 'overdue') {
    const overdue = installments.find((i) => i.status === 'OVERDUE') ?? installments[0]
    if (!overdue) return <Skeleton className="h-64 w-full rounded-lg" />
    return (
      <div className="space-y-4">
        <StageOverdue
          balance={balance}
          overdueInstallment={overdue}
          onPay={() => router.push(`/loans/${loan.id}/pay`)}
          onContactSupport={() => router.push('/support')}
        />
        <LoanRates loan={loan} />
      </div>
    )
  }

  const next = installments.find((i) => i.status === 'PENDING')
  if (!next) return <Skeleton className="h-64 w-full rounded-lg" />

  return (
    <div className="space-y-4">
      <StageOnTrack
        loanAmount={loan.amount}
        numInstallments={loan.numInstallments}
        balance={balance}
        nextInstallment={next}
        onPay={() => router.push(`/loans/${loan.id}/pay`)}
        onSeeSchedule={() => router.push(`/loans/${loan.id}`)}
      />
      <LoanRates loan={loan} />
    </div>
  )
}
