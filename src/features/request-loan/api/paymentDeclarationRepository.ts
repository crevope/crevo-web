import { apiClient } from '@/shared/api/client'
import type { CollectionAccount, PaymentDeclaration } from '@/entities/loan/model/types'

export const paymentDeclarationRepository = {
  async listCollectionAccounts(): Promise<CollectionAccount[]> {
    const { data } = await apiClient.get('/payments/collection-accounts')
    return data.data
  },
  async declarePayment(formData: FormData): Promise<PaymentDeclaration> {
    const { data } = await apiClient.post('/payments/declarations', formData, {
      headers: { 'Content-Type': undefined },
    })
    return data.data
  },
}
