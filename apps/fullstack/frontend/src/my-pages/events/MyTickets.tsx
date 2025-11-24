"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../../hooks/useAuth"
import type { Event } from "../../types"
import { EventCard } from "../../components/EventCard/EventCard"
import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation } from "swiper/modules"
import { useRouter } from "next/navigation"

import "swiper/css"
import "swiper/css/navigation"

/**
 * Página de "Meus ingressos" com carrosséis de eventos futuros e passados.
 *
 * @public
 */
export const MyTickets = () => {
  const { user } = useAuth()
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [pastEvents, setPastEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchUserTickets = async () => {
      if (!user) return

      try {
        // Dados de exemplo no frontend enquanto integra com a API real
        const mockUpcomingEvents: Event[] = [
          {
            id: "1",
            name: "Nome do Evento",
            description: "Descrição básica do evento",
            start_datetime: "2024-03-15T20:00:00Z",
            end_datetime: "2024-03-15T23:00:00Z",
            location: "São Paulo, SP",
            id_event_type: "1",
            id_event_genre: "1",
            id_age_range: "1",
            total_capacity: 5000,
          },
          {
            id: "2",
            name: "Nome do Evento",
            description: "Descrição básica do evento",
            start_datetime: "2024-03-20T19:00:00Z",
            end_datetime: "2024-03-20T22:00:00Z",
            location: "Rio de Janeiro, RJ",
            id_event_type: "2",
            id_event_genre: "2",
            id_age_range: "1",
            total_capacity: 3000,
          },{
            id: "3",
            name: "Nome do Evento",
            description: "Descrição básica do evento",
            start_datetime: "2024-03-20T19:00:00Z",
            end_datetime: "2024-03-20T22:00:00Z",
            location: "Rio de Janeiro, RJ",
            id_event_type: "2",
            id_event_genre: "2",
            id_age_range: "1",
            total_capacity: 3000,
          },
          {
            id: "4",
            name: "Nome do Evento",
            description: "Descrição básica do evento",
            start_datetime: "2024-03-20T19:00:00Z",
            end_datetime: "2024-03-20T22:00:00Z",
            location: "Rio de Janeiro, RJ",
            id_event_type: "2",
            id_event_genre: "2",
            id_age_range: "1",
            total_capacity: 3000,
          },
        ]

        const mockPastEvents: Event[] = [
          {
            id: "3",
            name: "Nome do Evento",
            description: "Descrição básica do evento",
            start_datetime: "2024-01-15T20:00:00Z",
            end_datetime: "2024-01-15T23:00:00Z",
            location: "Belo Horizonte, MG",
            id_event_type: "1",
            id_event_genre: "1",
            id_age_range: "1",
            total_capacity: 4000,
          },
        ]

        setUpcomingEvents(mockUpcomingEvents)
        setPastEvents(mockPastEvents)
      } catch (error) {
        console.error("Error fetching user tickets:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserTickets()
  }, [user])

  if (loading) {
    return <div className="loading">Carregando seus ingressos...</div>
  }

  return (
    <div className="my-tickets-page">
      <h1>Meus ingressos</h1>

      {/* Em breve */}
      <section className="tickets-section">
        <h2>Em breve</h2>
        <Swiper
          modules={[Navigation]}
          navigation={{
            enabled: true,
          }}
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            // Mobile: 1 slide
            320: {
              slidesPerView: 1,
              spaceBetween: 16,
            },
            // Mobile landscape: 1.2 slides
            480: {
              slidesPerView: 1.2,
              spaceBetween: 16,
            },
            // Tablet: 2 slides
            768: {
              slidesPerView: 2,
              spaceBetween: 20,
            },
            // Desktop pequeno: 2.5 slides
            1024: {
              slidesPerView: 2.5,
              spaceBetween: 24,
            },
            // Desktop médio: 3 slides
            1280: {
              slidesPerView: 3,
              spaceBetween: 24,
            },
            // Desktop grande: 4 slides
            1600: {
              slidesPerView: 4,
              spaceBetween: 24,
            },
          }}
          className="tickets-carousel"
        >
          {upcomingEvents.map((event) => (
            <SwiperSlide key={event.id}>
              <div
                onClick={() => router.push(`/events/${event.id}`)}
                style={{ cursor: "pointer" }}
              >
                <EventCard event={event}/>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Encerrados */}
      <section className="tickets-section">
        <h2>Encerrados</h2>
        <Swiper
          modules={[Navigation]}
          navigation={{
            enabled: true,
          }}
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            // Mobile: 1 slide
            320: {
              slidesPerView: 1,
              spaceBetween: 16,
            },
            // Mobile landscape: 1.2 slides
            480: {
              slidesPerView: 1.2,
              spaceBetween: 16,
            },
            // Tablet: 2 slides
            768: {
              slidesPerView: 2,
              spaceBetween: 20,
            },
            // Desktop pequeno: 2.5 slides
            1024: {
              slidesPerView: 2.5,
              spaceBetween: 24,
            },
            // Desktop médio: 3 slides
            1280: {
              slidesPerView: 3,
              spaceBetween: 24,
            },
            // Desktop grande: 4 slides
            1600: {
              slidesPerView: 4,
              spaceBetween: 24,
            },
          }}
          className="tickets-carousel"
        >
          {pastEvents.map((event) => (
            <SwiperSlide key={event.id}>
              <div
                onClick={() => router.push(`/events/${event.id}`)}
                style={{ cursor: "pointer" }}
              >
                <EventCard event={event}/>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
    </div>
  )
}