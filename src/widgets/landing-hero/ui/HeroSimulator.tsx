import type { SimulationResult } from '@/features/simulator/api/simulatorRepository'
import { LoanSimulator } from '@/features/simulator/ui/LoanSimulator'

interface Props {
  inicial: SimulationResult | null
}

export function HeroSimulator({ inicial }: Readonly<Props>) {
  return <LoanSimulator variant="compact" initialResult={inicial} />
}
