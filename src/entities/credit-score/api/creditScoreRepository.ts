import { apiClient } from '@/shared/api/client'
import type { CreditScore } from '../model/types'

export const creditScoreRepository = {
  /** Devuelve null si aun no hay evaluacion: el backend responde 404. */
  async getMine(): Promise<CreditScore | null> {
    try {
      const { data } = await apiClient.get('/scoring/me')
      return data.data as CreditScore
    } catch {
      return null
    }
  },
}
