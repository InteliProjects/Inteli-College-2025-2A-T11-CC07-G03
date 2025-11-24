# Guia de Testes dos Endpoints da API

Este guia mostra como testar todos os endpoints dos microsserviços através do Nginx Gateway.

## Pré-requisitos

- Cluster Kubernetes rodando com todos os serviços deployados
- Acesso ao NodePort 30080 (ou IP público da máquina)
- curl ou Postman instalado

## URL Base

```bash
# Local (Docker)
BASE_URL="http://localhost:30080"

# EC2 ou servidor remoto
BASE_URL="http://<SEU_IP>:30080"
```

---

## 1. Auth Services (PostgreSQL)

### 1.1 Register (Criar Usuário)

**Endpoint:** `POST /api/auth/register`
**Rota interna:** `/auth/register`

```bash
curl -X POST ${BASE_URL}/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "João Silva",
    "email": "joao@example.com",
    "password": "senha123"
  }'
```

**Resposta esperada (201):**
```json
{
  "id": 1,
  "username": "João Silva",
  "email": "joao@example.com",
  "password": "$2b$10$...",
  "createdAt": "2025-09-30T...",
  "updatedAt": "2025-09-30T..."
}
```

**Resposta de erro (409 - Usuário já existe):**
```json
{
  "error": "email de usuário já cadastrado"
}
```

### 1.2 Login

**Endpoint:** `POST /api/auth/login`
**Rota interna:** `/auth/login`

```bash
curl -X POST ${BASE_URL}/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "password": "senha123"
  }'
```

**Resposta esperada (200):**
```json
{
  "message": "Login bem-sucedido"
}
```

**Respostas de erro:**
- `404`: `{"error": "Usuário não encontrado"}`
- `401`: `{"error": "Senha incorreta"}`

### 1.3 Reset Password

**Endpoint:** `POST /api/auth/reset-password`
**Rota interna:** `/auth/reset-password`

```bash
curl -X POST ${BASE_URL}/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "newPassword": "novaSenha456"
  }'
```

**Resposta esperada (200):**
```json
{
  "message": "Senha atualizada com sucesso"
}
```

**Respostas de erro:**
- `404`: `{"error": "Usuário não encontrado"}`
- `500`: `{"error": "Não foi possível atualizar a senha"}`

### 1.4 Delete User

**Endpoint:** `POST /api/auth/delete` *(não é DELETE!)*
**Rota interna:** `/auth/delete-user`

```bash
curl -X POST ${BASE_URL}/api/auth/delete \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "password": "senha123"
  }'
```

**Resposta esperada (200):**
```json
{
  "message": "Usuário deletado com sucesso"
}
```

**Respostas de erro:**
- `404`: `{"error": "Usuário não encontrado"}`
- `401`: `{"error": "Senha incorreta"}`
- `500`: `{"error": "Não foi possível deletar o usuário"}`

---

## 2. Events Service

### 2.1 Listar Eventos

```bash
curl -X GET ${BASE_URL}/api/events
```

### 2.2 Buscar Evento por ID

```bash
curl -X GET ${BASE_URL}/api/events/1
```

---

## 3. Payment Service (Mock)

### 3.1 Processar Pagamento

```bash
curl -X POST ${BASE_URL}/api/payment \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100.00,
    "cardNumber": "4111111111111111",
    "cardHolder": "JOAO SILVA",
    "expiryDate": "12/25",
    "cvv": "123"
  }'
```

**Resposta esperada:**
```json
{
  "status": "approved",
  "transactionId": "txn_123456",
  "amount": 100.00,
  "timestamp": "2025-09-30T..."
}
```

---

## 4. Cart Services (DynamoDB)

### 4.1 Create Cart Item

**Endpoint:** `POST /api/cart/create`
**Rota interna:** `/cart`

```bash
curl -X POST ${BASE_URL}/api/cart/create \
  -H "Content-Type: application/json" \
  -d '{

    "userId": "user123",
    "ticketId": "ticket456",
    "ticketTitle": "Ingresso Workshop",
    "quantity": 2,
    "ticketPrice": 100.00
  }'
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "abc-123-def",
    "userId": "user123",
    "ticketId": "ticket456",
    "ticketTitle": "Ingresso Workshop",
    "quantity": 2,
    "ticketPrice": 100.00,
    "createdAt": "2025-10-01T...",
    "updatedAt": "2025-10-01T..."
  },
  "message": "Item adicionado ao carrinho com sucesso"
}
```

