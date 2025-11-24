"use client"

import { useState, useEffect } from "react"
import type { Event, EventType, EventGenre } from "../types"

/**
 * Hook para carregar e consultar eventos.
 *
 * @remarks
 * Integra com o backend para listar eventos. Tipos e gêneros podem ser complementados no frontend enquanto o backend não provê esses metadados.
 *
 * @returns Estado de listagem e utilitários de consulta.
 *
 * @public
 */
export const useEvents = () => {
  const [events, setEvents] = useState<Event[]>([])
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [eventGenres, setEventGenres] = useState<EventGenre[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const API_URL = "http://18.214.140.110:3005"

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${API_URL}/events`)
        if (!res.ok) throw new Error("Erro ao buscar eventos")

        const data: Event[] = await res.json()

        // Ajuste temporário para id_event_type enquanto o backend não envia esse metadado
        const dataWithType = data.map((e) => ({
          ...e,
          id_event_type: "1", // tudo como tipo 1 por enquanto
        }))

        setEvents(dataWithType)

        // Tipos e gêneros definidos no frontend enquanto o backend não provê esses dados
        setEventTypes([
          { id: "1", name: "Shows" },
          { id: "2", name: "Teatros" },
          { id: "3", name: "Esporte" },
        ])
        setEventGenres([
          { id: "1", name: "Rock" },
          { id: "2", name: "Pop" },
          { id: "3", name: "Teatro Musical" },
        ])
      } catch (err) {
        setError("Failed to fetch events")
        console.error("Error fetching events:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const getEventById = (id: number) => {
    return events.find((e) => e.id === id) || null
  }

  const fetchEventById = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/events/${id}`)
      if (!res.ok) throw new Error("Evento não encontrado")
      const data: Event = await res.json()
      return data
    } catch (err) {
      console.error(err)
      return null
    }
  }

  const getEventsByType = (typeId: string) => {
    return events.filter((event) => event.id_event_type === typeId)
  }

  return {
    events,
    eventTypes,
    eventGenres,
    loading,
    error,
    getEventsByType,
    getEventById,
    fetchEventById,
  }
}
