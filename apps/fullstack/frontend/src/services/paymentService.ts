import { PaymentRequest, PaymentResponse } from "../types"

// Configuração da base URL da API (mesmo IP usado no useAuth)
const BASE_URL = 'http://<IP_DO_WORKER_EC2>'

/**
 * Processa pagamento através da API
 * @param paymentData - Dados do pagamento
 * @returns Promise com a resposta do pagamento
 */
export const processPayment = async (paymentData: PaymentRequest): Promise<PaymentResponse> => {
  try {
    const response = await fetch(`/api/payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data: PaymentResponse = await response.json()
    return data
  } catch (error) {
    console.error('Erro ao processar pagamento:', error)
    return {
      success: false,
      message: 'Erro de conexão',
      error: error instanceof Error ? error.message : 'Erro desconhecido ao processar pagamento'
    }
  }
}
