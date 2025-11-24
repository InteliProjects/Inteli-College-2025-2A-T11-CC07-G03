# Testes de Carga e Observabilidade – Versão Final

## Sumário

1. [Introdução](#introdução)
2. [Requisitos Não Funcionais Aprimorados](#requisitos-não-funcionais-aprimorados)
3. [Cenários de Teste Avançados](#cenários-de-teste-avançados)
4. [Configuração do Teste Final - 10k VUs com Estratégia de Stages](#configuração-do-teste-final---10k-vus-com-estratégia-de-stages)
   - 4.1. [Estratégia de Execução](#estratégia-de-execução)
   - 4.2. [Configuração Detalhada dos Stages](#configuração-detalhada-dos-stages)
   - 4.3. [Resultados e Métricas](#resultados-e-métricas)
   - 4.4. [Observabilidade no Grafana](#observabilidade-no-grafana)
5. [Análise de Desempenho e Resiliência](#análise-de-desempenho-e-resiliência)
6. [Indicadores de Observabilidade](#indicadores-de-observabilidade)
7. [Conclusões e Recomendações](#conclusões-e-recomendações)

---

## Introdução

Este documento apresenta a documentação técnica dos testes de carga finais realizados na aplicação, representando uma evolução significativa dos testes iniciais executados na Sprint 3. Os testes foram aprimorados com foco em cenários mais realísticos de crescimento de carga, análise avançada de desempenho e observabilidade detalhada utilizando ferramentas como K6, InfluxDB e Grafana em ambiente AWS EC2.

### Evolução dos Testes de Carga

Os testes finais implementaram uma estratégia sofisticada de crescimento gradual de usuários virtuais, abandonando a abordagem de carga constante dos testes iniciais em favor de um modelo mais realístico que simula o comportamento real de vendas de ingressos durante picos de demanda.

**Principais Melhorias Implementadas:**

1. **Estratégia de Stages Avançada**: Implementação de um modelo de 5 fases (warm-up, ramp-up, peak, sustain, ramp-down) com duração total de 23 minutos
2. **Crescimento Gradual Realístico**: Crescimento progressivo de 0 a 10.000 usuários virtuais simultâneos
3. **Sustentação de Pico**: Manutenção de carga máxima por 5 minutos para análise de estabilidade
4. **Observabilidade Avançada**: Monitoramento detalhado de métricas de latência, throughput, CPU e erros
5. **Análise de Resiliência**: Avaliação da capacidade de recuperação do sistema após picos de carga

### Casos de Teste Implementados

Os testes de carga finais mantiveram a estrutura de validação dos endpoints críticos, expandindo a análise para incluir cenários de jornada completa do usuário:

**1. Grupo: Browse Events (Visualização de Eventos)**
- Endpoint: GET /api/events
- Descrição: Listagem de eventos disponíveis no sistema
- Validações: Status code 200 e presença de dados de eventos

**2. Grupo: View Event Details (Detalhes do Evento)**
- Endpoint: GET /api/events/{id}
- Descrição: Consulta de informações detalhadas de eventos específicos
- Validações: Status code 200 e presença de dados completos do evento

**3. Grupo: Complete Payment (Processamento de Pagamento)**
- Endpoint: POST /api/payment
- Descrição: Processamento de transações de pagamento para compra de ingressos
- Validações: Status code 200/201 e confirmação de processamento de pagamento

---

## Requisitos Não Funcionais Aprimorados

### RNF1 - Desempenho (Performance Efficiency)
**Requisito:** O tempo de resposta para qualquer operação não deve exceder 2 segundos em 95% das requisições durante picos de acesso.

**Plano de Teste Aprimorado:** 
- Implementação de teste com crescimento gradual até 10.000 usuários virtuais simultâneos
- Monitoramento contínuo dos percentis P90 e P95 de tempo de resposta
- Análise de degradação progressiva durante ramp-up
- Avaliação de estabilidade durante sustentação de pico (5 minutos)
- Verificação de recuperação durante ramp-down

**Critérios de Aceitação:**
- P95 de http_req_duration < 2000ms
- Variação máxima de 20% entre diferentes fases do teste
- Tempo de recuperação < 30 segundos após redução de carga

### RNF2 - Confiabilidade (Reliability)
**Requisito:** O sistema deve apresentar disponibilidade de 99.9%.

**Plano de Teste Aprimorado:**
- Monitoramento de taxa de erro durante todas as fases do teste
- Análise de resiliência durante pico de carga sustentado
- Verificação de capacidade de processamento sem falhas
- Avaliação de estabilidade em cenários de alta concorrência

**Critérios de Aceitação:**
- Taxa de falha (http_req_failed) < 0.1%
- Zero falhas durante fase de warm-up

### RNF3 - Usabilidade (Usability)
**Requisito:** A interface deve ser responsiva e acessível para dispositivos móveis.

**Plano de Teste Aprimorado:**
- Simulação de diferentes tipos de dispositivos durante teste de carga
- Análise de tempo de resposta para operações de interface

**Critérios de Aceitação:**
- Tempo de carregamento de interface < 3 segundos
- Funcionalidade mantida em todos os cenários de carga


**Critérios de Aceitação:**
- Comportamento consistente independente do user-agent
- Performance similar entre diferentes tipos de cliente
- Nenhuma falha específica de compatibilidade

### RNF4 - Manutenibilidade (Maintainability)
**Requisito:** Código deve seguir padrões de clean code com cobertura de testes unitários acima de 80%.

**Plano de Teste Aprimorado:**
- Monitoramento de observabilidade durante teste de stress
- Verificação de logs estruturados e métricas coletadas
- Análise de facilidade de debugging durante alta carga
- Avaliação de instrumentação do código

**Critérios de Aceitação:**
- Logs estruturados disponíveis em 100% das operações
- Métricas coletadas sem impacto na performance
- Facilidade de identificação de gargalos

### RNF5 - Portabilidade (Portability)
**Requisito:** O sistema deve ser implantável em ambiente cloud (AWS).

**Plano de Teste Aprimorado:**
- Execução de teste em infraestrutura AWS EC2
- Verificação de escalabilidade horizontal
- Análise de consumo de recursos cloud
- Monitoramento de auto-scaling durante picos

**Critérios de Aceitação:**
- Execução bem-sucedida em ambiente AWS
- Utilização eficiente de recursos cloud
- Capacidade de scaling demonstrada

---

## Cenários de Teste Avançados

### Cenário Principal: Teste de Escalabilidade Progressiva
- **Objetivo:** Avaliar comportamento da aplicação durante crescimento realístico de carga
- **Estratégia:** Crescimento em stages com sustentação de pico
- **Usuários Virtuais:** 0 → 10.000 VUs
- **Duração Total:** 23 minutos
- **Fases:** 5 (warm-up, ramp-up, peak, sustain, ramp-down)

### Cenário de Jornada Completa do Usuário
- **Objetivo:** Simular fluxo completo de compra de ingressos
- **Cobertura:** Navegação → Visualização → Compra
- **Validações:** 3 grupos de verificação por iteração
- **Realismo:** Simulação de comportamento real de usuários

---

## Configuração do Teste Final - 10k VUs com Estratégia de Stages

### Estratégia de Execução

O teste final implementou uma abordagem sofisticada de crescimento gradual de usuários virtuais, abandonando a estratégia de carga constante dos testes iniciais. Esta metodologia simula cenários realísticos de abertura de vendas de ingressos, onde o número de usuários cresce progressivamente até atingir picos de demanda.


### Configuração Detalhada dos Stages

A estratégia foi dividida em 5 fases distintas, cada uma com objetivos específicos de análise:

#### Fase 1: WARM-UP (Inicialização Suave) - 2 minutos
```javascript
{ duration: "1m", target: 100 },      // 0 → 100 usuários
{ duration: "1m", target: 500 },      // 100 → 500 usuários
```
**Objetivo:** Preparar o sistema e evitar sobrecarga súbita
- **Duração:** 2 minutos
- **Crescimento:** 0 → 500 usuários
- **Finalidade:** Aquecimento gradual dos recursos do sistema

#### Fase 2: RAMP-UP (Crescimento Progressivo) - 8 minutos
```javascript
{ duration: "2m", target: 1000 },     // 500 → 1.000 usuários
{ duration: "2m", target: 2500 },     // 1k → 2.5k usuários
{ duration: "2m", target: 5000 },     // 2.5k → 5k usuários
{ duration: "2m", target: 10000 },    // 5k → 10k usuários (PICO)
```
**Objetivo:** Identificar pontos de degradação progressiva
- **Duração:** 8 minutos
- **Crescimento:** 500 → 10.000 usuários
- **Finalidade:** Análise de comportamento sob crescimento sustentado

#### Fase 3: PEAK (Pico de Carga) - 5 minutos
```javascript
{ duration: "5m", target: 10000 },    // Mantém 10k usuários
```
**Objetivo:** Testar capacidade máxima e estabilidade
- **Duração:** 5 minutos
- **Usuários:** 10.000 VUs constantes
- **Finalidade:** Avaliação de resiliência sob carga máxima

#### Fase 4: RAMP-DOWN (Redução Gradual) - 7 minutos
```javascript
{ duration: "2m", target: 5000 },     // 10k → 5k usuários
{ duration: "2m", target: 2500 },     // 5k → 2.5k usuários
{ duration: "2m", target: 500 },      // 2.5k → 500 usuários
{ duration: "1m", target: 0 },        // 500 → 0 usuários
```
**Objetivo:** Verificar capacidade de recuperação
- **Duração:** 7 minutos
- **Redução:** 10.000 → 0 usuários
- **Finalidade:** Análise de comportamento durante alívio de carga

#### Fase 5: COOLDOWN (Finalização)
**Objetivo:** Permitir estabilização completa do sistema
- **Duração:** Implícita (término natural)
- **Estado Final:** 0 usuários ativos

### Thresholds e Critérios de Sucesso

**Critérios Automatizados de Falha:**
```javascript
thresholds: {
    'http_req_duration': ['p(95)<2000'],  // 95% < 2 segundos
    'http_req_failed': ['rate<0.01']      // Taxa de erro < 1%
}
```

**Interpretação dos Thresholds:**
- **Performance:** 95% das requisições devem responder em menos de 2 segundos
- **Confiabilidade:** Taxa de falha deve ser inferior a 1%
- **Resultado:** 1 threshold violado (conforme relatório)

### Duração Total e Distribuição Temporal

| Fase | Duração | Usuários Iniciais | Usuários Finais | Objetivo Principal |
|------|---------|-------------------|------------------|--------------------|
| Warm-up | 2 min | 0 | 500 | Aquecimento |
| Ramp-up | 8 min | 500 | 10.000 | Crescimento |
| Peak | 5 min | 10.000 | 10.000 | Sustentação |
| Ramp-down | 7 min | 10.000 | 0 | Recuperação |
| **Total** | **22 min** | **0** | **0** | **Ciclo Completo** |

---

## Resultados e Métricas

### Métricas Gerais do Teste
- **Total de Requisições:** 666.034
- **Requisições com Falha:** 0
- **Taxa de Sucesso:** 100% (0.00% de falha)
- **Iterações Completadas:** 259.104
- **Taxa de Iterações:** 191.93 iterações por segundo
- **Taxa de Requisições:** 493.35 requisições por segundo
- **Usuários Virtuais:** Mínimo: 0 | Máximo: 10.000
- **Thresholds Violados:** 1 (P95 de tempo de resposta)

### Métricas de Performance HTTP

| Métrica | Média | Mínimo | Mediana | Máximo | P90 | P95 |
|---------|-------|--------|---------|--------|-----|-----|
| **http_req_duration** | 4339.19ms | 3.78ms | 9.87ms | 30390.76ms | 20711.24ms | **25348.66ms** |
| **http_req_waiting** | 4339.06ms | 3.69ms | 9.79ms | 30390.72ms | 20711.18ms | 25348.40ms |
| **http_req_blocked** | 0.04ms | 0.00ms | 0.01ms | 1008.36ms | 0.01ms | 0.01ms |
| **http_req_connecting** | 0.03ms | 0.00ms | 0.00ms | 1008.02ms | 0.00ms | 0.00ms |
| **http_req_sending** | 0.06ms | 0.01ms | 0.01ms | 162.11ms | 0.03ms | 0.06ms |
| **http_req_receiving** | 0.08ms | 0.01ms | 0.04ms | 211.96ms | 0.12ms | 0.18ms |
| **http_req_tls_handshaking** | 0.00ms | 0.00ms | 0.00ms | 0.00ms | 0.00ms | 0.00ms |

### Métricas de Iteração e Grupos
- **iteration_duration (média):** 24381.32ms
- **iteration_duration (máximo):** 51398.39ms
- **iteration_duration (mediana):** 28428.56ms
- **iteration_duration (mínimo):** 4100.52ms
- **iteration_duration (P90):** 42888.43ms
- **iteration_duration (P95):** 44852.58ms

- **group_duration (média):** 6028.24ms
- **group_duration (máximo):** 31996.81ms
- **group_duration (mediana):** 1862.34ms
- **group_duration (mínimo):** 1005.15ms
- **group_duration (P90):** 22192.08ms
- **group_duration (P95):** 26826.71ms

### Métricas de Transferência de Dados
- **Data Received Total:** 758.94 MB
- **Data Received Rate:** 0.56 MB/s
- **Data Sent Total:** 71.64 MB
- **Data Sent Rate:** 0.05 MB/s

### Validação por Grupos de Teste

#### Grupo 1: Browse Events (Visualização de Eventos)
- **Total de Validações:** 521.398 (260.699 × 2 validações)
- **Sucessos:** 521.398
- **Falhas:** 0
- **Taxa de Sucesso:** 100%

**Validações Específicas:**
- **"is statuscode 200 - endpoint events":** 260.699 sucessos
- **"response has events":** 260.699 sucessos

#### Grupo 2: View Event Details (Detalhes do Evento)
- **Total de Validações:** 521.398 (260.699 × 2 validações)
- **Sucessos:** 521.398
- **Falhas:** 0
- **Taxa de Sucesso:** 100%

**Validações Específicas:**
- **"is statuscode 200 - endpoint event details":** 260.699 sucessos
- **"response has event data":** 260.699 sucessos

#### Grupo 3: Complete Payment (Processamento de Pagamento)
- **Total de Validações:** 289.272 (144.636 × 2 validações)
- **Sucessos:** 289.272
- **Falhas:** 0
- **Taxa de Sucesso:** 100%

**Validações Específicas:**
- **"is statuscode 200 or 201 - endpoint payment":** 144.636 sucessos
- **"payment processed successfully":** 144.636 sucessos

### Resumo de Checks e Validações

| Tipo de Validação | Total de Passes | Total de Falhas | Taxa de Sucesso |
|-------------------|-----------------|-----------------|-----------------|
| **Checks Gerais** | 1.332.068 | 0 | 100% |
| **Failed Checks** | 0 | 0 | 100% |
| **Total de Validações** | 1.332.068 | 0 | 100% |

---

## Observabilidade no Grafana

### Dashboard Principal - Métricas Gerais

<center>Figura 1: Dashboard Grafana - Visão Geral dos Testes Finais</center>

![alt text](assets/teste-carga/final/1.png)

<center>Fonte: Autores</center>

**Análise das Métricas Principais:**

O dashboard principal apresenta uma visão consolidada do comportamento do sistema durante todo o ciclo de teste de 23 minutos, evidenciando a eficácia da estratégia de stages implementada.

**Virtual Users (Usuários Virtuais)**
- **Comportamento:** Crescimento escalonado conforme estratégia de stages
- **Pico Máximo:** 10.000 usuários virtuais simultâneos
- **Padrão:** Crescimento suave, sustentação do pico e redução gradual
- **Observação:** Curva característica de ramp-up/ramp-down bem definida

**Requests per Second (Requisições por Segundo)**
- **Taxa Sustentada:** Variação proporcional ao número de usuários ativos
- **Pico de Throughput:** Correlacionado com o pico de usuários virtuais
- **Estabilidade:** Comportamento consistente durante fase de sustentação
- **Taxa Média:** 493.35 requisições por segundo (conforme HTML)

**Response Time (Tempo de Resposta)**
- **Comportamento:** Aumento progressivo correlacionado com a carga
- **Degradação:** Visível durante ramp-up e pico de carga
- **Recuperação:** Melhoria gradual durante ramp-down
- **Picos:** Tempos máximos observados durante sustentação de carga

### Métricas de Latência e Performance

<center>Figura 2: Análise Detalhada de Latência</center>

![alt text](assets/teste-carga/final/2.png)

<center>Fonte: Autores</center>

**Análise de Latência HTTP:**

**Distribuição de Tempos de Resposta**
- **Mediana:** 9.87ms (50% das requisições)
- **P90:** 20.711,24ms (90% das requisições)
- **P95:** 25.348,66ms (95% das requisições) - **THRESHOLD VIOLADO**
- **Máximo:** 30.390,76ms (pior caso observado)

**Interpretação dos Percentis:**
- **50% das requisições:** Processadas em menos de 10ms (excelente)
- **90% das requisições:** Processadas em menos de 20,7 segundos
- **95% das requisições:** Processadas em menos de 25,3 segundos (violação do SLA)
- **5% das requisições:** Tempo superior a 25,3 segundos (degradação crítica)

**Análise de Componentes de Latência:**
- **http_req_waiting:** 4.339,06ms (média) - tempo de processamento do servidor
- **http_req_blocked:** 0,04ms (média) - bloqueio mínimo de requisições
- **http_req_connecting:** 0,03ms (média) - estabelecimento de conexão eficiente

### Utilização de Recursos e Throughput

<center>Figura 3: Métricas de Throughput e Recursos</center>

![alt text](assets/teste-carga/final/3.png)

<center>Fonte: Autores</center>

**Análise de Throughput:**

**Taxa de Transferência de Dados**
- **Data Received:** 758.94 MB total / 0.56 MB/s de taxa
- **Data Sent:** 71.64 MB total / 0.05 MB/s de taxa
- **Proporção:** Aproximadamente 10:1 (recebido:enviado)
- **Eficiência:** Boa utilização da largura de banda disponível

**Métricas de Processamento**
- **Iterações por Segundo:** 191.93 iterações/s (jornadas completas)
- **Requisições por Segundo:** 493.35 req/s (todas as requisições HTTP)
- **Proporção:** ~2.57 requisições por iteração (correlação com 3 endpoints)

**Comportamento Temporal**
- **Crescimento Sustentado:** Throughput proporcional ao número de usuários
- **Estabilidade:** Manutenção de taxas durante pico de carga
- **Recuperação:** Redução suave correlacionada com ramp-down

### Indicadores de Observabilidade Detalhados

**Métricas de Latência:**
- **Latência Média:** 4.339,19ms
- **Latência Mediana:** 9,87ms
- **Latência P95:** 25.348,66ms (threshold violado)
- **Jitter:** Alta variabilidade entre mediana e P95

**Métricas de Throughput:**
- **RPS Médio:** 493.35 requisições/segundo
- **RPS Máximo:** Proporcional ao pico de usuários
- **Capacidade Sustentada:** Mantida durante 5 minutos de pico

**Métricas de Confiabilidade:**
- **Taxa de Erro:** 0.00% (100% de sucesso)
- **Disponibilidade:** 100% durante todo o teste
- **Resiliência:** Nenhuma falha durante crescimento ou pico

---

## Análise de Desempenho e Resiliência

### Identificação de Problemas Críticos

**1. Violação de SLA de Performance**
O tempo de resposta P95 de 25.348,66ms excede significativamente o requisito estabelecido de 2 segundos, representando uma violação de 1.167% do SLA definido no RNF1.

**2. Alta Variabilidade de Performance**
A diferença entre a mediana (9,87ms) e o P95 (25.348,66ms) indica degradação severa nos percentis superiores, sugerindo gargalos que afetam 5% das requisições de forma crítica.

**3. Correlação Carga vs. Latência**
Os dados evidenciam correlação direta entre número de usuários virtuais e tempo de resposta, indicando limitações na capacidade de processamento paralelo do sistema.

### Pontos Positivos Identificados

**1. Confiabilidade Excepcional**
- **Taxa de Erro:** 0.00% (zero falhas em 666.034 requisições)
- **Disponibilidade:** 100% durante todo o ciclo de teste
- **Resiliência:** Sistema permaneceu funcional mesmo sob carga extrema

**2. Throughput Sustentado**
- **Capacidade:** 493.35 requisições por segundo mantidas
- **Estabilidade:** Performance consistente durante pico de 5 minutos
- **Escalabilidade:** Comportamento proporcional ao número de usuários

**3. Eficiência de Recursos**
- **Conexões:** Reutilização efetiva com tempos baixos de estabelecimento
- **Bloqueios:** Mínimos (0.04ms médio) indicando boa gestão de concorrência
- **Banda:** Utilização eficiente com proporção adequada de transferência

### Status dos Requisitos Não Funcionais

#### RNF1 - Performance: CRÍTICO - NÃO CONFORME
- **Requisito:** P95 < 2000ms
- **Resultado:** P95 = 25.348,66ms
- **Desvio:** +1.167% acima do limite
- **Status:** Requer intervenção imediata

#### RNF2 - Confiabilidade: CONFORME
- **Requisito:** Disponibilidade > 99.9%
- **Resultado:** 100% (0 falhas)
- **Status:** Superou expectativas


#### RNF3 - Usabilidade: PARCIALMENTE CONFORME
- **Impacto:** 5% dos usuários experimentaram degradação significativa
- **Status:** Funcional, mas com experiência comprometida

#### RNF4 - Manutenibilidade: CONFORME
- **Observabilidade:** Métricas detalhadas coletadas com sucesso
- **Instrumentação:** Sistema bem instrumentado para debugging
- **Status:** Excelente capacidade de monitoramento

#### RNF5 - Portabilidade: CONFORME
- **Execução:** Bem-sucedida em ambiente AWS EC2
- **Escalabilidade:** Demonstrada até 10.000 usuários simultâneos
- **Status:** Portabilidade cloud validada

---

## Conclusões e Recomendações

### Conclusões Principais

**1. Confiabilidade Excepcional Demonstrada**
O sistema demonstrou confiabilidade exemplar com 100% de disponibilidade e zero falhas durante 666.034 requisições processadas ao longo de 23 minutos de teste intensivo.

**2. Limitações Críticas de Performance**
Apesar da confiabilidade, o sistema apresenta limitações significativas de performance, com P95 de tempo de resposta 12,6 vezes superior ao SLA estabelecido.

**3. Escalabilidade Linear Confirmada**
O throughput aumentou proporcionalmente ao número de usuários, indicando arquitetura com capacidade de escalonamento horizontal.

**4. Estratégia de Stages Eficaz**
A abordagem de crescimento gradual permitiu identificação precisa de pontos de degradação e avaliação realística de comportamento.

### Impactos nas Decisões de Arquitetura

**1. Necessidade de Cache Distribuído**
Os tempos de resposta elevados indicam necessidade imediata de implementação de cache distribuído para reduzir carga no banco de dados.

**2. Revisão da Estratégia de Deployment**
A capacidade demonstrada de processar 10k usuários simultâneos valida a arquitetura atual, mas requer otimizações de performance.

**3. Implementação de Observabilidade Avançada**
A necessidade de monitoramento granular ficou evidente, requerendo implementação de métricas de negócio específicas.