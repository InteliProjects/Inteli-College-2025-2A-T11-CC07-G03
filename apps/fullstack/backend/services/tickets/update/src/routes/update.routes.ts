import { Router } from 'express';
import { dynamoDB, tableName } from '../db';
import { UpdateTicketRequest } from '../model/ticket.model';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'update-ticket' });
});

// PUT /ticket/:id - Atualizar ticket
router.put('/ticket/:id', async (req: any, res: any) => {
  const { id } = req.params;
  const {
    ticketType,
    price,
    description,
    location,
    eventDate,
    availableQuantity
  }: UpdateTicketRequest = req.body;

  // Validação básica
  if (!ticketType && price === undefined && !description && !location && !eventDate && availableQuantity === undefined) {
    return res.status(400).json({
      success: false,
      error: "Pelo menos um campo deve ser fornecido para atualização"
    });
  }

  if (price !== undefined && price < 0) {
    return res.status(400).json({
      success: false,
      error: "Preço deve ser maior ou igual a zero"
    });
  }

  if (availableQuantity !== undefined && availableQuantity < 0) {
    return res.status(400).json({
      success: false,
      error: "Quantidade disponível deve ser maior ou igual a zero"
    });
  }

  try {
    // Verificar se o ticket existe
    const getParams = {
      TableName: tableName,
      Key: {
        id: id
      }
    };

    const getResult = await dynamoDB.get(getParams).promise();

    if (!getResult.Item) {
      return res.status(404).json({
        success: false,
        error: "Ticket não encontrado"
      });
    }

    // Construir expressão de atualização dinamicamente
    let updateExpression = 'SET updatedAt = :updatedAt';
    let expressionAttributeValues: any = {
      ':updatedAt': new Date().toISOString()
    };

    if (ticketType) {
      updateExpression += ', ticketType = :ticketType';
      expressionAttributeValues[':ticketType'] = ticketType;
    }

    if (price !== undefined) {
      updateExpression += ', price = :price';
      expressionAttributeValues[':price'] = price;
    }

    if (description !== undefined) {
      updateExpression += ', description = :description';
      expressionAttributeValues[':description'] = description;
    }

    if (location !== undefined) {
      updateExpression += ', #loc = :location';
      expressionAttributeValues[':location'] = location;
    }

    if (eventDate !== undefined) {
      updateExpression += ', eventDate = :eventDate';
      expressionAttributeValues[':eventDate'] = eventDate;
    }

    if (availableQuantity !== undefined) {
      updateExpression += ', availableQuantity = :availableQuantity';
      expressionAttributeValues[':availableQuantity'] = availableQuantity;
    }

    const updateParams: any = {
      TableName: tableName,
      Key: {
        id: id
      },
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };

    // Adicionar ExpressionAttributeNames se location foi atualizado (palavra reservada)
    if (location !== undefined) {
      updateParams.ExpressionAttributeNames = {
        '#loc': 'location'
      };
    }

    const result = await dynamoDB.update(updateParams).promise();

    res.status(200).json({
      success: true,
      data: result.Attributes,
      message: "Ticket atualizado com sucesso"
    });
  } catch (error: any) {
    console.error('Erro ao atualizar ticket:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível atualizar o ticket"
    });
  }
});

export default router;
