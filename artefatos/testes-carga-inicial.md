# Documentação Técnica - Testes de Carga

## Sumário

1. [Introdução](#introdução)
2. [Requisitos Não Funcionais](#requisitos-não-funcionais)
3. [Cenários de Teste](#cenários-de-teste)
4. [Teste Inicial - 200 VUs por 1 minuto](#teste-inicial---200-vus-por-1-minuto)
   - 4.1. [Configuração do Teste](#configuração-do-teste)
   - 4.2. [Resultados e Métricas](#resultados-e-métricas)
   - 4.3. [Análise de Performance](#análise-de-performance)
   - 4.4. [Observabilidade no Grafana](#observabilidade-no-grafana)
5. [Teste de Carga Intensiva - 10k Requisições em 2 minutos](#teste-de-carga-intensiva---10k-requisições-em-2-minutos)
6. [Conclusões e Recomendações](#conclusões-e-recomendações)

---

## Introdução

Este documento apresenta a documentação técnica dos testes de carga realizados na aplicação na Sprint 3, para validação dos requisitos não funcionais definidos na Sprint 1. Os testes foram executados utilizando K6 como ferramenta de teste de carga, InfluxDB para armazenamento de métricas e Grafana para visualização e observabilidade em ambiente AWS EC2.

### Casos de Teste Implementados

Os testes de carga foram estruturados para avaliar dois endpoints críticos da aplicação:

**1. Endpoint GET /api/events**
- Descrição: Listagem de eventos disponíveis no sistema
- Cenário: Simulação de usuários consultando eventos disponíveis para compra
- Criticidade: Alta - endpoint frequentemente acessado durante navegação e busca por eventos

**2. Endpoint POST /api/payment**
- Descrição: Processamento de transações de pagamento para compra de ingressos
- Cenário: Simulação de compras simultâneas realizadas por múltiplos usuários
- Criticidade: Crítica - operação de negócio essencial que impacta diretamente na receita

---

## Requisitos Não Funcionais

### RNF1 - Desempenho (Performance Efficiency)
**Requisito:** O tempo de resposta para qualquer operação não deve exceder 2 segundos em 95% das requisições durante picos de acesso.

**Plano de Teste:** Simular carga progressiva de usuários simultâneos e verificar percentis de tempo de resposta, especificamente P95.

### RNF2 - Confiabilidade (Reliability)
**Requisito:** O sistema deve apresentar disponibilidade de 99.9%.

**Plano de Teste:** Monitorar taxa de sucesso das requisições HTTP, identificar falhas e calcular percentual de disponibilidade durante execução dos testes.

### RNF7 - Portabilidade (Portability)
**Requisito:** O sistema deve ser implantável em ambiente cloud (AWS).

**Plano de Teste:** Executar testes de carga em infraestrutura AWS EC2 para validar comportamento e performance em ambiente de nuvem.

---

## Cenários de Teste

### Cenário 1: Teste Inicial de Capacidade
- Objetivo: Avaliar comportamento básico da aplicação sob carga moderada
- Carga: 200 usuários virtuais simultâneos
- Duração: 1 minuto
- Estratégia: Carga constante para estabelecer baseline de performance

### Cenário 2: Teste de Pico de Vendas
- Objetivo: Simular abertura de venda de 10.000 ingressos
- Carga: 10.000 requisições distribuídas
- Duração: 2 minutos
- Estratégia: Cenário realístico de pico de vendas

---

## Teste Inicial - 200 VUs por 1 minuto

### Configuração do Teste

```bash
k6 run --vus 200 --duration 1m --out influxdb=http://localhost:8086/k6 index.js
```

**Parâmetros de Execução:**
- **Virtual Users (VUs):** 200 usuários simultâneos
- **Duração:** 60 segundos
- **Estratégia de Carga:** Constante
- **Output:** InfluxDB para posterior análise no Grafana

### Resultados e Métricas

#### Métricas Gerais do Teste
- **Total de Requisições:** 1.293
- **Requisições com Falha:** 0
- **Taxa de Sucesso:** 100%
- **Iterações Completadas:** 646
- **Taxa de Iterações:** 7.18 iterações por segundo
- **Taxa de Requisições:** 14.37 requisições por segundo

#### Métricas de Performance HTTP

| Métrica | Média | Máximo | Mediana | Mínimo | P90 | P95 |
|---------|-------|--------|---------|--------|-----|-----|
| **http_req_duration** | 10046.65ms | 29921.54ms | 290.70ms | 2.20ms | 25942.17ms | 27543.48ms |
| **http_req_waiting** | 10045.84ms | 29921.43ms | 240.38ms | 2.13ms | 25942.06ms | 27543.40ms |
| **http_req_blocked** | 2.18ms | 68.47ms | 0.01ms | 0.00ms | 10.98ms | 17.50ms |
| **http_req_connecting** | 2.04ms | 28.18ms | - | - | 10.63ms | 16.93ms |
| **http_req_sending** | 0.69ms | 66.00ms | 0.02ms | 0.01ms | 3.07ms | 5.96ms |
| **http_req_receiving** | 0.11ms | 2.21ms | 0.09ms | 0.02ms | 0.17ms | 0.21ms |

#### Métricas de Iteração e Grupos
- **iteration_duration (média):** 22115.02ms
- **iteration_duration (máximo):** 31927.27ms
- **group_duration (média):** 11049.67ms
- **group_duration (máximo):** 30923.38ms

### Análise de Performance

#### Identificação de Problemas Críticos

**1. Tempo de Resposta Elevado**
O tempo médio de resposta HTTP de 10.046 segundos excede significativamente o requisito estabelecido de 2 segundos, representando uma violação de 402% do SLA definido.

**2. Variabilidade Extrema de Performance**
A diferença entre o tempo mínimo de resposta (2.20ms) e máximo (29.921 segundos) indica inconsistência severa no comportamento da aplicação, sugerindo gargalos intermitentes ou problemas de concorrência.

**3. Degradação nos Percentis Superiores**
- P90: 25.942 segundos
- P95: 27.543 segundos

Estes valores demonstram que 5% das requisições apresentaram tempos de resposta superiores a 27 segundos, caracterizando degradação crítica da experiência do usuário.

#### Status dos Requisitos Não Funcionais

**RNF1 - Performance: NÃO CONFORME**
- Requisito: Tempo de resposta < 2 segundos em 95% das requisições
- Resultado obtido: P95 = 27.543 segundos
- Desvio: +1.277% acima do limite estabelecido
- Status: Crítico - Requer intervenção imediata

**RNF2 - Confiabilidade: CONFORME**
- Requisito: Disponibilidade de 99.9%
- Resultado obtido: 100% de sucesso (0 falhas em 1.293 requisições)
- Status: Atendido integralmente

**RNF7 - Portabilidade: CONFORME**
- Requisito: Implantação em ambiente AWS
- Resultado: Execução bem-sucedida em instância EC2
- Status: Validado com sucesso

### Observabilidade no Grafana

#### Dashboard Principal - Métricas Gerais

<center>Figura 1: Dashboard Grafana - Visão Geral</center>

![alt text](assets/teste-carga/1.png)

<center>Fonte: Autores</center>

**Análise das Métricas Principais:**

**Virtual Users**
- Máximo de usuários ativos: 200 VUs conforme configuração
- Média de usuários ativos: 6.38 VUs

**Requests per Second**
- Taxa média: 129 requisições por segundo
- Pico máximo: 232 requisições por segundo
- Comportamento: Variação conforme carga de trabalho dos endpoints

**Errors Per Second**
- Taxa de erro: 0 (zero erros durante toda execução)

**Checks Per Second**
- Validações de endpoint events: 92.4 checks por segundo (média)
- Validações de endpoint payment: 71.8 checks por segundo (média)
- Taxa de sucesso: 100% em todas as validações implementadas

**HTTP Request Duration**
- Tempo médio (mean): 10.05 segundos
- Tempo máximo: 29.92 segundos
- Mediana: 290.70 milissegundos
- Tempo mínimo: 2.20 milissegundos
- P90: 25.95 segundos
- P95: 27.54 segundos

#### Métricas de Bloqueio de Requisições

<center>Figura 2: HTTP Request Blocked</center>

![alt text](assets/teste-carga/2.png)

<center>Fonte: Autores</center>

**Análise de http_req_blocked:**

**Estatísticas de Bloqueio**
- Tempo médio de bloqueio: 2.18 milissegundos
- Tempo máximo de bloqueio: 68.47 milissegundos
- Mediana: 0.01 milissegundos
- Tempo mínimo: 0.00 milissegundos
- P90: 11.00 milissegundos
- P95: 17.44 milissegundos

**Interpretação dos Resultados:**
O tempo de bloqueio de requisições apresenta valores baixos na maior parte da execução, com mediana de 0.01ms indicando que a maioria das requisições não enfrentou bloqueios significativos. O valor máximo de 68.47ms e P95 de 17.44ms sugerem bloqueios ocasionais, possivelmente relacionados ao estabelecimento de novas conexões TCP durante picos de carga.

**Distribuição Temporal:**
Os gráficos temporais mostram concentração de bloqueios entre 18:45 e 18:50, coincidindo com o período de maior atividade do teste. A escala logarítmica utilizada (de 0.00391ms a 128ms) evidencia a ampla variação nos tempos de bloqueio.

### Validação por Grupos de Teste

#### Grupo: Endpoint Get Events - API k6
- **Total de Checks:** 647 validações executadas
- **Falhas:** 0 (zero)
- **Taxa de Sucesso:** 100%
- **Validação Implementada:** Verificação de status code 200 para endpoint /api/events

#### Grupo: Endpoint Post Payment - API k6
- **Total de Checks:** 646 validações executadas
- **Falhas:** 0 (zero)
- **Taxa de Sucesso:** 100%
- **Validação Implementada:** Verificação de status code 200 para endpoint /api/payment

---

## Teste de Carga Intensiva - 10k Requisições em 2 minutos

### Configuração do Teste

```bash
k6 run --vus 10000 --duration 2m --out influxdb=http://localhost:8086/k6 index.js
```

**Parâmetros de Execução:**
- **Virtual Users (VUs):** 10.000 usuários simultâneos
- **Duração:** 120 segundos (2 minutos)
- **Estratégia de Carga:** Carga massiva para simular pico de vendas
- **Output:** InfluxDB para análise no Grafana

### Resultados e Métricas

#### Métricas Gerais do Teste
- **Total de Requisições:** 24.709
- **Requisições com Falha:** 11.008
- **Taxa de Sucesso:** 55.4% (13.701 sucessos)
- **Taxa de Falha:** 44.6%
- **Iterações Completadas:** 11.987
- **Taxa de Iterações:** 25.13 iterações por segundo
- **Taxa de Requisições:** 51.80 requisições por segundo

#### Métricas de Performance HTTP

| Métrica | Média | Máximo | Mediana | Mínimo | P90 | P95 |
|---------|-------|--------|---------|--------|-----|-----|
| **http_req_duration** | 5043.94ms | 30149.56ms | 12.18ms | - | 21787.97ms | 25946.14ms |
| **http_req_waiting** | 4991.89ms | 30125.00ms | 2.96ms | - | 21781.44ms | 25943.26ms |
| **http_req_blocked** | 411.19ms | 3672.66ms | 253.04ms | 0.00ms | 1164.30ms | 1353.61ms |
| **http_req_connecting** | 408.15ms | 3672.61ms | 245.37ms | - | 1161.99ms | 1350.03ms |
| **http_req_sending** | 50.78ms | 2830.51ms | 0.09ms | - | 28.10ms | 233.70ms |
| **http_req_receiving** | 1.28ms | 776.09ms | 0.03ms | - | 0.15ms | 0.65ms |

#### Métricas de Iteração e Grupos
- **iteration_duration (média):** 20930.16ms
- **iteration_duration (máximo):** 142434.55ms
- **iteration_duration (mediana):** 17520.10ms
- **iteration_duration (mínimo):** 14.95ms
- **group_duration (média):** 12896.87ms
- **group_duration (máximo):** 140115.49ms

#### Métricas de Transferência de Dados
- **Data Received Total:** 15.99 MB
- **Data Received Rate:** 0.03 MB/s
- **Data Sent Total:** 1.31 MB
- **Data Sent Rate:** 0.00 MB/s

### Análise de Performance Intensiva

#### Problemas Críticos Identificados

**1. Alta Taxa de Falhas**
O sistema apresentou 44.6% de taxa de falha (11.008 falhas em 24.709 requisições), indicando colapso parcial da aplicação sob carga extrema.

**2. Degradação Severa de Performance**
- Tempo médio de resposta: 5.043 segundos
- P95: 25.946 segundos
- Máximo observado: 30.149 segundos

**3. Sobrecarga de Conexões**
- Tempo médio de conexão: 408.15ms
- Tempo máximo de conexão: 3.672 segundos
- Indicativo de saturação do pool de conexões

#### Status dos Requisitos Não Funcionais - Teste Intensivo

**RNF1 - Performance: CRÍTICO - NÃO CONFORME**
- Requisito: Tempo de resposta < 2 segundos em 95% das requisições
- Resultado obtido: P95 = 25.946 segundos
- Desvio: +1.197% acima do limite estabelecido
- Status: Falha crítica do sistema

**RNF2 - Confiabilidade: NÃO CONFORME**
- Requisito: Disponibilidade de 99.9%
- Resultado obtido: 55.4% de sucesso
- Desvio: -44.5% abaixo do requisito mínimo
- Status: Sistema não confiável sob carga

### Observabilidade no Grafana - Teste Intensivo

#### Dashboard Principal - Métricas de Carga Extrema

<center>Figura 3: Dashboard Grafana - Teste de 10k VUs</center>

![alt text](assets/teste-carga/3.png)

<center>Fonte: Autores</center>

**Análise das Métricas Principais:**

**Virtual Users**
- Máximo de usuários ativos: 10.000 VUs conforme configuração
- Mínimo de usuários ativos: 0 VUs
- Comportamento: Rampa agressiva até 10k usuários simultâneos

**Requests per Second**
- Taxa média: 1.54k requisições por segundo
- Pico máximo: 12.7k requisições por segundo
- Comportamento: Variação extrema indicando instabilidade do sistema

**Errors Per Second**
- Observação crítica: Painel mostra "No data" apesar de falhas registradas
- Inconsistência entre dashboard e relatório HTML do K6
- Falhas reais confirmadas: 11.008 requisições falharam

**Checks Per Second**
- Validações de endpoint events: 517 checks por segundo (média)
- Validações de endpoint payment: 371 checks por segundo (média)
- Taxa de sucesso comprometida devido às falhas

**HTTP Request Duration**
- Tempo médio (mean): 5.04 segundos
- Tempo máximo: 30.15 segundos
- Mediana: 12.18 milissegundos
- Tempo mínimo: 0.07 milissegundos
- P90: 21.79 segundos
- P95: 25.95 segundos

#### Métricas de Bloqueio de Requisições - Carga Extrema

<center>Figura 4: HTTP Request Blocked - Teste Intensivo</center>

![alt text](assets/teste-carga/4.png)

<center>Fonte: Autores</center>

**Análise de http_req_blocked - Cenário Crítico:**

**Estatísticas de Bloqueio Intensivo**
- Tempo médio de bloqueio: 411.19 milissegundos
- Tempo máximo de bloqueio: 3.67 segundos
- Mediana: 253.04 milissegundos
- Tempo mínimo: 0.00 milissegundos
- P90: 1.16 segundos
- P95: 1.35 segundos

**Interpretação dos Resultados:**
O tempo de bloqueio apresentou aumento significativo em relação ao teste inicial, com média 189 vezes superior (411ms vs 2.18ms). O valor máximo de 3.67 segundos indica saturação severa do sistema de conexões, possivelmente devido ao esgotamento do pool de conexões TCP ou limitações de recursos do servidor.

**Distribuição Temporal:**
Os gráficos temporais mostram concentração crítica de bloqueios entre 19:05 e 19:25, coincidindo com o período de máxima carga do teste. A escala utilizada (de 0.00391ms a 4.10s) evidencia a amplitude extrema dos tempos de bloqueio sob carga intensiva.

### Validação por Grupos de Teste - Cenário Intensivo

#### Grupo: Endpoint Get Events - API k6
- **Total de Validações:** 13.404 (7.758 + 5.646)
- **Sucessos:** 7.758
- **Falhas:** 5.646
- **Taxa de Sucesso:** 57.9%
- **Taxa de Falha:** 42.1%

#### Grupo: Endpoint Post Payment - API k6
- **Total de Validações:** 6.345 (5.943 + 402)
- **Sucessos:** 5.943
- **Falhas:** 402
- **Taxa de Sucesso:** 93.7%
- **Taxa de Falha:** 6.3%

### Comparação entre Cenários

| Métrica | Teste Inicial (200 VUs) | Teste Intensivo (10k VUs) | Variação |
|---------|-------------------------|---------------------------|----------|
| **Taxa de Sucesso** | 100% | 55.4% | -44.6% |
| **Tempo Médio (P95)** | 27.543s | 25.946s | -5.8% |
| **Requisições/Segundo** | 14.37 | 51.80 | +260.5% |
| **Total de Requisições** | 1.293 | 24.709 | +1.810% |
| **Tempo de Bloqueio Médio** | 2.18ms | 411.19ms | +18.764% |

---

## Conclusões e Recomendações

### Resultados do Teste Inicial

**Conformidade com Requisitos Não Funcionais:**
- RNF2 (Confiabilidade): Sistema manteve 100% de disponibilidade durante teste
- RNF1 (Performance): Tempos de resposta 1.277% acima do limite aceitável
- RNF7 (Portabilidade): Execução bem-sucedida em ambiente AWS confirmada

### Problemas Identificados

**1. Gargalo Crítico de Performance**
A aplicação não consegue manter o SLA de 2 segundos com apenas 200 usuários simultâneos, indicando limitações arquiteturais ou implementação subótima.

**2. Escalabilidade Insuficiente**
A degradação exponencial da performance com aumento moderado de carga sugere que o sistema não está preparado para cenários de pico de vendas.

**3. Inconsistência de Resposta**
A amplitude entre tempos mínimos (2ms) e máximos (29s) indica problemas de concorrência, bloqueios ou contenção de recursos.

### Próximos Passos

1. **Correção de Performance:** Aplicação das otimizações identificadas na análise
2. **Re-validação:** Execução do teste de 200 VUs após implementação das melhorias
3. **Teste de Pico:** Execução do cenário de 10k requisições em 2 minutos
4. **Monitoramento Contínuo:** Implementação de alertas baseados em SLA definidos