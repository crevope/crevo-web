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
  /**
   * Fecha del último cambio de una cifra publicada, o `null` si ninguna
   * tiene fecha. Es lo que la página puede afirmar como vigencia.
   *
   * Opcional porque backend y web despliegan por separado: mientras el
   * backend no lo sirva, llega `undefined` y la página no afirma nada.
   * No confundir con `publishedAt`, que es la hora de la respuesta.
   */
  effectiveFrom?: string | null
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
