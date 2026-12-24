'use client'

import { useState } from 'react'
import type {
  CollectionAccount,
  DeclarablePaymentMethod,
  PaymentDeclaration,
  Payment,
} from '@/entities/loan/model/types'
import { formatDate } from '@/shared/lib/utils'
import { CollectionAccountCard } from './CollectionAccountCard'
import { DeclarePaymentForm } from './DeclarePaymentForm'

interface Props {
  loanId: string
  amount: number
  method: DeclarablePaymentMethod
  accounts: CollectionAccount[]
  pendingPayment?: Payment
  onDeclared: (declaration: PaymentDeclaration) => void
}

const TITLES: Record<DeclarablePaymentMethod, string> = {
  BANK_TRANSFER: 'Transfiere a una de estas cuentas',
  YAPE: 'Yapea a este número',
  PLIN: 'Plinea a este número',
}

export function DeclarePaymentStep({
  loanId,
  amount,
  method,
  accounts,
  pendingPayment,
  onDeclared,
}: Props) {
  const [declaration, setDeclaration] = useState<PaymentDeclaration | null>(null)
  const operationDate = declaration?.operationDate ?? pendingPayment?.paidAt

  if (operationDate) {
    return (
      <div
        role="status"
        className="p-4 rounded-lg border border-brand-border space-y-1 text-sm text-brand-primary dark:text-white"
      >
        <p className="font-semibold">En revisión</p>
        <p>Fecha de la operación: {formatDate(operationDate)}</p>
        <p className="text-brand-text-muted">
          El pago se aplica cuando se verifica. Se toma la fecha de tu operación.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-3">
        <p className="text-sm font-semibold text-brand-primary dark:text-white">{TITLES[method]}</p>
        {accounts.map((account) => (
          <CollectionAccountCard key={account.id} account={account} />
        ))}
      </div>
      <div className="space-y-3">
        <p className="text-sm font-semibold text-brand-primary dark:text-white">
          Luego envía tu comprobante
        </p>
        <DeclarePaymentForm
          key={method}
          loanId={loanId}
          amount={amount}
          method={method}
          onDeclared={(result) => {
            setDeclaration(result)
            onDeclared(result)
          }}
        />
      </div>
    </div>
  )
}
