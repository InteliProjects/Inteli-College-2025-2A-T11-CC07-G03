# Microsserviços de Cart - Sistema de Carrinho de Compras

Este projeto implementa um sistema completo de gerenciamento de carrinho de compras usando microsserviços, com DynamoDB como banco de dados.

## Arquitetura

### Microsserviços Implementados

| Serviço | Porta | Função | Endpoints |
|---------|-------|---------|-----------|
| **LIST** | 4001 | Listar/Buscar | `GET /cart`, `GET /cart/:id`, `GET /cart/user/:userId` |
| **CREATE** | 4002 | Criar itens | `POST /cart` |
| **UPDATE** | 4003 | Atualizar itens | `PUT /cart/:id` |
| **DELETE** | 4004 | Remover itens | `DELETE /cart/:id`, `DELETE /cart/user/:userId`, `DELETE /cart` |

### Tecnologias Utilizadas

- **Node.js + TypeScript** - Runtime e linguagem
- **Express.js** - Framework web
- **AWS SDK v2** - Cliente DynamoDB
- **DynamoDB Local** - Banco de dados NoSQL local
- **Docker** - Containerização
- **Docker Compose** - Orquestração

## Modelo de Dados

```typescript
interface CartItem {
  id: string;           // UUID único
  userId: string;       // ID do usuário
  ticketId: string;     // ID do ticket (mockado)
  quantity: number;     // Quantidade de itens
  ticketTitle: string;  // Nome do evento
  ticketPrice: number;  // Preço unitário
  createdAt: string;    // Data de criação
  updatedAt: string;    // Data de atualização
}
```

## Como Usar

### Pré-requisitos

- Docker e Docker Compose
- Make (opcional, para comandos facilitados)

### Inicialização Rápida

```bash
# Clonar e navegar para o diretório
cd apps/fullstack/backend/services/cart/

# Iniciar todos os serviços
make start

# Aguardar inicialização e testar
make test
```

### Comandos Disponíveis

```bash
make help        # Ver todos os comandos disponíveis
make start       # Iniciar todos os microsserviços
make stop        # Parar todos os serviços
make build       # Build das imagens Docker
make test        # Executar testes dos endpoints
make logs        # Ver logs de todos os serviços
make clean       # Limpar containers e volumes
make restart     # Restart completo
make status      # Status dos serviços
```

## API Endpoints

### 1. LIST Service (Porta 4001)

#### Listar todos os itens do carrinho
```bash
GET http://localhost:4001/cart
```

**Resposta:**
```json
{
  "success": true,
  "data": [...],
  "count": 2
}
```

#### Buscar item por ID
```bash
GET http://localhost:4001/cart/{itemId}
```

#### Listar itens por usuário
```bash
GET http://localhost:4001/cart/user/{userId}
```

### 2. CREATE Service (Porta 4002)

#### Criar novo item no carrinho
```bash
POST http://localhost:4002/cart
Content-Type: application/json

{
  "userId": "user123",
  "ticketId": "ticket456",
  "quantity": 2,
  "ticketTitle": "Show Rock Festival",
  "ticketPrice": 150.00
}
```

### 3. UPDATE Service (Porta 4003)

#### Atualizar item do carrinho
```bash
PUT http://localhost:4003/cart/{itemId}
Content-Type: application/json

{
  "quantity": 5,
  "ticketTitle": "Novo Título",
  "ticketPrice": 200.00
}
```

### 4. DELETE Service (Porta 4004)

#### Remover item específico
```bash
DELETE http://localhost:4004/cart/{itemId}
```

#### Limpar carrinho do usuário
```bash
DELETE http://localhost:4004/cart/user/{userId}
```

#### Limpar todo o carrinho (admin)
```bash
DELETE http://localhost:4004/cart
```

##  Configuração

### Variáveis de Ambiente (.env)

```bash
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_SESSION_TOKEN=
DYNAMODB_TABLE_NAME=cart-items

# Service Ports
LIST_CART_PORT=4001
CREATE_CART_PORT=4002
UPDATE_CART_PORT=4003
DELETE_CART_PORT=4004

```