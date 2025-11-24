import { Router } from 'express';
import { dynamoDB, tableName } from '../db';
import { Ticket } from '../model/ticket.model';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'list-ticket' });
});

// GET /ticket - Listar todos os tickets
router.get('/ticket', async (_req: any, res: any) => {
  try {
    const params = {
      TableName: tableName
    };

    const result = await dynamoDB.scan(params).promise();
    const tickets: Ticket[] = result.Items as Ticket[];

    res.status(200).json({
      success: true,
      data: tickets,
      count: tickets.length
    });
  } catch (error: any) {
    console.error('Erro ao listar tickets:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível listar os tickets"
    });
  }
});

// GET /ticket/:id - Buscar ticket específico por ID
router.get('/ticket/:id', async (req: any, res: any) => {
  const { id } = req.params;

  try {
    const params = {
      TableName: tableName,
      Key: {
        id: id
      }
    };

    const result = await dynamoDB.get(params).promise();

    if (!result.Item) {
      return res.status(404).json({
        success: false,
        error: "Ticket não encontrado"
      });
    }

    const ticket: Ticket = result.Item as Ticket;

    res.status(200).json({
      success: true,
      data: ticket
    });
  } catch (error: any) {
    console.error('Erro ao buscar ticket:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível buscar o ticket"
    });
  }
});

// GET /ticket/event/:eventId - Listar tickets por evento
router.get('/ticket/event/:eventId', async (req: any, res: any) => {
  const { eventId } = req.params;

  try {
    const params = {
      TableName: tableName,
      IndexName: 'eventId-index',
      KeyConditionExpression: 'eventId = :eventId',
      ExpressionAttributeValues: {
        ':eventId': eventId
      }
    };

    const result = await dynamoDB.query(params).promise();
    const tickets: Ticket[] = result.Items as Ticket[];

    res.status(200).json({
      success: true,
      data: tickets,
      count: tickets.length
    });
  } catch (error: any) {
    console.error('Erro ao listar tickets do evento:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível listar os tickets do evento"
    });
  }
});

export default router;
