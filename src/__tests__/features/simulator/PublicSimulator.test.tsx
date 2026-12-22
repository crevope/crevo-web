import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LoanSimulator } from '@/features/simulator/ui/LoanSimulator'
import { HeroSimulator } from '@/widgets/landing-hero/ui/HeroSimulator'
import { INITIAL_PARAMS } from '@/features/simulator/model/publicSimulator'
import {
  simulate,
  downloadSummary,
  type SimulationResult,
} from '@/features/simulator/api/simulatorRepository'

vi.mock('@/features/simulator/api/simulatorRepository', () => ({
  simulate: vi.fn(),
  downloadSummary: vi.fn(),
}))
vi.mock('next-themes', () => ({ useTheme: () => ({ resolvedTheme: 'light' }) }))

const result: SimulationResult = {
  amount: 300,
  scoreTier: 'TIER_A',
  tea: 0.95,
  teaPercent: 95,
  tcea: 4.1795,
  tceaPercent: 417.95,
  disbursementFee: 12,
  techFee: 9,
  maintenanceFee: 6,
  maintenanceFeeTotal: 18,
  igvAmount: 7.02,
  netDisbursed: 288,
  numInstallments: 3,
  periodDays: 30,
  termDays: 90,
  installmentAmount: 123,
  totalInterest: 34.97,
  totalAmount: 368.99,
  schedule: [],
}
const presentations = [
  { name: 'portada', render: () => render(<HeroSimulator inicial={null} />) },
  { name: 'pantalla completa', render: () => render(<LoanSimulator />) },
]
async function calculate() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(700)
  })
}
beforeEach(() => {
  vi.useFakeTimers()
  vi.mocked(simulate).mockReset().mockResolvedValue(result)
  vi.mocked(downloadSummary).mockReset().mockResolvedValue(undefined)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('simulación pública única', () => {
  it('ambas presentaciones usan los mismos defaults anónimos', async () => {
    for (const presentation of presentations) {
      presentation.render()
      await calculate()
      expect(simulate).toHaveBeenLastCalledWith(INITIAL_PARAMS, { anonymous: true })
      expect(screen.getByText('S/ 368.99')).toBeInTheDocument()
      cleanup()
    }
    expect(simulate).toHaveBeenCalledTimes(2)
  }, 30_000)
  it.each([
    { product: 'Express', productType: 'EXPRESS', amount: 350, numInstallments: 1 },
    { product: 'Flex', productType: 'FLEX', amount: 400, numInstallments: 3 },
  ])(
    'ambas piden lo mismo para $product con un monto elegido',
    async ({ product, productType, amount, numInstallments }) => {
      for (const presentation of presentations) {
        presentation.render()
        fireEvent.click(screen.getByRole('button', { name: product }))
        fireEvent.change(screen.getByRole('slider'), { target: { value: String(amount) } })
        await calculate()
        expect(simulate).toHaveBeenLastCalledWith(
          { amount, productType, numInstallments, paymentFrequency: 'MENSUAL' },
          { anonymous: true },
        )
        cleanup()
      }
      expect(simulate).toHaveBeenCalledTimes(2)
    },
    30_000,
  )
  it('reutiliza el resultado inicial y conserva las cifras mientras recalcula', async () => {
    render(<HeroSimulator inicial={result} />)
    expect(screen.getByText('S/ 368.99')).toBeInTheDocument()
    await calculate()
    expect(simulate).not.toHaveBeenCalled()
    fireEvent.change(screen.getByRole('slider'), { target: { value: '350' } })
    // Las cifras anteriores siguen en pantalla hasta que llega el calculo
    // nuevo: retirarlas hacia desaparecer y reaparecer la tabla entera en
    // cada tiron del deslizador. `aria-busy` es lo que avisa de la espera.
    expect(screen.getByText('S/ 368.99')).toBeInTheDocument()
    await calculate()
    expect(simulate).toHaveBeenLastCalledWith(
      { ...INITIAL_PARAMS, amount: 350 },
      { anonymous: true },
    )
  })
  describe.each(presentations)('$name', (presentation) => {
    it('ajusta las cuotas al producto y solo ofrece plazos válidos', async () => {
      presentation.render()
      expect(screen.queryByRole('button', { name: 'Plus' })).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: '6 cuotas' }))
      fireEvent.click(screen.getByRole('button', { name: 'Express' }))
      expect(screen.getByRole('button', { name: '1 cuota' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(screen.queryByRole('button', { name: '6 cuotas' })).not.toBeInTheDocument()
      await calculate()
      expect(simulate).toHaveBeenLastCalledWith(
        { ...INITIAL_PARAMS, productType: 'EXPRESS', numInstallments: 1 },
        { anonymous: true },
      )
      fireEvent.click(screen.getByRole('button', { name: 'Flex' }))
      expect(screen.getByRole('button', { name: '3 cuotas' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      fireEvent.click(screen.getByRole('button', { name: '6 cuotas' }))
      fireEvent.click(screen.getByRole('button', { name: 'Quincenal' }))
      await calculate()
      expect(simulate).toHaveBeenLastCalledWith(
        { ...INITIAL_PARAMS, numInstallments: 6, paymentFrequency: 'QUINCENAL' },
        { anonymous: true },
      )
    })
    it('muestra el error y permite reintentar', async () => {
      vi.mocked(simulate).mockRejectedValueOnce(new Error('Servicio no disponible'))
      presentation.render()
      await calculate()
      expect(screen.getByRole('alert')).toHaveTextContent('Servicio no disponible')
      fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
      await calculate()
      expect(simulate).toHaveBeenCalledTimes(2)
      expect(screen.getByText('S/ 368.99')).toBeInTheDocument()
    })
    it('descarga el PDF con la misma entrada que el cálculo', async () => {
      presentation.render()
      const download = screen.getByRole('button', { name: /Descargar Hoja Resumen/ })
      expect(download).toBeDisabled()
      await calculate()
      fireEvent.click(download)
      await act(async () => {})
      expect(downloadSummary).toHaveBeenCalledWith(INITIAL_PARAMS)
      fireEvent.change(screen.getByRole('slider'), { target: { value: '350' } })
      expect(download).toBeDisabled()
    })
    it('ignora una respuesta antigua que llega después de cambiar el monto', async () => {
      let resolveOld!: (value: SimulationResult) => void
      vi.mocked(simulate).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveOld = resolve
          }),
      )
      presentation.render()
      await calculate()
      fireEvent.change(screen.getByRole('slider'), { target: { value: '350' } })
      vi.mocked(simulate).mockResolvedValueOnce({ ...result, totalAmount: 420 })
      await calculate()
      await act(async () => {
        resolveOld(result)
      })
      expect(screen.getByText('S/ 420.00')).toBeInTheDocument()
      expect(screen.queryByText('S/ 368.99')).not.toBeInTheDocument()
    })
  })
})
