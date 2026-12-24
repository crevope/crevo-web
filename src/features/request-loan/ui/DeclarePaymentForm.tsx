'use client'

import { useEffect, useState, type FormEvent } from 'react'
import type { DeclarablePaymentMethod, PaymentDeclaration } from '@/entities/loan/model/types'
import { catalogRepository, type BankEntry } from '@/shared/api/catalogRepository'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { FileInput } from '@/shared/ui/file-input'
import { DatePicker } from '@/shared/ui/date-picker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { paymentDeclarationRepository } from '../api/paymentDeclarationRepository'
import { formatCurrency } from '@/shared/lib/utils'

interface Props {
  loanId: string
  amount: number
  method: DeclarablePaymentMethod
  onDeclared: (declaration: PaymentDeclaration) => void
}

export function DeclarePaymentForm({ loanId, amount, method, onDeclared }: Props) {
  const [banks, setBanks] = useState<BankEntry[]>([])
  const [sourceBank, setSourceBank] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (method !== 'BANK_TRANSFER') return
    let active = true
    catalogRepository
      .getBanks()
      .then((data) => {
        if (active) setBanks(data)
      })
      .catch((err: Error) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [method])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set('loanId', loanId)
    formData.set('amount', String(amount))
    formData.set('method', method)
    if (method === 'BANK_TRANSFER') formData.set('sourceBank', sourceBank ?? '')
    setSubmitting(true)
    setError('')
    try {
      onDeclared(await paymentDeclarationRepository.declarePayment(formData))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-3">
      <p className="text-sm text-brand-primary dark:text-white">
        Monto a declarar: {formatCurrency(amount)}
      </p>
      {method === 'BANK_TRANSFER' && (
        <div className="space-y-1">
          <label id="source-bank-label" className="text-sm text-brand-primary dark:text-white">
            Banco de origen
          </label>
          <Select value={sourceBank} onValueChange={setSourceBank}>
            <SelectTrigger aria-labelledby="source-bank-label" className="w-full cursor-pointer">
              <SelectValue>
                {banks.find((bank) => bank.id === sourceBank)?.name ?? 'Elige tu banco'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {banks.map((bank) => (
                <SelectItem key={bank.id} value={bank.id} className="cursor-pointer">
                  {bank.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <label className="block text-sm text-brand-primary dark:text-white space-y-1">
        <span>Número de operación</span>
        <Input name="reference" />
      </label>
      <div className="block text-sm text-brand-primary dark:text-white space-y-1">
        <label htmlFor="operation-date">Fecha de la operación</label>
        {/* No se puede haber transferido mañana: el calendario corta en hoy. */}
        <DatePicker id="operation-date" name="operationDate" disabled={{ after: new Date() }} />
      </div>
      <div className="block text-sm text-brand-primary dark:text-white space-y-1">
        {/* El label apunta al input por id: envolverlo abriria el dialogo dos veces. */}
        <label htmlFor="voucher">Comprobante (JPG, PNG o PDF, hasta 5 MB)</label>
        <FileInput
          id="voucher"
          label="Elegir archivo"
          name="voucher"
          accept="image/jpeg,image/png,application/pdf"
        />
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        El pago se aplica cuando se verifica. Se toma la fecha de tu operación.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <Button type="submit" disabled={submitting} className="w-full cursor-pointer">
        {submitting ? 'Enviando…' : 'Enviar comprobante'}
      </Button>
    </form>
  )
}