### 4.2 List All Carts

**Endpoint:** `GET /api/cart/list`
**Rota interna:** `/cart`

```bash
curl -X GET ${BASE_URL}/api/cart/list
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc-123-def",
      "userId": "user123",
      "ticketId": "ticket456",
      "ticketTitle": "Ingresso Workshop",
      "quantity": 2,
      "ticketPrice": 100.00
    }
  ],
  "count": 1
}
```

### 4.3 Get Cart Item by ID

**Endpoint:** `GET /api/cart/list/:id`
**Rota interna:** `/cart/:id`

```bash
curl -X GET ${BASE_URL}/api/cart/list/abc-123-def
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "abc-123-def",
    "userId": "user123",
    "ticketId": "ticket456",
    "ticketTitle": "Ingresso Workshop",
    "quantity": 2,
    "ticketPrice": 100.00
  }
}
```

### 4.4 List Cart by User

**Endpoint:** `GET /api/cart/list/user/:userId`
**Rota interna:** `/cart/user/:userId`

```bash
curl -X GET ${BASE_URL}/api/cart/list/user/user123
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc-123-def",
      "ticketId": "ticket456",
      "ticketTitle": "Ingresso Workshop",
      "quantity": 2,
      "ticketPrice": 100.00
    }
  ],
  "count": 1
}
```

### 4.5 Update Cart Item

**Endpoint:** `PUT /api/cart/update/:id`
**Rota interna:** `/cart/:id`

```bash
curl -X PUT ${BASE_URL}/api/cart/update/abc-123-def \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 3
  }'
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "abc-123-def",
    "userId": "user123",
    "ticketId": "ticket456",
    "ticketTitle": "Ingresso Workshop",
    "quantity": 3,
    "ticketPrice": 100.00,
    "updatedAt": "2025-10-01T..."
  },
  "message": "Item do carrinho atualizado com sucesso"
}
```

### 4.6 Delete Cart Item by ID

**Endpoint:** `DELETE /api/cart/delete/:id`
**Rota interna:** `/cart/:id`

```bash
curl -X DELETE ${BASE_URL}/api/cart/delete/abc-123-def
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "abc-123-def",
    "userId": "user123",
    "ticketId": "ticket456",
    "ticketTitle": "Ingresso Workshop",
    "quantity": 3,
    "ticketPrice": 100.00
  },
  "message": "Item removido do carrinho com sucesso"
}
```

### 4.7 Clear User Cart

**Endpoint:** `DELETE /api/cart/delete/user/:userId`
**Rota interna:** `/cart/user/:userId`

```bash
curl -X DELETE ${BASE_URL}/api/cart/delete/user/user123
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "3 itens removidos do carrinho",
  "deletedCount": 3
}
```

**Resposta de erro (404):**
```json
{
  "success": false,
  "error": "Nenhum item encontrado no carrinho do usuário"
}
```

### 4.8 Clear All Carts (Admin)

**Endpoint:** `DELETE /api/cart/delete/all`
**Rota interna:** `/cart`

```bash
curl -X DELETE ${BASE_URL}/api/cart/delete/all
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "Todos os 10 itens foram removidos do carrinho",
  "deletedCount": 10
}
```

**Resposta quando vazio:**
```json
{
  "success": true,
  "message": "Carrinho já está vazio"
}
```

---

## 5. Ticket Services

### 5.1 Create Ticket

**Endpoint:** `POST /api/ticket/create`
**Rota interna:** `/ticket`

```bash
curl -X POST ${BASE_URL}/api/ticket/create \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "1",
    "eventName": "Rock Arena Spectacle",
    "ticketType": "VIP",
    "price": 150.00,
    "availableQuantity": 50
  }'
```

