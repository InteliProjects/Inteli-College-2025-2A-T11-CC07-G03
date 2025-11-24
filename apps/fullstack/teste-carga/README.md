# 📊 Testes de Carga - Sistema de Eventos

Teste de carga completo para simular **10.000 usuários simultâneos** executando jornada completa de compra de eventos.

## 🎯 Objetivo

Validar a capacidade do sistema de suportar alta carga com cenário realista de uso, simulando:
- Navegação em eventos
- Visualização de detalhes
- Adição ao carrinho
- Finalização de compra

## 📋 Pré-requisitos

- Docker e Docker Compose instalados
- k6 instalado (ferramenta de teste de carga)
- Backend da aplicação rodando

---

## 🔧 Instalação do k6

### Ubuntu/EC2:
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### macOS:
```bash
brew install k6
```

### Windows:
```bash
choco install k6
```

---

## ⚙️ Configuração

### 1. Configurar Endpoint da API

Configure o host da API **apenas uma vez** no arquivo [index.js](index.js):

```bash
cd apps/fullstack/teste-carga
nano index.js  # ou use seu editor preferido
```

Altere a linha 8:
```javascript
export const API_HOST = __ENV.API_HOST || 'http://{SEU_IP_OU_DOMINIO}:8000';
```

**Ou** use variável de ambiente ao executar:
```bash
k6 run -e API_HOST=http://seu-ip:8000 --out influxdb=http://localhost:8086/k6 index.js
```

### 2. Iniciar Stack de Monitoramento

O stack inclui **InfluxDB** (armazenamento de métricas) e **Grafana** (visualização):

```bash
docker-compose up -d
```

Serviços iniciados:
- **InfluxDB**: http://localhost:8086
- **Grafana**: http://localhost:3000

### 3. Configurar Grafana Dashboard

1. Acesse Grafana: http://localhost:3000
2. Login padrão: `admin` / `admin`
3. Configure Data Source:
   - Navegue: **Connections** → Pesquise "InfluxDB"
   - Clique em **Create a InfluxDB data source**
   - Configure:
     - **URL**: `http://influxdb:8086`
     - **Database**: `k6`
     - **User/Password**: *deixe vazio*
   - Clique em **Save & Test**

4. Importar Dashboard do k6:
   - Navegue: **Dashboards** → **New** → **Import**
   - Cole a URL: `https://grafana.com/grafana/dashboards/2587-k6-load-testing-results/`
   - Clique em **Load**
   - Selecione o data source **InfluxDB** criado
   - Clique em **Import**

---

## 🚀 Execução dos Testes

### Teste Completo (10.000 usuários - 23 minutos)

Este é o teste principal com estratégia de **ramp-up/ramp-down** realista:

```bash
k6 run --out influxdb=http://localhost:8086/k6 index.js
```

**Estratégia do teste:**
- **Warm-up** (2 min): 0 → 500 usuários
- **Ramp-up** (8 min): 500 → 10.000 usuários (crescimento gradual)
- **Peak** (5 min): 10.000 usuários (carga máxima sustentada)
- **Ramp-down** (7 min): 10.000 → 0 usuários (redução gradual)

### Teste Rápido (validação - 3 minutos)

Para validar rapidamente se tudo está funcionando:

```bash
k6 run --vus 100 --duration 3m --out influxdb=http://localhost:8086/k6 index.js
```

### Teste Smoke (verificação básica - 30 segundos)

Para testar configuração e endpoints:

```bash
k6 run --vus 10 --duration 30s --out influxdb=http://localhost:8086/k6 index.js
```

---

## 📈 Arquitetura do Teste

### Fluxo de Jornada do Usuário

```
┌─────────────────┐
│  GET /events    │  Listar eventos disponíveis
└────────┬────────┘
         │ (1-2s navegação)
         ▼
┌─────────────────┐
│ GET /events/1   │  Ver detalhes do evento
└────────┬────────┘
         │ (2-5s decisão - 70% conversão)
         ▼
┌─────────────────┐
│ POST /cart      │  Adicionar ao carrinho
└────────┬────────┘
         │ (1-2s)
         ▼
┌─────────────────┐
│  GET /cart      │  Visualizar carrinho
└────────┬────────┘
         │ (3-7s preenchimento - 80% conversão)
         ▼
┌─────────────────┐
│ POST /payment   │  Processar pagamento
└─────────────────┘
```

### Estrutura de Arquivos

```
teste-carga/
├── index.js                      # Configuração principal e stages
├── scenarios/
│   ├── user-journey.js          # Fluxo completo do usuário
│   ├── get-events.js            # Listar eventos
│   ├── get-event.js             # Detalhes de evento
│   ├── cart.js                  # Operações de carrinho
│   └── post-payment.js          # Processar pagamento
├── docker-compose.yml           # Stack de monitoramento
└── README.md                    # Esta documentação
```

### Cenários Individuais

Cada cenário pode ser executado isoladamente para testes específicos:

