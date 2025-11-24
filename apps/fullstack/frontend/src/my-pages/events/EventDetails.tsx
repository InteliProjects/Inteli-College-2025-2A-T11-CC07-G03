"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button" // Corrigido para caminho absoluto
import { Share2 } from "lucide-react"
import type { Event } from "../../types" // Manter o tipo, ajustando o caminho se necessário

// Este componente agora recebe o objeto Evento COMPLETO (initialEvent) do Server Component
const EventDetailsClient = ({ initialEvent }: { initialEvent: Event }) => {
  const router = useRouter()
  // 1. O evento é inicializado diretamente com o dado que veio do Server Component.
  const [event, setEvent] = useState<Event>(initialEvent);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`/api/events/${initialEvent.id}`)
        const data = await res.json()
        setEvent(data)
      } catch (err) {
        console.error('Erro ao carregar evento:', err)
      }
    }
    fetchEvent()
  }, [initialEvent.id]); 
  
  // 2. Não há mais 'useEffect', 'loading' ou 'useEvents'.
  
  // Como o dado veio do Server Component, 'event' nunca será null aqui
  // a menos que algo muito errado aconteça, mas a verificação é feita no page.tsx.

  const start = event.date ? new Date(event.date) : new Date()
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)
  const imageUrl = event.image || "/concert-stage-lights.png"
  const description = event.description || "Descrição detalhada do evento ainda não disponível."
  const location = event.localization || "Local a definir"

  return (
    <div className="event-details-page">
      <div className="event-details-container">
        {/* Hero */}
        <div className="event-hero-sympla">
          <div className="event-hero-bg" style={{ backgroundImage: `url(${imageUrl})` }} />
          <div className="event-hero-card">
            <div className="event-hero-text">
              <h1>{event.name}</h1>
              <div className="event-hero-details">
                <span>
                  {start.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })} ·{" "}
                  {start.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} &gt;{" "}
                  {end.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })} ·{" "}
                  {end.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <span>Evento presencial em <a href="#">{location}</a></span>
              </div>
              <span className="event-installments">Parcele em até 12x</span>
                <Button className="event-buy-btn" onClick={() => router.push(`/events/${event.id}/queue`)}>
                Comprar ingressos
              </Button>
            </div>
            <div className="event-hero-image">
              <img src={imageUrl} alt={event.name} />
            </div>
          </div>
          <Button variant="outline" size="sm" className="event-share-btn">
            <Share2 className="event-share-icon" /> Compartilhar
          </Button>
        </div>

        {/* Descrição */}
        <section className="event-section">
          <h2>Descrição do evento</h2>
          <p>{description}</p>
        </section>

        {/* Política */}
        <section className="event-section event-policy">
          <h2>Política do evento</h2>
          <h3>Cancelamento de pedidos pagos</h3>
          <p>Cancelamentos de pedidos serão aceitos até 7 dias após a compra.</p>
        </section>

        {/* Local */}
        <section className="event-section event-venue">
          <h2>Local</h2>
          <h3>{location}</h3>
          <address>Endereço a definir pelo organizador</address>
        </section>

        {/* Produtor */}
        <section className="event-section event-producer">
          <h2>Sobre o produtor</h2>
          <h3>Carvalheira</h3>
        </section>
      </div>
    </div>
  )
}

export { EventDetailsClient };