"use client"

import { useEvents } from "../hooks/useEvents"
import { EventCard } from "../components/EventCard/EventCard"
import { useRouter } from "next/navigation"
import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation, Pagination } from "swiper/modules"
import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"

/**
 * Página inicial com banners e carrosséis por categoria de evento.
 *
 * @public
 */
export const Home = () => {
  const { events, eventTypes, loading } = useEvents()
  const router = useRouter()

  if (loading) return <div className="loading">Carregando eventos...</div>

  return (
    <div className="home-page">
      <div className="hero-section">
        <Swiper
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          loop={true}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          className="hero-banner"
        >
          {events.slice(0, 3).map((event) => (
            <SwiperSlide key={event.id}>
              <div
                className="hero-banner-slide"
                onClick={() => router.push(`/events/${event.id}/details`)}
                style={{ cursor: "pointer" }}
              >
                <img src={event.image || "/concert-stage-lights.png"} alt={event.name} />
                <div className="hero-content">
                  <h2>{event.name}</h2>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className="events-sections">
        {eventTypes.map((type) => {
          const typeEvents = events.filter((e) => e.id_event_type === type.id)
          if (typeEvents.length === 0) return null

          return (
            <section key={type.id} className="events-section">
              <h2>{type.name}</h2>
              <Swiper
                modules={[Navigation]}
                navigation
                spaceBetween={16}
                slidesPerView={1}
                breakpoints={{
                  768: { slidesPerView: 2, spaceBetween: 20 },
                  1024: { slidesPerView: 2.5, spaceBetween: 24 },
                  1280: { slidesPerView: 3, spaceBetween: 24 },
                  1600: { slidesPerView: 4, spaceBetween: 24 },
                }}
                className="events-carousel"
              >
                {typeEvents.map((event) => (
                  <SwiperSlide key={event.id}>
                    <div
                      className="event-card-wrapper"
                      onClick={() => router.push(`/events/${event.id}/details`)}
                    >
                      <EventCard event={event} />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </section>
          )
        })}
      </div>
    </div>
  )
}
