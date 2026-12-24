import { useState } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PaymentMethodPicker } from '@/features/request-loan/ui/PaymentMethodPicker'
import { DeclarePaymentStep } from '@/features/request-loan/ui/DeclarePaymentStep'
import {
  useCollectionAccounts,
  type SelectablePaymentMethod,
} from '@/features/request-loan/model/useCollectionAccounts'
import { PaymentStatusLabel } from '@/features/request-loan/ui/PaymentStatusLabel'
import type { CollectionAccount, Payment } from '@/entities/loan/model/types'
import { paymentDeclarationRepository } from '@/features/request-loan/api/paymentDeclarationRepository'

vi.mock('@/features/request-loan/api/paymentDeclarationRepository', () => ({
  paymentDeclarationRepository: { listCollectionAccounts: vi.fn(), declarePayment: vi.fn() },
}))
vi.mock('@/shared/api/catalogRepository', () => ({
  catalogRepository: { getBanks: vi.fn().mockResolvedValue([]) },
}))

const accounts: CollectionAccount[] = [
  {
    id: 'bank',
    bankId: 'BCP',
    accountType: 'BANK',
    holder: 'Empresa de prueba',
    accountNumber: '123456',
    cci: '12345678901234567890',
    currency: 'PEN',
  },
  ...(['YAPE', 'PLIN'] as const).map((bankId) => ({
    id: bankId,
    bankId,
    accountType: 'WALLET' as const,
    holder: 'Empresa de prueba',
    phone: '999999999',
    currency: 'PEN',
  })),
]
// Monta las piezas como la pantalla: el selector de medio y el paso de confirmación.
function PaymentHarness() {
  const { error, accountsFor, availableMethods } = useCollectionAccounts()
  const [method, setMethod] = useState<SelectablePaymentMethod>('CARD')
  return (
    <>
      <PaymentMethodPicker method={method} methods={availableMethods} onChange={setMethod} />
      {error && <p role="alert">{error}</p>}
      {method === 'CARD' ? (
        <span>Checkout actual</span>
      ) : (
        <DeclarePaymentStep
          loanId="loan"
          amount={63.08}
          method={method}
          accounts={accountsFor(method)}
          onDeclared={vi.fn()}
        />
      )}
    </>
  )
}

const mount = () => render(<PaymentHarness />)

// El calendario abre en el mes de hoy; hoy siempre existe y nunca es futuro.
const today = new Date()
const isoToday = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-')

describe('Medios de pago y declaración con comprobante', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(paymentDeclarationRepository.listCollectionAccounts).mockResolvedValue(accounts)
  })
  afterEach(cleanup)

  it('conserva tarjeta sin cuentas de recaudación', async () => {
    vi.mocked(paymentDeclarationRepository.listCollectionAccounts).mockResolvedValue([])
    mount()
    await waitFor(() =>
      expect(paymentDeclarationRepository.listCollectionAccounts).toHaveBeenCalled(),
    )
    expect(screen.getByText('Checkout actual')).toBeVisible()
    expect(screen.queryByRole('radio', { name: 'Transferencia' })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Yape' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Plin' })).not.toBeInTheDocument()
  })

  it('mantiene el checkout si falla la lectura de cuentas y muestra el error recibido', async () => {
    vi.mocked(paymentDeclarationRepository.listCollectionAccounts).mockRejectedValue(
      new Error('No se pudieron leer las cuentas'),
    )
    mount()
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron leer las cuentas')
    expect(screen.getByText('Checkout actual')).toBeVisible()
  })

  it.each(['Yape', 'Plin'])(
    'envía %s sin banco de origen, con archivo y el pendiente recibido',
    async (label) => {
      const result = {
        declarationId: 'declaration',
        status: 'PENDING' as const,
        amount: 63.08,
        operationDate: isoToday,
      }
      vi.mocked(paymentDeclarationRepository.declarePayment).mockResolvedValue(result)
      mount()
      const user = userEvent.setup()
      await user.click(await screen.findByRole('radio', { name: label }))
      expect(screen.getByText('999999999')).toBeVisible()
      expect(screen.queryByText('Banco de origen')).not.toBeInTheDocument()
      fireEvent.change(screen.getByLabelText('Número de operación'), {
        target: { value: 'REF-123' },
      })
      await user.click(screen.getByLabelText('Fecha de la operación'))
      const celda = await screen.findByRole('gridcell', { name: String(today.getDate()) })
      await user.click(celda.querySelector('button') ?? celda)
      const file = new File(['%PDF'], 'voucher.pdf', { type: 'application/pdf' })
      fireEvent.change(screen.getByLabelText(/Comprobante/), { target: { files: [file] } })
      fireEvent.click(screen.getByRole('button', { name: 'Enviar comprobante' }))
      await screen.findByText('En revisión')
      const body = vi.mocked(paymentDeclarationRepository.declarePayment).mock.calls[0][0]
      expect(body.get('amount')).toBe('63.08')
      expect(body.get('method')).toBe(label.toUpperCase())
      expect(body.has('sourceBank')).toBe(false)
      expect(body.get('reference')).toBe('REF-123')
      expect(body.get('voucher')).toBeInstanceOf(File)
      expect(body.get('operationDate')).toBe(isoToday)
      expect(screen.getByText(/El pago se aplica cuando se verifica/)).toBeVisible()
    },
    20000,
  )

  it('muestra CCI, cuenta, titular y banco de origen para transferencia; conserva errores del backend', async () => {
    vi.mocked(paymentDeclarationRepository.declarePayment).mockRejectedValue(
      new Error('Ya existe una declaración pendiente para este préstamo'),
    )
    mount()
    const user = userEvent.setup()
    await user.click(await screen.findByRole('radio', { name: 'Transferencia' }))
    expect(screen.getByText('12345678901234567890')).toBeVisible()
    expect(screen.getByText('123456')).toBeVisible()
    expect(screen.getByText('Empresa de prueba')).toBeVisible()
    expect(screen.getByText('Banco de origen')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Enviar comprobante' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya existe una declaración pendiente para este préstamo',
    )
  }, 20000)

  it('distingue una declaración rechazada y su motivo de un fallo de pasarela', () => {
    render(
      <PaymentStatusLabel
        payment={
          { status: 'REJECTED', rejectionReason: 'No se identifica la operación' } as Payment
        }
      />,
    )
    expect(screen.getByText('Rechazado')).toBeVisible()
    expect(screen.getByText('No se identifica la operación')).toBeVisible()
  })
})
