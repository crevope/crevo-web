'use client'

import { useEffect, useState, type ReactNode } from 'react'
import type {
  CollectionAccount,
  DeclarablePaymentMethod,
  PaymentDeclaration,
} from '@/entities/loan/model/types'
import { Button } from '@/shared/ui/button'
import { paymentDeclarationRepository } from '../api/paymentDeclarationRepository'
import { CollectionAccountCard } from './CollectionAccountCard'
import { DeclarePaymentForm } from './DeclarePaymentForm'

const methods = [
  { id: 'CARD', label: 'Tarjeta' },
  { id: 'BANK_TRANSFER', label: 'Transferencia' },
  { id: 'YAPE', label: 'Yape' },
  { id: 'PLIN', label: 'Plin' },
] as const

interface Props {
  loanId: string
  amount: number
  children: ReactNode
  onDeclared: (declaration: PaymentDeclaration) => void
}

export function PaymentMethodSelector({ loanId, amount, children, onDeclared }: Props) {
  const [accounts, setAccounts] = useState<CollectionAccount[]>([])
  const [method, setMethod] = useState<'CARD' | DeclarablePaymentMethod>('CARD')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    paymentDeclarationRepository
      .listCollectionAccounts()
      .then((data) => {
        if (active) setAccounts(data)
      })
      .catch((err: Error) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  const accountsFor = (id: string) =>
    accounts.filter((account) =>
      id === 'BANK_TRANSFER'
        ? account.accountType === 'BANK'
        : account.accountType === 'WALLET' && account.bankId === id,
    )

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-brand-primary dark:text-white">Medio de pago</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Medio de pago">
        {methods
          .filter(({ id }) => id === 'CARD' || accountsFor(id).length > 0)
          .map(({ id, label }) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={method === id ? 'default' : 'outline'}
              aria-pressed={method === id}
              className="cursor-pointer"
              onClick={() => setMethod(id)}
            >
              {label}
            </Button>
          ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {method === 'CARD' ? (
        children
      ) : (
        <div className="space-y-3">
          {accountsFor(method).map((account) => (
            <CollectionAccountCard key={account.id} account={account} />
          ))}
          <DeclarePaymentForm
            key={method}
            loanId={loanId}
            amount={amount}
            method={method}
            onDeclared={onDeclared}
          />
        </div>
      )}
    </div>
  )
}
