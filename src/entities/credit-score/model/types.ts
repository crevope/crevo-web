/** Lo que devuelve GET /scoring/me. */
export interface CreditScore {
  internalScore: number
  riskLevel: string
  isEligibleForAutoApproval: boolean
  /** Lo que suma y resta, ya redactado por el backend. */
  factors?: string[]
  paidLoansCount?: number
  evaluatedAt?: string
}

/** El maximo de la escala interna. */
export const SCORE_MAX = 999

/**
 * El nivel de riesgo es vocabulario de analista: decirle «riesgo alto» a
 * quien acaba de recibir su prestamo no le dice que hacer y si invita a
 * reclamar. Al cliente se le nombra donde esta su historial, no como se le
 * clasifica por dentro.
 */
const HEALTH_LABELS: Record<string, string> = {
  LOW: 'Excelente',
  MEDIUM: 'Buena',
  HIGH: 'En construcción',
  VERY_HIGH: 'Empezando',
}

export function healthLabel(riskLevel: string): string {
  return HEALTH_LABELS[riskLevel] ?? 'En construcción'
}
