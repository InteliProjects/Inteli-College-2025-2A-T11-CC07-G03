import http from 'k6/http';
import { sleep } from 'k6';
import { check, fail } from "k6";
import { API_HOST } from '../index.js';

/**
 * Cenário: Buscar detalhes de um evento específico
 * Endpoint: GET /api/events/:id
 * Simula um usuário visualizando os detalhes de um evento
 */
export default function (eventId = 1) {
    const res = http.get(`${API_HOST}/api/events/${eventId}`, {
        tags: { name: 'GetEventDetails' }
    });

    const durationMsg = `Falha ao buscar detalhes do evento ${eventId}`;

    if (!check(res, {
        'is statuscode 200 - endpoint event details': (r) => r.status === 200,
        'response has event data': (r) => r.body && r.body.length > 0
    })) {
        fail(durationMsg);
    }

    // Simula tempo de leitura do usuário (entre 1-3 segundos)
    sleep(1 + Math.random() * 2);
}
