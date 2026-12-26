'use client'

import { useEffect, useState } from 'react'
import type { CollectionAccount, DeclarablePaymentMethod } from '@/entities/loan/model/types'
import { paymentDeclarationRepository } from '../api/paymentDeclarationRepository'

export type SelectablePaymentMethod = 'CARD' | DeclarablePaymentMethod

export const PAYMENT_METHODS = [
  { id: 'CARD', label: 'Tarjeta' },
  { id: 'BANK_TRANSFER', label: 'Transferencia' },
  { id: 'YAPE', label: 'Yape' },
  { id: 'PLIN', label: 'Plin' },
] as const satisfies ReadonlyArray<{ id: SelectablePaymentMethod; label: string }>

// Carga una sola vez las cuentas de recaudación y las comparte entre el selector
// y el paso de confirmación, que viven en columnas distintas de la pantalla.
export function useCollectionAccounts() {
  const [accounts, setAccounts] = useState<CollectionAccount[]>([])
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

  const accountsFor = (method: SelectablePaymentMethod) =>
    accounts.filter((account) =>
      method === 'BANK_TRANSFER'
        ? account.accountType === 'BANK'
        : account.accountType === 'WALLET' && account.bankId === method,
    )

  // Un medio declarable solo se ofrece si hay una cuenta activa que lo respalde.
  const availableMethods = PAYMENT_METHODS.filter(
    ({ id }) => id === 'CARD' || accountsFor(id).length > 0,
  )

  return { accounts, error, accountsFor, availableMethods }
}
