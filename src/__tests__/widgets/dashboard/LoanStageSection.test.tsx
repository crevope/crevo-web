import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { Installment, Loan, LoanBalance } from '@/entities/loan'
import {
  LoanStageSection,
  type LoanStageSectionProps,
} from '@/widgets/dashboard/ui/LoanStageSection'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const loan: Loan = {
  id: 'l1',
  userId: 'u1',
  amount: 300,
  disbursementFee: 0,
  techFee: 0,
  maintenanceFee: 0,
  maintenanceFeeTotal: 0,
  igvAmount: 0,
  netDisbursed: 300,
  totalInterest: 55.5,
  totalAmount: 355.5,
  currency: 'PEN',
  termDays: 90,
  numInstallments: 3,
  installmentAmount: 118.5,
  interestRate: 0.8,
  tcea: 0.95,
  tier: 'FLEX',
  status: 'ACTIVE',
  restructureCount: 0,
  createdAt: '2026-11-20T00:00:00Z',
  updatedAt: '2026-12-20T00:00:00Z',
}

const balance: LoanBalance = {
  loanId: 'l1',
  totalAmount: 355.5,
  totalPaid: 118.5,
  remaining: 237,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: true,
  moraLevel: 1,
  moraAccrued: 4.7,
  collectionFeesAccrued: 0,
  daysOverdue: 1,
  amountToCatchUp: 123.2,
  paidOnTime: false,
}

const overdueInstallment: Installment = {
  id: 'i2',
  loanId: 'l1',
  installmentNumber: 2,
  dueDate: '2026-12-20T00:00:00Z',
  principal: 100,
  interest: 18.5,
  amount: 118.5,
  paidAmount: 0,
  status: 'OVERDUE',
}

const pendingInstallment: Installment = {
  ...overdueInstallment,
  dueDate: '2027-01-05T00:00:00Z',
  status: 'PENDING',
}

const base: LoanStageSectionProps = {
  stage: 'on-track',
  loan,
  balance: {
    ...balance,
    isOverdue: false,
    moraLevel: 0,
    moraAccrued: 0,
    daysOverdue: 0,
    amountToCatchUp: 0,
    paidOnTime: true,
  },
  installments: [pendingInstallment],
  isLoading: false,
  firstName: 'Ana',
  availableAmount: 500,
  limitsLoading: false,
  emailVerified: true,
  kycApproved: true,
  onVerifyEmail: vi.fn(),
}

// Un esqueleto como único hijo descarta cualquier etapa o importe inventado.
function expectOnlySkeleton(container: HTMLElement) {
  expect(container.children).toHaveLength(1)
  expect(container.firstElementChild).toHaveAttribute('data-slot', 'skeleton')
  expect(container.firstElementChild).toBeEmptyDOMElement()
}

function expectRates() {
  expect(screen.getByText('TEA')).toBeInTheDocument()
  expect(screen.getByText('80.00%')).toBeInTheDocument()
  expect(screen.getByText('TCEA')).toBeInTheDocument()
  expect(screen.getByText('95.00%')).toBeInTheDocument()
}

describe('LoanStageSection', () => {
  it('muestra solo el esqueleto mientras carga, antes de elegir una etapa', () => {
    const { container } = render(
      <LoanStageSection {...base} stage="no-loan" loan={null} isLoading />,
    )
    expectOnlySkeleton(container)
  })

  it('muestra StageNoLoan cuando la etapa es no-loan aunque exista un préstamo', () => {
    render(<LoanStageSection {...base} stage="no-loan" />)
    expect(screen.getByRole('heading', { name: 'Hola, Ana' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
  })

  it('muestra StageNoLoan si falta el préstamo aunque la etapa sea otra', () => {
    render(<LoanStageSection {...base} loan={null} />)
    expect(screen.getByRole('heading', { name: 'Hola, Ana' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
  })

  it('muestra StageInProgress sin exigir balance', () => {
    render(
      <LoanStageSection
        {...base}
        stage="in-progress"
        loan={{ ...loan, status: 'EVALUATING' }}
        balance={null}
        installments={[]}
      />,
    )
    expect(screen.getByRole('heading', { name: '¿Cómo va tu solicitud?' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
  })

  it('muestra StageFinished sin exigir balance', () => {
    render(
      <LoanStageSection
        {...base}
        stage="finished"
        loan={{ ...loan, status: 'PAID' }}
        balance={null}
        installments={[]}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Pagaste todo tu préstamo' })).toBeInTheDocument()
    expect(screen.getByText(/355[.,]50/)).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
  })

  it('muestra solo el esqueleto en on-track sin balance aunque haya una cuota pendiente', () => {
    const { container } = render(<LoanStageSection {...base} balance={null} />)
    expectOnlySkeleton(container)
  })

  it('muestra solo el esqueleto en overdue con balance pero sin cuotas', () => {
    const { container } = render(
      <LoanStageSection {...base} stage="overdue" balance={balance} installments={[]} />,
    )
    expectOnlySkeleton(container)
  })

  it('muestra StageOverdue y LoanRates con balance y una cuota OVERDUE', () => {
    render(
      <LoanStageSection
        {...base}
        stage="overdue"
        loan={{ ...loan, status: 'OVERDUE' }}
        balance={balance}
        installments={[overdueInstallment]}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Tienes una cuota vencida' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
    expectRates()
  })

  it('muestra StageOnTrack y LoanRates con balance y una cuota PENDING', () => {
    render(<LoanStageSection {...base} />)
    expect(screen.getByRole('heading', { name: 'Tu préstamo' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading')).toHaveLength(1)
    expectRates()
  })
})
