import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { dynamoDB, tableName } from '../db';
import { Ticket, CreateTicketRequest } from '../model/ticket.model';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'create-ticket' });
});

// POST /ticket - Criar novo ticket
router.post('/ticket', async (req: any, res: any) => {
  const {
    eventId,
    eventName,
    ticketType,
    price,
    description,
    location,
    eventDate,
    availableQuantity
  }: CreateTicketRequest = req.body;

  // Validação básica
  if (!eventId || !eventName || !ticketType || price === undefined || availableQuantity === undefined) {
    return res.status(400).json({
      success: false,
      error: "Campos obrigatórios: eventId, eventName, ticketType, price, availableQuantity"
    });
  }

  if (price < 0 || availableQuantity < 0) {
    return res.status(400).json({
      success: false,
      error: "Preço e quantidade devem ser maiores ou iguais a zero"
    });
  }

  try {
    const ticket: Ticket = {
      id: uuidv4(),
      eventId,
      eventName,
      ticketType,
      price,
      description,
      location,
      eventDate,
      availableQuantity,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const params = {
      TableName: tableName,
      Item: ticket
    };

    await dynamoDB.put(params).promise();

    res.status(201).json({
      success: true,
      data: ticket,
      message: "Ticket criado com sucesso"
    });
  } catch (error: any) {
    console.error('Erro ao criar ticket:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível criar o ticket"
    });
  }
});

export default router;
