"use client"

import { useState } from "react"
import { useCart } from "../hooks/useCart"
import { useRouter } from "next/navigation"

/**
 * Página de pagamento com métodos cartão e PIX e validações básicas.
 *
 * @public
 */
export const Payment = () => {
  const { getTotalPrice } = useCart()
  const router = useRouter()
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
  const maxInstallments = 6

  const getSubtotal = () => {
    return getTotalPrice()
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

  const handleFinalize = () => {
    if (!acceptTerms) {
      alert("Por favor, aceite os termos de uso")
      return
    }
    if (!selectedPayment) {
      alert("Selecione uma forma de pagamento")
      return
    }
    
    if ((selectedPayment === "visa" || selectedPayment === "mastercard") && (!formData.cardName || !formData.cardNumber || !formData.cvc)) {
      alert("Por favor, preencha todos os dados do cartão")
      return
    }

    // TODO: Implement payment processing
    alert("Pagamento processado com sucesso!")
    router.push("/")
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

                {/* Removido: Definir como padrão */}
              </div>
            )}

            {selectedPayment === "pix" && (
              <div className="pix-section">
                <div className="pix-container">
                  <div className="pix-qr-section">
                    <div className="qr-code-placeholder">
                      <div className="qr-code"></div>
                    </div>
                    <p className="pix-instructions">
                      Escaneie o QR Code ou copie o código abaixo, cole em seu banco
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
              <button className="finalize-payment-btn" onClick={handleFinalize} disabled={!acceptTerms}>Finalizar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

