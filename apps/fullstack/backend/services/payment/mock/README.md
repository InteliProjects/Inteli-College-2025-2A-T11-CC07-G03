# Payment Mock Service

Microsserviço mock para simular processamento de pagamentos com delay aleatório.

## Funcionalidades

- **Endpoint único**: `POST /payment`
- **Delay aleatório**: Entre 10 e 30 segundos
- **Resposta**: Sucesso (200) após o delay
- **Health Check**: `GET /health`

## Como usar

### Localmente
```bash
npm install
npm run dev
```

### Com Docker
O serviço será automaticamente construído e executado quando o docker-compose for iniciado.

## Endpoints

### POST /api/payment
Simula o processamento de um pagamento com delay aleatório.

**Resposta de sucesso:**
```json
{
  "success": true,
  "message": "Pagamento processado com sucesso",
  "processingTime": "15.234 segundos",
  "timestamp": "2025-09-11T10:30:45.123Z"
}
```

### GET /health
Health check do serviço.

**Resposta:**
```json
{
  "status": "healthy",
  "service": "payment-mock"
}
```

## Configuração

- **Porta**: 5001
- **Delay mínimo**: 10 segundos
- **Delay máximo**: 30 segundos
- **Timeout do Nginx**: 40 segundos (configurado para suportar o delay máximo)
