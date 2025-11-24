import { group, sleep } from 'k6';
import GetEvents from './get-events.js';
import GetEvent from './get-event.js';
import PostPayment from './post-payment.js';

/**
 * JORNADA COMPLETA DO USUÁRIO - Teste de Carga E2E
 *
 * Este cenário simula o fluxo completo de um usuário desde a visualização
 * de eventos até a conclusão do pagamento.
 *
 * Fluxo:
 * 1. Usuário acessa a lista de eventos disponíveis
 * 2. Seleciona um evento específico para ver detalhes
 * 3. Finaliza a compra com pagamento
 *
 * Tempos de sleep simulam comportamento real de usuários:
 * - Leitura de informações
 * - Decisão de compra
 * - Preenchimento de formulários
 */
export default function () {
    // 1. Listar eventos disponíveis
    group('01 - Browse Events', () => {
        GetEvents();
    });

    // Simula usuário navegando e decidindo qual evento ver (1-3 segundos)
    sleep(1 + Math.random() * 2);

    // 2. Ver detalhes de um evento específico (evento ID 1)
    group('02 - View Event Details', () => {
        const eventId = 1;
        GetEvent(eventId);
    });

    // Simula tempo de decisão do usuário (2-5 segundos)
    // Nem todos os usuários compram, simula taxa de conversão de ~70%
    if (Math.random() > 0.3) {
        sleep(2 + Math.random() * 3);

        // Simula tempo de preenchimento de dados de pagamento (3-7 segundos)
        sleep(3 + Math.random() * 4);

        // 3. Processar pagamento
        // Apenas ~80% dos usuários que decidem comprar finalizam
        if (Math.random() > 0.2) {
            group('03 - Complete Payment', () => {
                PostPayment();
            });
        }
    }

    // Tempo entre iterações para simular novo acesso
    sleep(1);
}
