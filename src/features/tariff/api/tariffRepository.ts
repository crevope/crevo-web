import { apiClient } from '@/shared/api/client'

export type LoanProductType = 'EXPRESS' | 'FLEX' | 'PLUS'
export type PaymentFrequency = 'QUINCENAL' | 'MENSUAL'
export type ScoreTier = 'TIER_A' | 'TIER_B' | 'TIER_C' | 'TIER_D'

export interface TariffTierRate {
  tier: ScoreTier
  scoreRange: string
  tea: number
  teaPercent: number
}

export interface TariffProduct {
  type: LoanProductType
  displayName: string
  description: string
  minAmount: number
  maxAmount: number
  minInstallments: number
  maxInstallments: number
  allowedFrequencies: PaymentFrequency[]
  requiresPaidLoans: number
  rates: TariffTierRate[]
}

export interface TariffCollectionFee {
  level: number
  description: string
  triggerDays: number
  fee: number
}

export interface TariffEligibility {
  /** Edad mínima para pedir un préstamo, en años cumplidos */
  minimumAge: number
  /** Edad máxima, o `null` cuando no hay tope — hoy no lo hay */
  maximumAge: number | null
}

export interface PublicTariff {
  publishedAt: string
  bcrpMaxTea: number
  bcrpMaxTeaPercent: number
  bcrpMaxMoraAdditional: number
  bcrpMaxMoraAdditionalPercent: number
  igvRate: number
  igvRatePercent: number
  disbursementFeeRate: number
  disbursementFeeRatePercent: number
  techFeeRate: number
  techFeeRatePercent: number
  maintenanceFeeRate: number
  maintenanceFeeRatePercent: number
  /** Días desde el vencimiento antes de que empiece a correr la mora */
  moraGraceDays: number
  /**
   * Quién puede pedir. El sitio guardaba su propia copia de la edad mínima y
   * se desvió: los T&C y el FAQ decían «18 a 70» mientras el backend exigía 21
   * sin tope. Esto es ahora la única fuente para ese dato.
   */
  eligibility: TariffEligibility
  collectionFees: TariffCollectionFee[]
  products: TariffProduct[]
}

/**
 * Trae el tarifario público. Endpoint sin auth — apto para llamar desde
 * componentes de la landing antes del registro.
 */
export async function getPublicTariff(): Promise<PublicTariff> {
  const { data } = await apiClient.get('/tariff')
  return data.data
}
