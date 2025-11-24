"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "../../hooks/useAuth"
import { createCartItem, listCartByUser, updateCartItem } from "../../../lib/cartApi"
import type { Event } from "../../types"

type TicketType = {
  id: string
  sector: string
  category: string
  price: number
}

interface TicketSelectionProps {
  eventId: number | string
  initialEvent?: Event
}

export const TicketSelection = ({ eventId, initialEvent }: TicketSelectionProps) => {
  const router = useRouter()
  const { user } = useAuth();
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([])
  const [selectedSector, setSelectedSector] = useState<string>("")
  const [selectedTickets, setSelectedTickets] = useState<{ [key: string]: number }>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!eventId) {
      console.warn("Nenhum eventId foi passado para TicketSelection")
      return
    }

    const loadTickets = async () => {
      setLoading(true);
      try {
        console.log("🔄 Carregando ingressos para eventId:", eventId);

        // MOCK
        const mock: TicketType[] = [
          { id: "1", sector: "Pista", category: "Meia", price: 50 },
          { id: "2", sector: "Pista", category: "Inteira", price: 100 },
          { id: "3", sector: "Camarote", category: "Inteira", price: 200 },
          { id: "4", sector: "Camarote", category: "Meia", price: 120 },
        ];

        setTicketTypes(mock);
        console.log("✅ Ingressos carregados:", mock);
      } catch (err) {
        console.error("❌ Erro ao carregar ingressos:", err);
        setTicketTypes([]);
      } finally {
        setLoading(false);
      }
    };

    loadTickets();
  }, [eventId]);

  const sectors = [...new Set(ticketTypes.map((t) => t.sector))]

  const handleTicketQuantityChange = (ticketId: string, quantity: number) => {
    console.log(`📝 Alterando quantidade do ticket ${ticketId}: ${quantity}`);
    setSelectedTickets((prev) => ({
      ...prev,
      [ticketId]: Math.max(0, quantity),
    }))
  }

  const getSubtotal = () =>
    Object.entries(selectedTickets).reduce((total, [ticketId, qty]) => {
      const ticket = ticketTypes.find((t) => t.id === ticketId)
      return total + (ticket ? ticket.price * qty : 0)
    }, 0)

  const getTax = () => getSubtotal() * 0.1
  const getTotal = () => getSubtotal() + getTax()

  const handleFinalize = async () => {
    if (!user || !user.id) {
      console.warn("⚠️ Nenhum usuário logado ao tentar finalizar.");
      alert("Você precisa estar logado para adicionar ao carrinho.");
      return;
    }

    console.log("👤 Usuário logado:", user);

    try {
      console.log("🔎 Buscando itens do carrinho para userId:", user.id);
      const cartRes = await listCartByUser(user.id);
      console.log("📦 Resposta do listCartByUser:", cartRes);

      const cartItems = cartRes.success && Array.isArray(cartRes.data) ? cartRes.data : [];
      console.log("📦 Itens atuais do carrinho:", cartItems);

      const promises = Object.entries(selectedTickets)
        .filter(([_, qty]) => qty > 0)
        .map(([ticketId, quantity]) => {
          const ticket = ticketTypes.find((t) => t.id === ticketId);
          if (!ticket) {
            console.warn(`⚠️ Ticket ${ticketId} não encontrado em ticketTypes`);
            return null;
          }

          const existing = cartItems.find((item: any) => item.ticketId === ticket.id);
          if (existing) {
            console.log(`✏️ Atualizando item existente no carrinho:`, { existing, quantity });
            return updateCartItem(existing.id, quantity).catch((err: any) => {
              console.error(`❌ Erro ao atualizar item ${existing.id}:`, err);
              throw err;
            });
          } else {
            console.log(`➕ Criando novo item no carrinho:`, { ticket, quantity });
            return createCartItem({
              userId: user.id,
              ticketId: ticket.id,
              ticketTitle: `${ticket.sector} - ${ticket.category}`,
              quantity,
              ticketPrice: ticket.price,
            }).catch((err: any) => {
              console.error("❌ Erro ao criar item no carrinho:", err);
              throw err;
            });
          }
        })
        .filter(Boolean);

      await Promise.all(promises);
      console.log("✅ Todos os ingressos foram adicionados/atualizados com sucesso!");
      alert("Ingressos adicionados/atualizados no carrinho!");
      router.push("/cart");
    } catch (err) {
      console.error("❌ Erro inesperado em handleFinalize:", err);
      alert("Erro ao adicionar ao carrinho. Veja o console para mais detalhes.");
    }
  }

  if (loading) return <p>Carregando ingressos...</p>
  if (!ticketTypes.length) return <p>Nenhum ingresso disponível.</p>

  return (
    <div className="ticket-selection-page">
      <button className="back-button" onClick={() => router.back()}>Voltar</button>

      <div className="ticket-selection-container">
        <div className="ticket-selection-form">
          <h1>Selecione o setor e tipo de ingresso</h1>
          {initialEvent && <h2 className="text-xl text-gray-600 mb-4">{initialEvent.name}</h2>}

          <div className="form-section">
            <label>Selecione o setor</label>
            <select value={selectedSector} onChange={(e) => setSelectedSector(e.target.value)}>
              <option value="">-- Selecione um setor --</option>
              {sectors.map((sector) => (
                <option key={sector} value={sector}>{sector}</option>
              ))}
            </select>
          </div>

          {selectedSector && (
            <div className="form-section">
              <label>Selecione o tipo</label>
              {ticketTypes.filter(t => t.sector === selectedSector).map(ticket => (
                <div key={ticket.id} className="ticket-type-item">
                  <div className="ticket-info">
                    <h3>{ticket.category}</h3>
                    <p>R$ {ticket.price.toFixed(2)}</p>
                  </div>
                  <div className="quantity-controls">
                    <button onClick={() => handleTicketQuantityChange(ticket.id, (selectedTickets[ticket.id] || 0) - 1)}>-</button>
                    <span>{selectedTickets[ticket.id] || 0}</span>
                    <button onClick={() => handleTicketQuantityChange(ticket.id, (selectedTickets[ticket.id] || 0) + 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cart-summary">
          <h2>Carrinho</h2>
          <div className="cart-items">
            {ticketTypes.map(ticket => {
              const quantity = selectedTickets[ticket.id] || 0
              if (quantity === 0) return null
              return (
                <div key={ticket.id} className="cart-item">
                  <span>{ticket.sector} - {ticket.category}</span>
                  <span>R$ {(ticket.price * quantity).toFixed(2)}</span>
                </div>
              )
            })}
          </div>

          <div className="cart-totals">
            <div className="cart-line"><span>Subtotal</span><span>R$ {getSubtotal().toFixed(2)}</span></div>
            <div className="cart-line"><span>Taxa</span><span>R$ {getTax().toFixed(2)}</span></div>
            <div className="cart-line total"><span>Total</span><span>R$ {getTotal().toFixed(2)}</span></div>
          </div>

          <button
            className="finalize-button"
            disabled={getTotal() === 0}
            onClick={handleFinalize}
          >
            Finalizar
          </button>
        </div>
      </div>
    </div>
  )
}
