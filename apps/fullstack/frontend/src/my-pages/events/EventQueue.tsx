"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
// Se você estiver passando o evento completo, importe o tipo aqui
import type { Event } from "../../types" 

interface EventQueueProps {
    // Agora recebemos o ID e o objeto evento do Server Component
    eventId: number;
    initialEvent: Event; 
}

/**
 * Componente principal da fila. Agora recebe os dados via props.
 */
export const EventQueue = ({ eventId, initialEvent }: EventQueueProps) => {
  const router = useRouter()

  // O ID do evento é usado para a navegação de destino
  const eventName = initialEvent.name || `Evento ${eventId}`;

  const totalSeconds = 10
  const totalMs = totalSeconds * 1000
  const endAtRef = useRef<number>(Date.now() + totalMs)

  const [remainingMs, setRemainingMs] = useState<number>(totalMs)

  // Atualiza contador
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now()
      const remaining = Math.max(0, endAtRef.current - now)
      setRemainingMs(remaining)
    }, 100)
    return () => clearInterval(t)
  }, [])

  // Redireciona quando acabar
  // Usa o eventId que veio via prop (garantido pelo page.tsx)
  useEffect(() => {
    if (remainingMs <= 0) {
      // Redireciona para a rota dinâmica de ingressos: /events/ID/tickets
      router.push(`/events/${eventId}/tickets`)
    }
  }, [remainingMs, router, eventId]) // Depende do eventId da prop

  const etaMinSec = useMemo(() => {
    const seconds = Math.ceil(remainingMs / 1000)
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}m ${s.toString().padStart(2, "0")}s`
  }, [remainingMs])

  const progressPct = useMemo(() => {
    const done = totalMs - remainingMs
    return Math.min(100, Math.max(0, (done / totalMs) * 100))
  }, [remainingMs])

  const position = useMemo(() => {
    // Simulação: A posição diminui conforme o tempo restante
    return Math.max(0, Math.round(1000 * (remainingMs / totalMs)))
  }, [remainingMs])

  return (
    <div className="queue-page">
      <div className="queue-container">
        <h1>Fila de acesso ao evento: {eventName}</h1>
        <p className="queue-subtitle">
          Para evitar sobrecarga, organizamos o acesso por ordem de chegada.
        </p>

        <div className="queue-card">
          <div className="queue-stats">
            <div className="queue-stat">
              <span className="queue-stat-label">Sua posição</span>
              <span className="queue-stat-value">{position}</span>
            </div>
            <div className="queue-stat">
              <span className="queue-stat-label">Tempo estimado</span>
              <span className="queue-stat-value">{etaMinSec}</span>
            </div>
          </div>

          <div className="queue-progress">
            <div
              className="queue-progress-bar"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <p className="queue-tip">
            Não feche esta página. Atualizaremos automaticamente quando chegar
            sua vez.
          </p>
        </div>
      </div>
    </div>
  )
}

// O wrapper foi removido e o componente principal foi renomeado para EventQueue e exportado.
