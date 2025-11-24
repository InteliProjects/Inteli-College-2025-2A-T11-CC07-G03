## Testes Funcionais do Sistema

Este documento apresenta a documentação dos testes funcionais implementados no sistema de vendas de ingressos Pulse Stage. Os testes foram desenvolvidos para validar os requisitos funcionais definidos na especificação, utilizando arquitetura de microsserviços com Docker e Kubernetes. Os testes foram implementados utilizando Jest, Supertest e Axios para testes unitários, testes de integração e testes de microsserviço.

#### Sumário:
1. [Cenários de testes e validação dos requisitos funcionais](#cenários-de-testes-e-validação-dos-requisitos-funcionais)
2. [Planejamento e Realização de Testes Unitários](#planejamento-e-realização-de-testes-unitários)
3. [Planejamento e Realização de Testes de Integração](#planejamento-e-realização-de-testes-de-integração)
4. [Planejamento e Realização de Testes de Microsserviço](#planejamento-e-realização-de-testes-de-microsserviço)
5. [Como rodar](#como-rodar)


## Cenários de testes e validação dos requisitos funcionais

### RF1 - Autenticação de Usuário

#### Cenário 1.1: Registro de Usuário
- **Objetivo**: Validar criação de conta com dados válidos
- **Endpoint**: `POST /auth/register`
- **Dados de Entrada**: username, email, password
- **Resultado Esperado**: Status 201 para usuário novo, 409 para email já cadastrado

#### Cenário 1.2: Login de Usuário
- **Objetivo**: Validar autenticação de usuário existente
- **Endpoint**: `POST /auth/login`
- **Dados de Entrada**: email, password
- **Resultado Esperado**: Status 200 para credenciais válidas, 401 para senha incorreta, 404 para usuário inexistente

### RF2 - Visualização de Eventos

#### Cenário 2.1: Listagem de Eventos
- **Objetivo**: Validar listagem completa de eventos
- **Endpoint**: `GET /api/events`
- **Resultado Esperado**: Status 200, array com objetos contendo id, name, image, date, localization

#### Cenário 2.2: Busca de Evento por ID
- **Objetivo**: Validar busca de evento específico
- **Endpoint**: `GET /api/events/:id`
- **Resultado Esperado**: Status 200 para evento encontrado, 404 para não encontrado

### RF3 - Compra de Ingressos

#### Cenário 3.1: Adição ao Carrinho
- **Objetivo**: Validar adição de itens ao carrinho
- **Endpoint**: `POST /cart`
- **Dados de Entrada**: userId, ticketId, quantity, ticketTitle, ticketPrice
- **Resultado Esperado**: Status 201 para novo item, 200 para incremento de quantidade existente

#### Cenário 3.2: Processamento de Pagamento
- **Objetivo**: Validar processamento de pagamento
- **Endpoint**: `POST /api/payment`
- **Resultado Esperado**: Status 200, JSON com success, message, processingTime, timestamp

Esses requisitos funcionais foram validados por meio de testes que cobrem os principais fluxos de uso do sistema:

- **RF1 (Autenticação de Usuário)**: Fluxos de login e registro testados, incluindo casos de sucesso e falha.
- **RF2 (Visualização de Eventos)**: Testes realizados para listagem completa de eventos e busca individual por ID.
- **RF3 (Compra de Ingressos)**: Funcionalidades de adição ao carrinho e processamento de pagamento devidamente testadas.

Dessa forma, garantiu-se a cobertura dos cenários essenciais para o funcionamento do sistema.

Abaixo, serão descritos os cenários e o planejamento de todos os testes realizados, abrangendo testes funcionais, unitários e de integração. Cada requisito funcional foi validado por meio de cenários específicos, garantindo que os principais fluxos do sistema estejam cobertos e funcionando conforme esperado. 

Os testes foram planejados para contemplar tanto casos de sucesso quanto de falha, assegurando robustez e confiabilidade na aplicação.

## Planejamento e realização de testes unitários

### Teste 1: Autenticação - Login

**Cenários testados**:
- Login com credenciais válidas (200)
- Login com senha incorreta (401)
- Login com usuário inexistente (404)
- Tratamento de erro do banco de dados (400)

### Teste 2: Autenticação - Registro

**Cenários testados**:
- Criação de usuário com email novo (201)
- Tentativa de registro com email já cadastrado (409)
- Tratamento de erro inesperado (400/500)

### Teste 3: Eventos

**Cenários testados**:
- Listagem de eventos (200)
- Busca de evento por ID existente (200)
- Busca de evento por ID inexistente (404)

### Teste 4: Carrinho

**Cenários testados**:
- Validação de payload obrigatório (400)
- Criação de novo item no carrinho (201)
- Incremento de quantidade de item existente (200)
- Tratamento de erro do DynamoDB (500)

### Teste 5: Recuperação de Senha

**Cenários testados**:
- Atualização de senha com sucesso (200)
- Usuário não encontrado (404)

Os testes unitários foram implementados com sucesso, totalizando 14 cenários de teste que validam o funcionamento correto dos endpoints e o tratamento adequado de erros em cada microsserviço.

## Planejamento e realização de testes de integração

### Teste de Integração 1: Serviço de Eventos ↔ Banco de Dados

**Cenários testados**:
- Listagem de eventos com dados do seed (200)
- Busca de evento específico por ID (200 ou 404)
- Validação da estrutura de dados retornada

### Teste de Integração 2: Gateway de Pagamento

**Cenários testados**:
- Processamento de pagamento via gateway (200)
- Validação de tempo de processamento (≥10s)
- Validação da estrutura JSON de resposta

Os testes de integração foram executados com sucesso, validando a comunicação entre os microsserviços e o banco de dados, garantindo que os dados fluem corretamente através da arquitetura distribuída.

## Planejamento e realização de testes de microsserviço

### Teste de Contrato - Listagem de Eventos

**Cenários testados**:
- Validação de contrato da API de eventos
- Verificação de status 200 e content-type JSON
- Validação da estrutura mínima dos dados retornados (id, name)
- Garantia de que a resposta é um array

### Teste de Contrato - Busca de Evento por ID

**Cenários testados**:
- Validação de contrato para busca individual de eventos
- Verificação de status 200 ou 404 conforme existência do evento
- Validação de content-type JSON
- Validação da estrutura mínima dos dados (id, name) quando evento existe

### Teste de Endpoint de Eventos

**Cenários testados**:
- Requisição GET para `/api/events`
- Validação de status 200
- Verificação de funcionamento e estabilidade do endpoint

### Teste de Endpoint de Pagamento

**Cenários testados**:
- Requisição POST para `/api/payment`
- Validação de resposta retornando status 200 e contendo os campos: success (se funcionou corretamente, deve ser **true**), message, processingTime e timestamp.
- Verificação de funcionamento e estabilidade do endpoint

Os testes de microsserviço foram implementados com sucesso, abrangendo tanto a validação de contratos de API quanto testes básicos de performance. Os testes de contrato garantem que as APIs respeitam os formatos esperados de dados, enquanto os testes de performance validam o funcionamento básico dos endpoints.


## Como rodar

Pré-requisito
- Backend já em execução.

Unitários (executar por serviço)
- Auth/Register:
  - `cd apps/fullstack/backend/services/auth/register && npm install && npx jest --runInBand`
- Auth/Login:
  - `cd apps/fullstack/backend/services/auth/login && npm install && npx jest --runInBand`
- Cart/Create:
  - `cd apps/fullstack/backend/services/cart/create && npm install && npx jest --runInBand`
- Events (unit):
  - `cd apps/fullstack/backend/services/event/list && npm install && npx jest --runInBand --testPathIgnorePatterns external`

Integração e microsserviço (serviço↔banco, gateway↔serviço e serviços isolados)
- Executar os testes de uma vez (na pasta event/list):
  ```bash
  cd apps/fullstack/backend/services/event/list
  npm install
  export BASE_URL="http://<ENDERECO_DO_GATEWAY>:30080" && npx jest --runInBand
  ```

