import type { LoanProductType, PaymentFrequency } from '../api/simulatorRepository'

/**
 * Los plazos y el punto de partida del simulador del héroe.
 *
 * Viven fuera del componente a propósito. `HeroSimulator` es
 * `'use client'`, y lo que se exporta de un módulo cliente le llega al
 * servidor como una referencia, no como el valor: la portada importaba de
 * ahí los parámetros iniciales, le llegaba `undefined` y pedía al backend
 * una simulación sin cuerpo. Un módulo normal lo pueden leer los dos
 * lados.
 */

/** 1 cuota es Express; 3 y 6, Flex. Son los productos reales del backend. */
export const PLAZOS: { cuotas: number; producto: LoanProductType }[] = [
  { cuotas: 1, producto: 'EXPRESS' },
  { cuotas: 3, producto: 'FLEX' },
  { cuotas: 6, producto: 'FLEX' },
]

export const MONTO_INICIAL = 300
/** PLAZOS[1]: 3 cuotas, FLEX. */
export const PLAZO_INICIAL = 1
export const FRECUENCIA_INICIAL: PaymentFrequency = 'MENSUAL'

/**
 * Con qué arranca el simulador, para que la portada pida esa misma
 * simulación en el servidor y la entregue ya hecha.
 *
 * Tiene que coincidir con el estado inicial del componente: si se
 * separan, el primer render pintaría unas cifras y el cliente las
 * cambiaría sin que nadie haya tocado nada.
 */
export const PARAMS_INICIALES = {
  amount: MONTO_INICIAL,
  productType: PLAZOS[PLAZO_INICIAL].producto,
  paymentFrequency: FRECUENCIA_INICIAL,
  numInstallments: PLAZOS[PLAZO_INICIAL].cuotas,
}