```bash
# Testar apenas listagem de eventos
k6 run --vus 100 --duration 1m scenarios/get-events.js

# Testar apenas detalhes de evento
k6 run --vus 100 --duration 1m scenarios/get-event.js

# Testar apenas carrinho
k6 run --vus 100 --duration 1m scenarios/cart.js

# Testar apenas pagamento
k6 run --vus 100 --duration 1m scenarios/post-payment.js
```

---

## 📊 Métricas e Thresholds

O teste define critérios de sucesso/falha automáticos:

| Métrica | Threshold | Descrição |
|---------|-----------|-----------|
| `http_req_duration` | p(95) < 2s | 95% das requisições em até 2s |
| `http_req_failed` | rate < 1% | Taxa de erro menor que 1% |
| `GetAllEvents` | p(99) < 5s | 99% das listagens em até 5s |
| `GetEventDetails` | p(99) < 3s | 99% dos detalhes em até 3s |
| `GetCart` | p(99) < 2s | 99% do carrinho em até 2s |
| `PostPayment` | p(99) < 3s | 99% dos pagamentos em até 3s |

### Principais Métricas k6

- **VUs (Virtual Users)**: Número de usuários simultâneos
- **http_req_duration**: Tempo de resposta das requisições
- **http_req_failed**: Taxa de falha das requisições
- **iterations**: Número de execuções completas da jornada
- **http_reqs**: Total de requisições HTTP realizadas

---

## 🔍 Análise de Resultados

### No Terminal

Ao final do teste, o k6 exibe resumo com:
- Taxa de requisições por segundo
- Tempo médio/min/max de resposta
- Percentis (p90, p95, p99)
- Taxa de erro
- Status dos thresholds

### No Grafana

Acesse http://localhost:3000 e visualize:
- Gráficos de VUs ao longo do tempo
- Tempo de resposta por endpoint
- Taxa de requisições por segundo
- Taxa de erro em tempo real
- Distribuição de latência

### Relatório HTML

Um relatório HTML é gerado automaticamente em `summary.html` com análise completa do teste.

---

## 🎯 Interpretação de Resultados

### ✅ Teste Bem-Sucedido
- Todos os thresholds passaram (verde)
- Taxa de erro < 1%
- Tempos de resposta dentro dos limites
- Sistema estável durante o pico de carga

### ⚠️ Atenção Necessária
- Alguns thresholds falharam (amarelo)
- Taxa de erro entre 1-5%
- Degradação de performance gradual
- Revisar logs e otimizar endpoints lentos

### ❌ Falha Crítica
- Múltiplos thresholds falharam (vermelho)
- Taxa de erro > 5%
- Timeouts frequentes
- Sistema instável - investigar urgentemente

---

## 🛠️ Troubleshooting

### Erro: "Connection refused"
- Verifique se o backend está rodando
- Confirme o `API_HOST` correto nos cenários
- Valide conectividade de rede

### Erro: "Threshold failed"
- Analise qual threshold falhou
- Revise logs do backend para erros
- Verifique recursos do servidor (CPU, memória, I/O)
- Considere otimizações ou scaling

### Grafana não exibe dados
- Confirme InfluxDB rodando: `docker ps`
- Verifique data source configurado corretamente
- Execute teste com `--out influxdb=...`
- Aguarde alguns segundos após iniciar o teste

### k6 consome muita memória
- Reduza número de VUs: `--vus 5000`
- Reduza duração: `--duration 5m`
- Execute em máquina com mais recursos
- Use k6 cloud para testes distribuídos

---

## 🎨 Customização

### Ajustar Carga do Teste

Edite `index.js` na seção `options.stages`:

```javascript
export const options = {
    stages: [
        { duration: "1m", target: 500 },    // Ajuste aqui
        { duration: "2m", target: 2000 },   // E aqui
        // ...
    ]
};
```

### Modificar Thresholds

```javascript
thresholds: {
    'http_req_duration': ['p(95)<3000'],  // Altere de 2s para 3s
    'http_req_failed': ['rate<0.05'],     // Altere de 1% para 5%
}
```

### Alterar Comportamento do Usuário

Edite `scenarios/user-journey.js`:
- Ajuste tempos de `sleep()` entre ações
- Modifique taxas de conversão (`Math.random()`)
- Adicione/remova etapas da jornada

---

## 📚 Referências

- [Documentação k6](https://k6.io/docs/)
- [Grafana k6 Dashboard](https://grafana.com/grafana/dashboards/2587)
- [Boas Práticas de Teste de Carga](https://k6.io/docs/test-types/introduction/)
- [k6 Thresholds](https://k6.io/docs/using-k6/thresholds/)

---

## 👥 Suporte

Para dúvidas ou problemas:
1. Consulte esta documentação
2. Revise logs do k6 e do backend
3. Verifique issues conhecidas do projeto
4. Entre em contato com a equipe de desenvolvimento