**Resposta esperada (201):**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-123",
    "eventId": "event123",
    "eventName": "Workshop de Tecnologia",
    "ticketType": "VIP",
    "price": 150.00,
    "availableQuantity": 50,
    "createdAt": "2025-10-01T...",
    "updatedAt": "2025-10-01T..."
  },
  "message": "Ticket criado com sucesso"
}
```

**Resposta de erro (400):**
```json
{
  "success": false,
  "error": "Todos os campos são obrigatórios: eventId, eventTitle, ticketType, price, availableQuantity"
}
```

### 5.2 List All Tickets

**Endpoint:** `GET /api/ticket/list`
**Rota interna:** `/ticket`

```bash
curl -X GET ${BASE_URL}/api/ticket/list
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "id": "ticket-uuid-123",
      "eventId": "event123",
      "eventName": "Workshop",
      "ticketType": "VIP",
      "price": 150.00,
      "availableQuantity": 50,
      "createdAt": "2025-10-01T...",
      "updatedAt": "2025-10-01T..."
    }
  ],
  "count": 1
}
```

### 5.3 Get Ticket by ID

**Endpoint:** `GET /api/ticket/list/:id`
**Rota interna:** `/ticket/:id`

```bash
curl -X GET ${BASE_URL}/api/ticket/list/ticket-uuid-123
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-123",
    "eventId": "event123",
    "eventTitle": "Workshop de Tecnologia",
    "ticketType": "VIP",
    "price": 150.00,
    "availableQuantity": 50
  }
}
```

**Resposta de erro (404):**
```json
{
  "success": false,
  "error": "Ticket não encontrado"
}
```

### 5.4 List Tickets by Event

**Endpoint:** `GET /api/ticket/list/event/:eventId`
**Rota interna:** `/ticket/event/:eventId`

```bash
curl -X GET ${BASE_URL}/api/ticket/list/event/event123
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "id": "ticket-uuid-123",
      "eventId": "event123",
      "eventName": "Workshop de Tecnologia",
      "ticketType": "VIP",
      "price": 150.00,
      "availableQuantity": 50
    },
    {
      "id": "ticket-uuid-456",
      "eventId": "event123",
      "eventName": "Workshop de Tecnologia",
      "ticketType": "Standard",
      "price": 80.00,
      "availableQuantity": 100
    }
  ],
  "count": 2
}
```

### 5.5 Update Ticket

**Endpoint:** `PUT /api/ticket/update/:id`
**Rota interna:** `/ticket/:id`

```bash
curl -X PUT ${BASE_URL}/api/ticket/update/ticket-uuid-123 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 180.00,
    "availableQuantity": 40
  }'
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-123",
    "eventId": "event123",
    "eventTitle": "Workshop de Tecnologia",
    "ticketType": "VIP",
    "price": 180.00,
    "availableQuantity": 40,
    "updatedAt": "2025-10-01T..."
  },
  "message": "Ticket atualizado com sucesso"
}
```

**Resposta de erro (400):**
```json
{
  "success": false,
  "error": "Pelo menos um campo deve ser fornecido para atualização"
}
```

**Resposta de erro (404):**
```json
{
  "success": false,
  "error": "Ticket não encontrado"
}
```

### 5.6 Delete Ticket by ID

**Endpoint:** `DELETE /api/ticket/delete/:id`
**Rota interna:** `/ticket/:id`

```bash
curl -X DELETE ${BASE_URL}/api/ticket/delete/ticket-uuid-123
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "ticket-uuid-123",
    "eventId": "event123",
    "ticketTitle": "Workshop de Tecnologia",
    "ticketType": "VIP",
    "price": 180.00
  },
  "message": "Ticket deletado com sucesso"
}
```

**Resposta de erro (404):**
```json
{
  "success": false,
  "error": "Ticket não encontrado"
}
```

### 5.7 Delete Tickets by Event

**Endpoint:** `DELETE /api/ticket/delete/event/:eventId`
**Rota interna:** `/ticket/event/:eventId`

```bash
curl -X DELETE ${BASE_URL}/api/ticket/delete/event/event123
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "2 tickets do evento foram deletados",
  "deletedCount": 2
}
```

**Resposta de erro (404):**
```json
{
  "success": false,
  "error": "Nenhum ticket encontrado para este evento"
}
```

### 5.8 Delete All Tickets (Admin)

**Endpoint:** `DELETE /api/ticket/delete/all`
**Rota interna:** `/ticket`

```bash
curl -X DELETE ${BASE_URL}/api/ticket/delete/all
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "Todos os 10 tickets foram deletados",
  "deletedCount": 10
}
```

**Resposta quando vazio:**
```json
{
  "success": true,
  "message": "Não há tickets para deletar"
}
```

---

## 6. Health Check

### 6.1 Verificar se o Gateway está funcionando

```bash
curl ${BASE_URL}/health
```

**Resposta esperada:**
```
healthy
```

---