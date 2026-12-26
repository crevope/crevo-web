export interface Loan {
  id: string
  userId: string
  amount: number
  // ── Comisiones ─────────────────────────────────────────────────────────────
  disbursementFee: number // comisión de desembolso — se descuenta del monto recibido
  techFee: number // comisión de tecnología — ítem separado
  maintenanceFee: number // comisión de mantenimiento por cuota
  maintenanceFeeTotal: number // maintenanceFee × numInstallments
  igvAmount: number // IGV 18% sobre comisiones
  netDisbursed: number // monto que recibe el cliente (amount - disbursementFee)
  // ── Totales ────────────────────────────────────────────────────────────────
  totalInterest: number
  totalAmount: number
  currency: string
  // ── Producto ───────────────────────────────────────────────────────────────
  termDays: number
  numInstallments: number
  installmentAmount: number
  interestRate: number
  tcea: number
  tier: string
  status: LoanStatus
  restructureCount: number
  dueDate?: string
  contractUrl?: string
  summaryUrl?: string
  scheduleUrl?: string
  rejectionReason?: string
  /** Instante de la firma del contrato. Puede faltar en préstamos
   *  históricos sin PDF firmado en storage. NO usar updatedAt: se mueve
   *  con cualquier escritura y hacía que el contrato cambiara de fecha. */
  signedAt?: string
  disbursedAt?: string
  createdAt: string
  updatedAt: string
}

export type LoanStatus =
  | 'PENDING'
  | 'EVALUATING'
  | 'APPROVED'
  | 'REJECTED'
  | 'SIGNED'
  | 'DISBURSED'
  | 'ACTIVE'
  | 'OVERDUE'
  | 'PAID'
  | 'CANCELLED'

/** Lo que devuelve GET /loans/:id/details: la pantalla entera de un golpe. */
export interface LoanDetails {
  loan: Loan
  balance: LoanBalance
  payments: Payment[]
  installments: Installment[]
}

/** La cuota que toca pagar ahora, tal como la resuelve el backend. */
export interface CurrentInstallment {
  installmentNumber: number
  dueDate: string
  /** Valor de la cuota. */
  amount: number
  /** Lo ya abonado a esta cuota. */
  paidAmount: number
  /** Lo que queda por pagar: es la cifra que se cobra. */
  pendingAmount: number
  isOverdue: boolean
}

export interface LoanBalance {
  loanId: string
  totalAmount: number
  totalPaid: number
  remaining: number
  isFullyPaid: boolean
  currency: string
  dueDate?: string
  isOverdue: boolean
  moraLevel: number
  moraAccrued: number
  collectionFeesAccrued: number
  daysOverdue: number
  /** Lo que el cliente debe pagar para ponerse al dia: cuotas vencidas sin
   *  pagar, mas mora y cobranza. Lo calcula el backend a proposito — el
   *  portal no suma importes que luego se cobran. */
  amountToCatchUp: number
  /** Ninguna cuota se pago tarde y ninguna esta vencida ahora. */
  paidOnTime: boolean
  /** Ausente si el prestamo no tiene cuotas o ya esta pagado. */
  currentInstallment?: CurrentInstallment
}

export type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'FAILED' | 'REJECTED'

export type DeclarablePaymentMethod = 'BANK_TRANSFER' | 'YAPE' | 'PLIN'

export interface CollectionAccount {
  id: string
  bankId: string
  accountType: 'BANK' | 'WALLET'
  holder: string
  accountNumber?: string | null
  cci?: string | null
  phone?: string | null
  currency: string
}

export interface PaymentDeclaration {
  declarationId: string
  status: 'PENDING'
  amount: number
  operationDate: string
}

export interface Payment {
  id: string
  loanId: string
  amount: number
  currency: string
  method: string
  status: PaymentStatus
  reference?: string
  paidAt: string
  origin?: 'CLIENT_DECLARED' | 'BACK_OFFICE' | 'GATEWAY'
  declaredAt?: string
  rejectionReason?: string
}

export type InstallmentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'RESTRUCTURED'

export interface Installment {
  id: string
  loanId: string
  installmentNumber: number
  dueDate: string
  principal: number
  interest: number
  amount: number
  paidAmount: number
  status: InstallmentStatus
  paymentId?: string // ID del pago que cubrió esta cuota (disponible si status === 'PAID')
}

export interface ProductLimitInfo {
  minAmount: number
  maxAmount: number
  available: boolean
  requiredPaidLoans?: number
}

export interface LoanLimits {
  tier: string | null
  score: number | null
  paidLoansCount: number
  limits: {
    EXPRESS: ProductLimitInfo
    FLEX: ProductLimitInfo
    PLUS: ProductLimitInfo
  }
}

export interface EarlyPayoffQuote {
  loanId: string
  // Desglose
  outstandingPrincipal: number
  accruedInterest: number
  accruedMaintenanceFee: number
  moraAccrued: number
  collectionFeesAccrued: number
  daysElapsed: number
  // Totales
  payoffAmount: number
  interestSaved: number
  originalTotal: number
  currency: string
  installmentsRemaining: number
}
