import { describe, it, expect } from 'vitest'
import { dashboardTexts } from '@/widgets/dashboard'

describe('dashboardTexts', () => {
  it('tiene los cinco pasos del tramite en orden', () => {
    expect(dashboardTexts.inProgress.stepLabels).toHaveLength(5)
    expect(dashboardTexts.inProgress.stepLabels[0]).toBe('Enviaste tu solicitud')
    expect(dashboardTexts.inProgress.stepLabels[4]).toBe('Recibes tu dinero')
  })

  it('concuerda el singular y el plural de los dias que faltan', () => {
    expect(dashboardTexts.onTrack.dueIn(1)).toBe('Vence mañana')
    expect(dashboardTexts.onTrack.dueIn(15)).toBe('Faltan 15 días')
    expect(dashboardTexts.onTrack.dueIn(0)).toBe('Vence hoy')
  })

  it('concuerda el singular y el plural de los dias de mora', () => {
    expect(dashboardTexts.overdue.overdueSince(1)).toBe('Venció hace 1 día')
    expect(dashboardTexts.overdue.overdueSince(5)).toBe('Venció hace 5 días')
  })
})
