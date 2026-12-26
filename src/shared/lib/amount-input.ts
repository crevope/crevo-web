/**
 * Entrada de importes en un campo de texto: el teclado numérico del navegador
 * admite signo y notación científica, asi que el valor se limpia aqui.
 */

/** Deja solo dígitos y un punto, con dos decimales como mucho. Sin signo. */
export function sanitizeAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, '')
  const [whole = '', ...rest] = cleaned.split('.')
  if (rest.length === 0) return whole
  return `${whole}.${rest.join('').slice(0, 2)}`
}

/** El número que viaja al backend. Cero cuando no hay un importe válido. */
export function parseAmountInput(raw: string): number {
  const value = Number.parseFloat(sanitizeAmountInput(raw))
  return Number.isFinite(value) && value > 0 ? value : 0
}
