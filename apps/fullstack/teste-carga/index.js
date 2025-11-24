import UserJourney from "./scenarios/user-journey.js";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

/**
 * CONFIGURAÇÃO GLOBAL DA API
 * Configure o host da API aqui (único lugar necessário)
 */
export const API_HOST = 'http://localhost:8000';

/**
 * CONFIGURAÇÃO DE TESTE DE CARGA - 10.000 USUÁRIOS SIMULTÂNEOS
 *
 * Este teste simula um cenário realista de crescimento gradual de usuários,
 * mantendo carga sustentada e depois reduzindo gradualmente (ramp-up/ramp-down).
 *
 * ESTRATÉGIA:
 * O teste NÃO coloca 10k usuários de uma vez, pois isso não é realista.
 * Em vez disso, simula:
 * 1. Início gradual (warm-up)
 * 2. Crescimento progressivo
 * 3. Pico de carga (10k usuários simultâneos)
 * 4. Sustentação do pico
 * 5. Redução gradual (cooldown)
 *
 * STAGES EXPLICADOS:
 * - Warm-up: Prepara o sistema, evita sobrecarga súbita
 * - Ramp-up: Aumenta gradualmente para identificar pontos de degradação
 * - Peak: Testa capacidade máxima (10k usuários)
 * - Sustain: Verifica estabilidade sob carga contínua
 * - Ramp-down: Reduz carga gradualmente
 *
 * DURAÇÃO TOTAL: ~23 minutos
 * USUÁRIOS MÁXIMOS: 10.000 VUs (Virtual Users)
 */
export const options = {
    stages: [
        // WARM-UP: Inicialização suave (2 minutos)
        { duration: "1m", target: 100 },      // 0 → 100 usuários
        { duration: "1m", target: 500 },      // 100 → 500 usuários

        // RAMP-UP: Crescimento progressivo (8 minutos)
        { duration: "2m", target: 1000 },     // 500 → 1.000 usuários
        { duration: "2m", target: 2500 },     // 1k → 2.5k usuários
        { duration: "2m", target: 5000 },     // 2.5k → 5k usuários
        { duration: "2m", target: 10000 },    // 5k → 10k usuários (PICO)

        // PEAK: Sustentação do pico (5 minutos)
        { duration: "5m", target: 10000 },    // Mantém 10k usuários

        // RAMP-DOWN: Redução gradual (7 minutos)
        { duration: "2m", target: 5000 },     // 10k → 5k usuários
        { duration: "2m", target: 2500 },     // 5k → 2.5k usuários
        { duration: "2m", target: 500 },      // 2.5k → 500 usuários
        { duration: "1m", target: 0 },        // 500 → 0 usuários
    ],

    // Thresholds: Critérios de sucesso/falha do teste
    thresholds: {
        // 95% das requisições devem responder em menos de 2 segundos
        'http_req_duration': ['p(95)<2000'],
        // Taxa de erro deve ser menor que 1%
        'http_req_failed': ['rate<0.01']
    },

    // Configurações adicionais
    noConnectionReuse: false,  // Reutiliza conexões (mais realista)
    userAgent: 'K6LoadTest/1.0',
};

/**
 * Gera relatório HTML com os resultados do teste
 */
export function handleSummary(data) {
    return {
        "summary.html": htmlReport(data),
        "stdout": JSON.stringify(data, null, 2),
    };
}

/**
 * Função principal de teste
 * Executa a jornada completa do usuário para cada VU (Virtual User)
 */
export default function () {
    UserJourney();
}