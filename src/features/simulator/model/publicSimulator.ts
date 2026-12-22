import type { PaymentFrequency, SimulateParams } from '../api/simulatorRepository'

export const AMOUNT_STEP = 25

export const PRODUCT_CONFIG = {
  EXPRESS: {
    minAmount: 100,
    maxAmount: 500,
    minInstallments: 1,
    maxInstallments: 1,
    frequencies: ['QUINCENAL', 'MENSUAL'] as PaymentFrequency[],
    defaultInstallments: 1,
    defaultFrequency: 'MENSUAL' as PaymentFrequency,
    defaultAmount: 200,
  },
  FLEX: {
    minAmount: 100,
    maxAmount: 500,
    minInstallments: 2,
    maxInstallments: 6,
    frequencies: ['QUINCENAL', 'MENSUAL'] as PaymentFrequency[],
    defaultInstallments: 3,
    defaultFrequency: 'MENSUAL' as PaymentFrequency,
    defaultAmount: 300,
  },
  PLUS: {
    minAmount: 550,
    maxAmount: 2000,
    minInstallments: 7,
    maxInstallments: 12,
    frequencies: ['MENSUAL'] as PaymentFrequency[],
    defaultInstallments: 9,
    defaultFrequency: 'MENSUAL' as PaymentFrequency,
    defaultAmount: 1000,
  },
} as const

export const INITIAL_PARAMS: SimulateParams = {
  amount: PRODUCT_CONFIG.FLEX.defaultAmount,
  productType: 'FLEX',
  paymentFrequency: PRODUCT_CONFIG.FLEX.defaultFrequency,
  numInstallments: PRODUCT_CONFIG.FLEX.defaultInstallments,
}
