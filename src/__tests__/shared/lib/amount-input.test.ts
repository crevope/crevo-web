import { describe, it, expect } from 'vitest'
import { sanitizeAmountInput, parseAmountInput } from '@/shared/lib/amount-input'

describe('sanitizeAmountInput', () => {
  it('descarta el signo menos', () => {
    expect(sanitizeAmountInput('-50')).toBe('50')
    expect(sanitizeAmountInput('-')).toBe('')
  })

  it('deja un solo punto y dos decimales', () => {
    expect(sanitizeAmountInput('12.3.4')).toBe('12.34')
    expect(sanitizeAmountInput('12.345')).toBe('12.34')
  })

  it('quita letras y notación científica', () => {
    expect(sanitizeAmountInput('1e5')).toBe('15')
    expect(sanitizeAmountInput('50 soles')).toBe('50')
  })

  it('conserva lo que el usuario está escribiendo', () => {
    expect(sanitizeAmountInput('63.')).toBe('63.')
    expect(sanitizeAmountInput('63.08')).toBe('63.08')
  })
})

describe('parseAmountInput', () => {
  it('convierte a decimal para el backend', () => {
    expect(parseAmountInput('63.08')).toBe(63.08)
  })

  it('da cero ante un importe no utilizable', () => {
    expect(parseAmountInput('-50')).toBe(50)
    expect(parseAmountInput('')).toBe(0)
    expect(parseAmountInput('abc')).toBe(0)
    expect(parseAmountInput('0')).toBe(0)
  })
})
