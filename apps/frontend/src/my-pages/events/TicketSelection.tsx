"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type TicketType = {
  id: string
  sector: string
  category: string // meia, inteira
  price: number
}

// Tipos de ingresso definidos localmente para exibição da UI
const mockTicketTypes: TicketType[] = [
  { id: "1", sector: "Pista", category: "Meia", price: 50 },
  { id: "2", sector: "Pista", category: "Inteira", price: 100 },
  { id: "3", sector: "Camarote", category: "Inteira", price: 200 },
  { id: "4", sector: "Camarote", category: "Meia", price: 120 },
]

/**
 * Seleção de ingressos por setor e tipo, com resumo e navegação para pagamento.
 *
 * @public
 */
export const TicketSelection = () => {

  const router = useRouter()
  const [selectedSector, setSelectedSector] = useState<string>("")
  const [selectedTickets, setSelectedTickets] = useState<{ [key: string]: number }>({})

  // setores únicos
  const sectors = [...new Set(mockTicketTypes.map((t) => t.sector))]

  const handleTicketQuantityChange = (ticketId: string, quantity: number) => {
    setSelectedTickets((prev) => ({
      ...prev,
      [ticketId]: Math.max(0, quantity),
    }))
  }

  const getSubtotal = () =>
    Object.entries(selectedTickets).reduce((total, [ticketId, qty]) => {
      const ticket = mockTicketTypes.find((t) => t.id === ticketId)
      return total + (ticket ? ticket.price * qty : 0)
    }, 0)

  const getTax = () => getSubtotal() * 0.1
  const getTotal = () => getSubtotal() + getTax()

  return (
    <div className="ticket-selection-page">
      {/* botão voltar */}
      <button className="back-button" onClick={() => router.back()}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <polyline points="15,18 9,12 15,6"></polyline>
        </svg>
        Voltar
      </button>

      <div className="ticket-selection-container">
        <div className="ticket-selection-form">
          <h1>Selecione o setor e tipo de ingresso</h1>

          {/* passo 1: setor */}
          <div className="form-section">
            <label>Selecione o setor</label>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
            >
              <option value="">-- Selecione um setor --</option>
              {sectors.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </div>

          {/* passo 2: tipo de ingresso */}
          {selectedSector && (
            <div className="form-section">
              <label>Selecione o tipo</label>
              {mockTicketTypes
                .filter((t) => t.sector === selectedSector)
                .map((ticket) => (
                  <div key={ticket.id} className="ticket-type-item">
                    <div className="ticket-info">
                      <h3>{ticket.category}</h3>
                      <p>R$ {ticket.price.toFixed(2)}</p>
                    </div>
                    <div className="quantity-controls">
                      <button
                        onClick={() =>
                          handleTicketQuantityChange(
                            ticket.id,
                            (selectedTickets[ticket.id] || 0) - 1
                          )
                        }
                      >
                        -
                      </button>
                      <span>{selectedTickets[ticket.id] || 0}</span>
                      <button
                        onClick={() =>
                          handleTicketQuantityChange(
                            ticket.id,
                            (selectedTickets[ticket.id] || 0) + 1
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* resumo do carrinho */}
        <div className="cart-summary">
          <h2>Carrinho</h2>
          <div className="cart-items">
            {mockTicketTypes.map((ticket) => {
              const quantity = selectedTickets[ticket.id] || 0
              if (quantity === 0) return null
              return (
                <div key={ticket.id} className="cart-item">
                  <span>
                    {ticket.sector} - {ticket.category}
                  </span>
                  <span>R$ {(ticket.price * quantity).toFixed(2)}</span>
                </div>
              )
            })}
          </div>

          <div className="cart-totals">
            <div className="cart-line">
              <span>Subtotal</span>
              <span>R$ {getSubtotal().toFixed(2)}</span>
            </div>
            <div className="cart-line">
              <span>Taxa</span>
              <span>R$ {getTax().toFixed(2)}</span>
            </div>
            <div className="cart-line total">
              <span>Total</span>
              <span>R$ {getTotal().toFixed(2)}</span>
            </div>
          </div>

          <button
            className="finalize-button"
            disabled={getTotal() === 0}
            onClick={() => router.push("/payment")}
          >
            Finalizar
          </button>
        </div>
      </div>
    </div>
  )
}
