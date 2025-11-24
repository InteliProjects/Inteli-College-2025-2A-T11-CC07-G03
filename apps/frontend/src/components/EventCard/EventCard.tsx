"use client"

import type { Event } from "../../types"

interface EventCardProps {
  event: Event
  onClick?: () => void
}

/**
 * Cartão de evento com imagem e informações resumidas.
 *
 * @param props - Propriedades do componente
 * @public
 */
export const EventCard = ({ event, onClick }: EventCardProps) => {
  return (
    <div className="event-card" onClick={onClick}>
      <div className="event-image">
        <img src={event.image || "/concert-stage-lights.png"} alt={event.name} />
        <div className="event-overlay">
          <h3 className="event-title">{event.name}</h3>
          <p className="event-description">
            {event.localization || "Local a definir"} — {new Date(event.date).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  )
}
