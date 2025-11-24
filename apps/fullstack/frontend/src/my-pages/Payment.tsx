"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { listCartByUser } from "../../lib/cartApi"
import { processPayment } from "../services/paymentService"
import { PaymentRequest } from "../types"


/**
 * Página de pagamento com métodos cartão e PIX e validações básicas.
 *
 * @public
 */
export const Payment = () => {
  const router = useRouter()
  const userId = "1" // ajuste conforme necessário, ou pegue do contexto/autenticação
  const [cartItems, setCartItems] = useState<any[]>([])
  const [selectedPayment, setSelectedPayment] = useState<string>("")
  const [pixCode] = useState("654984984848.651.894.891.564894.BB.Gov.8hayyYYdua.BCentral")
  const [formData, setFormData] = useState({
    cardName: "",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    cvc: ""
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [installmentCount, setInstallmentCount] = useState<number>(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const maxInstallments = 6

  const fetchCart = async () => {
    try {
      const data = await listCartByUser(userId)
      setCartItems(data.data || [])
    } catch (err) {
      console.error("Erro ao buscar carrinho:", err)
    }
  }

  useEffect(() => {
    fetchCart()
  }, [])

  const getSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.ticketPrice * item.quantity, 0)
  }

  const getTax = () => {
    return getSubtotal() * 0.25 // 25% tax
  }

  const getTotal = () => {
    return getSubtotal() + getTax()
  }

  const handlePaymentSelect = (method: string) => {
    setSelectedPayment(method)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }))
  }

  const handleCopyPixCode = () => {
    navigator.clipboard.writeText(pixCode)
    alert("Código PIX copiado!")
  }

  const handleFinalize = async () => {
    // Reset error state
    setPaymentError(null)
    
    if (!acceptTerms) {
      setPaymentError("Por favor, aceite os termos de uso")
      return
    }
    if (!selectedPayment) {
      setPaymentError("Selecione uma forma de pagamento")
      return
    }
    
    // Para PIX, também usar a API real
    if (selectedPayment === "pix") {
      setIsProcessing(true)
      
      try {
        // Dados do PIX para a API (usando dados fictícios mas estrutura real)
        const pixData: PaymentRequest = {
          amount: getTotal(),
          cardNumber: "PIX_PAYMENT", // Identificador especial para PIX
          cardHolder: "PAGAMENTO_PIX",
          expiryDate: "PIX",
          cvv: "PIX"
        }

        const response = await processPayment(pixData)
        
        if (response.success) {
          alert(`✅ Pagamento PIX confirmado com sucesso!\n${response.message}\n Valor: R$ ${getTotal().toFixed(2)}\n Tempo de processamento: ${response.processingTime}\n ${new Date(response.timestamp || new Date()).toLocaleString('pt-BR')}`)
          router.push("/")
        } else {
          setPaymentError(`❌ ${response.error || response.message || "Pagamento PIX não foi confirmado. Tente novamente."}`)
        }
      } catch (error) {
        setPaymentError("Erro de conexão ao verificar pagamento PIX. Verifique sua internet e tente novamente.")
      } finally {
        setIsProcessing(false)
      }
      return
    }
    
    // Validações para cartão
    if ((selectedPayment === "visa" || selectedPayment === "mastercard")) {
      if (!formData.cardName || !formData.cardNumber || !formData.cvc || !formData.expiryMonth || !formData.expiryYear) {
        setPaymentError("Por favor, preencha todos os dados do cartão")
        return
      }
      
      // Validações básicas
      if (formData.cardNumber.length < 16) {
        setPaymentError("Número do cartão deve ter pelo menos 16 dígitos")
        return
      }
      
      if (formData.cvc.length < 3) {
        setPaymentError("CVC deve ter pelo menos 3 dígitos")
        return
      }

      // Processar pagamento via API
      setIsProcessing(true)
      
      try {
        const paymentData: PaymentRequest = {
          amount: getTotal(),
          cardNumber: formData.cardNumber,
          cardHolder: formData.cardName,
          expiryDate: `${formData.expiryMonth}/${formData.expiryYear}`,
          cvv: formData.cvc
        }

        const response = await processPayment(paymentData)
        
        if (response.success) {
          alert(`Pagamento aprovado! ${response.message}\nTempo de processamento: ${response.processingTime}`)
          router.push("/")
        } else {
          setPaymentError(response.error || response.message || "Erro ao processar pagamento. Tente novamente.")
        }
      } catch (error) {
        setPaymentError("Erro de conexão. Verifique sua internet e tente novamente.")
      } finally {
        setIsProcessing(false)
      }
    }
  }

  return (
    <div className="payment-page">
      <div className="payment-container">
        <div className="payment-content">
          <div className="payment-methods-section">
            <h2>Forma de pagamento</h2>
            <div className="ticket-types">
              <div className={`ticket-type-item ${selectedPayment === "visa" ? "selected" : ""}`} onClick={() => setSelectedPayment("visa")}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img src="/visa.png" alt="Visa" className="brand-logo" />
                  <span>Visa</span>
                </div>
                <input type="radio" name="payment" checked={selectedPayment === "visa"} readOnly />
              </div>
              <div className={`ticket-type-item ${selectedPayment === "mastercard" ? "selected" : ""}`} onClick={() => setSelectedPayment("mastercard")}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img src="/mastercard.png" alt="MasterCard" className="brand-logo" />
                  <span>MasterCard</span>
                </div>
                <input type="radio" name="payment" checked={selectedPayment === "mastercard"} readOnly />
              </div>
              <div className={`ticket-type-item ${selectedPayment === "pix" ? "selected" : ""}`} onClick={() => handlePaymentSelect("pix") }>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img src="/pix.png" alt="Pix" className="brand-logo" />
                  <span>Pix</span>
                </div>
                <input type="radio" name="payment" checked={selectedPayment === "pix"} readOnly />
              </div>
            </div>

            {(selectedPayment === "visa" || selectedPayment === "mastercard") && (
              <div className="card-form">
                <div className="form-group">
                  <input
                    type="text"
                    name="cardName"
                    placeholder="Nome no cartão"
                    value={formData.cardName}
                    onChange={handleInputChange}
                    className="card-input"
                  />
                </div>

                <div className="form-group">
                  <input
                    type="text"
                    name="cardNumber"
                    placeholder="Número do cartão"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    className="card-input"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <input
                      type="text"
                      name="expiryMonth"
                      placeholder="Mês"
                      value={formData.expiryMonth}
                      onChange={handleInputChange}
                      className="card-input"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <input
                      type="text"
                      name="expiryYear"
                      placeholder="Ano"
                      value={formData.expiryYear}
                      onChange={handleInputChange}
                      className="card-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <input
                    type="text"
                    name="cvc"
                    placeholder="CVC"
                    value={formData.cvc}
                    onChange={handleInputChange}
                    className="card-input"
                  />
                  <small>3 ou 4 dígitos, geralmente no verso do cartão</small>
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', color: '#333', marginBottom: '0.5rem' }}>Parcelamento</label>
                  <select
                    value={installmentCount}
                    onChange={(e) => setInstallmentCount(Number(e.target.value))}
                    className="card-input"
                    style={{ backgroundColor: 'white', color: '#333' }}
                  >
                    {Array.from({ length: maxInstallments }).map((_, idx) => {
                      const n = idx + 1
                      const valorParcela = (getTotal() / n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                      return (
                        <option key={n} value={n}>{`${n}x de ${valorParcela} sem juros`}</option>
                      )
                    })}
                  </select>
                  <small>em até {maxInstallments}x sem juros</small>
                </div>
              </div>
            )}

            {selectedPayment === "pix" && (
              <div className="pix-section">
                <div className="pix-container">
                  <div className="pix-qr-section">
                    <div className="qr-code-placeholder">
                      <div className="qr-code"></div>
                    </div>
                    {!isProcessing ? (
                      <>
                        <p className="pix-instructions">
                          📱 Escaneie o QR Code ou copie o código abaixo, cole em seu banco
                        </p>
                        <div className="pix-code-container">
                          <input type="text" value={pixCode} readOnly className="pix-code-input" />
                          <button className="copy-btn" onClick={handleCopyPixCode}>
                            <div className="copy-icon">
                              <div className="copy-square"></div>
                              <div className="copy-square-overlay"></div>
                            </div>
                          </button>
                        </div>
                        <div style={{ 
                          marginTop: '1rem', 
                          padding: '1rem', 
                          backgroundColor: '#e3f2fd', 
                          borderRadius: '0.5rem',
                          border: '1px solid #2196f3'
                        }}>
                          <p style={{ margin: 0, fontSize: '0.9rem', color: '#1976d2' }}>
                            💡 <strong>Como funciona:</strong><br/>
                            1. Copie o código PIX ou escaneie o QR Code<br/>
                            2. Realize o pagamento no seu banco<br/>
                            3. Clique em "Finalizar" para confirmar o pagamento<br/>
                            4. Aguarde a confirmação (até 30 segundos)
                          </p>
                        </div>
                      </>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <div style={{ 
                          fontSize: '2rem', 
                          marginBottom: '1rem',
                          animation: 'pulse 1.5s infinite'
                        }}>
                          🔄
                        </div>
                        <p style={{ color: '#666', fontSize: '1.1rem' }}>
                          Verificando pagamento PIX...
                        </p>
                        <p style={{ color: '#999', fontSize: '0.9rem' }}>
                          Aguarde enquanto confirmamos seu pagamento
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="payment-summary-section">
            <div className="payment-summary">
              <h2>Resumo da Compra</h2>
              <div className="summary-line"><span>Subtotal</span><span>R$ {getSubtotal().toFixed(2)}</span></div>
              <div className="summary-line"><span>Taxas</span><span>R$ {getTax().toFixed(2)}</span></div>
              <div className="summary-line total"><span>Total</span><span>R$ {getTotal().toFixed(2)}</span></div>
              {(selectedPayment === "visa" || selectedPayment === "mastercard") && (
                <div className="summary-line" style={{ marginTop: '0.5rem', opacity: 0.9 }}>
                  <span style={{ fontSize: '0.95rem' }}>
                    Pagamento: {installmentCount}x de {(getTotal() / installmentCount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              )}
              <div className="terms-checkbox">
                <input type="checkbox" id="acceptTerms" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} />
                <label htmlFor="acceptTerms">Ao marcar essa opção eu declaro que li, compreendi e aceito a Política de Privacidade e os Termos de Uso da Pulse Stage. Eu concordo que a Pulse Stage pode e vai compartilhar meus dados com o organizador.</label>
              </div>
              
              {paymentError && (
                <div style={{ 
                  color: '#dc3545', 
                  backgroundColor: '#f8d7da', 
                  border: '1px solid #f5c6cb',
                  padding: '0.75rem',
                  borderRadius: '0.375rem',
                  marginTop: '1rem',
                  fontSize: '0.875rem'
                }}>
                  {paymentError}
                </div>
              )}
              
              <button 
                className="finalize-payment-btn" 
                onClick={handleFinalize} 
                disabled={!acceptTerms || isProcessing}
                style={{
                  opacity: isProcessing ? 0.7 : 1,
                  cursor: isProcessing ? 'not-allowed' : 'pointer'
                }}
              >
                {isProcessing ? 
                  (selectedPayment === "pix" ? 'Verificando PIX...' : 'Processando...') : 
                  (selectedPayment === "pix" ? 'Confirmar Pagamento PIX' : 'Finalizar Pagamento')
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
