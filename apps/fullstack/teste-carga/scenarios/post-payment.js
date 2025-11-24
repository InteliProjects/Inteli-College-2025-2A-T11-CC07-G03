import http from 'k6/http';
import { sleep } from 'k6';
import { check, fail } from "k6";
import { API_HOST } from '../index.js';

/**
 * Cenário: Processar pagamento
 * Endpoint: POST /api/payment
 * Simula um usuário finalizando a compra e processando o pagamento
 */
export default function (paymentData = null) {
    const payload = paymentData || JSON.stringify({
        method: 'credit_card',
        amount: 100.00,
        currency: 'BRL'
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
        tags: { name: 'PostPayment' }
    };

    const res = http.post(`${API_HOST}/api/payment`, payload, params);

    const durationMsg = 'Falha na execução do cenário de teste payment';

    if (!check(res, {
        'is statuscode 200 or 201 - endpoint payment': (r) => r.status === 200 || r.status === 201,
        'payment processed successfully': (r) => r.body && r.body.length > 0
    })) {
        fail(durationMsg);
    }

    // Simula tempo de processamento do pagamento (entre 1-2 segundos)
    sleep(1 + Math.random());

    return res;
}