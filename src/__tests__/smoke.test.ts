import { describe, it, expect } from 'vitest'

describe('runner de tests', () => {
  it('ejecuta y resuelve el alias @', async () => {
    const { formatCurrency } = await import('@/shared/lib/utils')
    expect(typeof formatCurrency).toBe('function')
  })
})
