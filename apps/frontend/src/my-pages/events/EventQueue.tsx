"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

/**
 * Fila virtual de acesso ao evento, com redirecionamento automático para tickets.
 *
 * @public
 */
export const EventQueue = () => {
  const router = useRouter()
  const params = useParams()
  const eventId = params?.eventId as string

  // Tempo total fixo (10s)
  const totalSeconds = 10
  const totalMs = totalSeconds * 1000
  const endAtRef = useRef<number>(Date.now() + totalMs)

  // Estado derivado do tempo restante
  const [remainingMs, setRemainingMs] = useState<number>(totalMs)

  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now()
      const remaining = Math.max(0, endAtRef.current - now)
      setRemainingMs(remaining)
    }, 100)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (remainingMs <= 0) {
      router.push(`/events/${eventId}/tickets`)
    }
  }, [remainingMs, router, eventId])

  const etaMinSec = useMemo(() => {
    const seconds = Math.ceil(remainingMs / 1000)
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}m ${s.toString().padStart(2, '0')}s`
  }, [remainingMs])

  const progressPct = useMemo(() => {
    const done = totalMs - remainingMs
    return Math.min(100, Math.max(0, (done / totalMs) * 100))
  }, [remainingMs])

  const position = useMemo(() => {
    // posição decresce linearmente de 1000 até 0 de acordo com o tempo restante
    return Math.max(0, Math.round(1000 * (remainingMs / totalMs)))
  }, [remainingMs])

  return (
    <div className="queue-page">
      <div className="queue-container">
        <h1>Fila de acesso ao evento</h1>
        <p className="queue-subtitle">Para evitar sobrecarga, organizamos o acesso por ordem de chegada.</p>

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
            <div className="queue-progress-bar" style={{ width: `${progressPct}%` }} />
          </div>

          <p className="queue-tip">Não feche esta página. Atualizaremos automaticamente quando chegar sua vez.</p>
        </div>
      </div>
    </div>
  )
}


