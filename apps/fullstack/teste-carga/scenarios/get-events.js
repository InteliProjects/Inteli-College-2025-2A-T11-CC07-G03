import http from 'k6/http';
import { sleep } from 'k6';
import { check, fail } from "k6";
import { API_HOST } from '../index.js';

/**
 * Cenário: Listar todos os eventos disponíveis
 * Endpoint: GET /api/events
 * Simula um usuário navegando pela página inicial de eventos
 */
export default function () {
    const res = http.get(`${API_HOST}/api/events`, {
        tags: { name: 'GetAllEvents' }
    });

    const durationMsg = 'Falha na execução do cenário de teste events';

    if (!check(res, {
        'is statuscode 200 - endpoint events': (r) => r.status === 200,
        'response has events': (r) => r.body && r.body.length > 0
    })) {
        fail(durationMsg);
    }

    // Simula tempo de navegação do usuário pela lista (entre 1-2 segundos)
    sleep(1 + Math.random());

    return res;
}