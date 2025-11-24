import { Router } from 'express';
import { dynamoDB, tableName } from '../db';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'delete-ticket' });
});

// DELETE /ticket/:id - Deletar ticket específico
router.delete('/ticket/:id', async (req: any, res: any) => {
  const { id } = req.params;

  try {
    // Verificar se o ticket existe antes de deletar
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

    // Deletar o ticket
    const deleteParams = {
      TableName: tableName,
      Key: {
        id: id
      },
      ReturnValues: 'ALL_OLD'
    };

    const deleteResult = await dynamoDB.delete(deleteParams).promise();

    res.status(200).json({
      success: true,
      data: deleteResult.Attributes,
      message: "Ticket deletado com sucesso"
    });
  } catch (error: any) {
    console.error('Erro ao deletar ticket:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível deletar o ticket"
    });
  }
});

// DELETE /ticket/event/:eventId - Deletar todos os tickets de um evento
router.delete('/ticket/event/:eventId', async (req: any, res: any) => {
  const { eventId } = req.params;

  try {
    // Buscar todos os tickets do evento
    const queryParams = {
      TableName: tableName,
      IndexName: 'eventId-index',
      KeyConditionExpression: 'eventId = :eventId',
      ExpressionAttributeValues: {
        ':eventId': eventId
      }
    };

    const queryResult = await dynamoDB.query(queryParams).promise();

    if (!queryResult.Items || queryResult.Items.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Nenhum ticket encontrado para este evento"
      });
    }

    // Deletar todos os tickets encontrados
    const deletePromises = queryResult.Items.map((item: any) => {
      const deleteParams = {
        TableName: tableName,
        Key: {
          id: item.id
        }
      };
      return dynamoDB.delete(deleteParams).promise();
    });

    await Promise.all(deletePromises);

    res.status(200).json({
      success: true,
      message: `${queryResult.Items.length} tickets deletados`,
      deletedCount: queryResult.Items.length
    });
  } catch (error: any) {
    console.error('Erro ao deletar tickets do evento:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível deletar os tickets do evento"
    });
  }
});

// DELETE /ticket - Deletar todos os tickets (funcionalidade administrativa)
router.delete('/ticket', async (_req: any, res: any) => {
  try {
    // Buscar todos os tickets
    const scanParams = {
      TableName: tableName
    };

    const scanResult = await dynamoDB.scan(scanParams).promise();

    if (!scanResult.Items || scanResult.Items.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Não há tickets para deletar"
      });
    }

    // Deletar todos os tickets
    const deletePromises = scanResult.Items.map((item: any) => {
      const deleteParams = {
        TableName: tableName,
        Key: {
          id: item.id
        }
      };
      return dynamoDB.delete(deleteParams).promise();
    });

    await Promise.all(deletePromises);

    res.status(200).json({
      success: true,
      message: `Todos os ${scanResult.Items.length} tickets foram deletados`,
      deletedCount: scanResult.Items.length
    });
  } catch (error: any) {
    console.error('Erro ao deletar todos os tickets:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível deletar os tickets"
    });
  }
});

export default router;
