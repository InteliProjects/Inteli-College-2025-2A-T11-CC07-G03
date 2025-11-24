import { Router } from 'express';
import { ScanCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, EVENTS_TABLE } from '../db/dynamodb.js';
import { Event } from '../model/event.model.js';

const router = Router();

// Listar todos os eventos
router.get('/events', async (_req, res) => {
  try {
    const command = new ScanCommand({
      TableName: EVENTS_TABLE,
    });

    const response = await docClient.send(command);
    const events = response.Items as Event[];
    
    res.json(events || []);
  } catch (err: any) {
    console.error('Erro ao listar eventos:', err);
    res.status(500).json({ error: err.message });
  }
});

// Buscar um evento por ID
router.get('/events/:id', async (req, res) => {
  try {
    const command = new GetCommand({
      TableName: EVENTS_TABLE,
      Key: {
        id: req.params.id,
      },
    });

    const response = await docClient.send(command);
    
    if (!response.Item) {
      return res.status(404).json({ error: 'Evento não encontrado' });
    }
    
    res.json(response.Item as Event);
  } catch (err: any) {
    console.error('Erro ao buscar evento:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;