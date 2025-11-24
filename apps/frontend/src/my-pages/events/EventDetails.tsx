"use client"

import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useEvents } from "../../hooks/useEvents"
import { Button } from "../../../components/ui/button"
import { Share2 } from "lucide-react"
import type { Event } from "../../types"

/**
 * Página de detalhes do evento, com CTA para fila e compra.
 *
 * @public
 */
export const EventDetails = () => {
  const router = useRouter()
  const params = useParams()
  const eventId = params?.eventId ? Number(params.eventId) : null

  const { getEventById, fetchEventById } = useEvents()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadEvent = async () => {
      if (!eventId) return
      let e = getEventById(eventId)
      if (!e) e = await fetchEventById(eventId)
      setEvent(e)
      setLoading(false)
    }
    loadEvent()
  }, [eventId, getEventById, fetchEventById])

  if (loading) return <div className="loading">Carregando evento...</div>
  if (!event) return <div className="error">Evento não encontrado</div>

  // Campos principais
  const start = event.date ? new Date(event.date) : new Date()
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000) // duração padrão estimada 2h
  const imageUrl = event.image || "/concert-stage-lights.png"
  const description = event.description || "Descrição detalhada do evento ainda não disponível."
  const location = event.localization || "Local a definir"
  const value = event.value || 0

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
          <p>
            FULL OPEN BAR<br/>
            {location}<br/>
            {start.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })} | {start.toLocaleTimeString("pt-BR", { hour: "2-digit" })}
          </p>
        </section>

        {/* Política */}
        <section className="event-section event-policy">
          <h2>Política do evento</h2>
          <h3>Cancelamento de pedidos pagos</h3>
          <p>
            Cancelamentos de pedidos serão aceitos até 7 dias após a compra, desde que a
            solicitação seja enviada até 48 horas antes do início do evento.
          </p>
          <p><a href="#">Saiba mais sobre o cancelamento</a></p>
          <h3>Edição de participantes</h3>
          <p>
            Você poderá editar o participante de um ingresso apenas uma vez. Essa
            opção ficará disponível até 24 horas antes do início do evento.
          </p>
          <p><a href="#">Saiba como editar participantes</a></p>
        </section>

        {/* Local */}
        <section className="event-section event-venue">
          <h2>Local</h2>
          <h3>{location}</h3>
          <address>Endereço a definir pelo organizador</address>
          <p><a href="#">Ver no mapa</a></p>
        </section>

        {/* Produtor */}
        <section className="event-section event-producer">
          <h2>Sobre o produtor</h2>
          <h3>Carvalheira</h3>
          <p>
            Produtor responsável pela realização de eventos memoráveis e
            experiências únicas. Entre em contato para saber mais informações ou tirar suas dúvidas.
          </p>
          <p><a href="#">Fale com o produtor</a></p>
        </section>
      </div>
    </div>
  )
}
