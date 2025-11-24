"use client"

import { useCart } from "../hooks/useCart"
import { useRouter } from "next/navigation"

/**
 * Página de carrinho com listagem de itens e resumo de valores.
 *
 * @public
 */
export const Cart = () => {
  const { items } = useCart()
  const router = useRouter()

  const getSubtotal = () => {
    return items.reduce((total, item) => total + item.ticketType.price * item.quantity, 0)
  }

  const getTax = () => {
    return getSubtotal() * 0.25 // 25% tax
  }

  const getTotal = () => {
    return getSubtotal() + getTax()
  }

  const handleProceedToPayment = () => {
    router.push("/payment")
  }

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <h1>Carrinho</h1>
          <div className="empty-cart">
            <p>Seu carrinho está vazio</p>
            <button onClick={() => router.push("/")} className="continue-shopping-btn">
              Continuar comprando
            </button>
          </div>
        </div>
      </div>
    )
  }

  const formatBRL = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div className="cart-page">
      <div className="cart-container">

        <div className="cart-content" style={{ marginTop: '1rem' }}>
          <div className="cart-items-section">
            <div className="ticket-types">
              {items.map((item, index) => (
                <div key={`${item.ticketType.id}-${index}`} className="ticket-type-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="cart-item-thumb">
                      <img src={item.event.image || "/concert-stage-lights.png"} alt={item.event.name} />
                    </div>
                    <div className="ticket-info">
                      <h3>{item.ticketType.type_name}</h3>
                      <p>R$ {item.ticketType.price.toFixed(2)}</p>
                      <div style={{ color: '#666', marginTop: '.25rem' }}>
                        {new Date(item.event.start_datetime).toLocaleDateString('pt-BR')} • {item.event.location}
                      </div>
                    </div>
                  </div>
                  <div className="quantity-controls" style={{ gap: '.5rem' }}>
                    <span>Qtd:</span>
                    <span>{item.quantity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cart-summary-section">
            <div className="cart-summary">
              <h2>Resumo</h2>
              <div className="cart-totals">
                <div className="cart-line"><span>Subtotal</span><span>{formatBRL(getSubtotal())}</span></div>
                <div className="cart-line"><span>Taxas</span><span>{formatBRL(getTax())}</span></div>
                <div className="cart-line total"><span>Total</span><span>{formatBRL(getTotal())}</span></div>
              </div>
              <button className="proceed-payment-btn" onClick={handleProceedToPayment}>Seguir para o pagamento</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

