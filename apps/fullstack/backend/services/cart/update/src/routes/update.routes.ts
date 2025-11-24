import { Router } from 'express';
import { dynamoDB, tableName } from '../db';
import { UpdateCartItemRequest } from '../model/cart.model';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'update-cart' });
});

// PUT /cart/:id - Atualizar item do carrinho
router.put('/cart/:id', async (req: any, res: any) => {
  const { id } = req.params;
  const { quantity, ticketTitle, ticketPrice }: UpdateCartItemRequest = req.body;

  // Validação básica
  if (!quantity && !ticketTitle && ticketPrice === undefined) {
    return res.status(400).json({
      success: false,
      error: "Pelo menos um campo deve ser fornecido para atualização: quantity, ticketTitle, ticketPrice"
    });
  }

  if (quantity !== undefined && quantity <= 0) {
    return res.status(400).json({
      success: false,
      error: "Quantidade deve ser maior que zero"
    });
  }

  try {
    // Verificar se o item existe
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
        error: "Item não encontrado no carrinho"
      });
    }

    // Construir expressão de atualização dinamicamente
    let updateExpression = 'SET updatedAt = :updatedAt';
    let expressionAttributeValues: any = {
      ':updatedAt': new Date().toISOString()
    };

    if (quantity !== undefined) {
      updateExpression += ', quantity = :quantity';
      expressionAttributeValues[':quantity'] = quantity;
    }

    if (ticketTitle) {
      updateExpression += ', ticketTitle = :ticketTitle';
      expressionAttributeValues[':ticketTitle'] = ticketTitle;
    }

    if (ticketPrice !== undefined) {
      updateExpression += ', ticketPrice = :ticketPrice';
      expressionAttributeValues[':ticketPrice'] = ticketPrice;
    }

    const updateParams = {
      TableName: tableName,
      Key: {
        id: id
      },
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    };

    const result = await dynamoDB.update(updateParams).promise();

    res.status(200).json({
      success: true,
      data: result.Attributes,
      message: "Item do carrinho atualizado com sucesso"
    });
  } catch (error: any) {
    console.error('Erro ao atualizar item do carrinho:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível atualizar o item do carrinho"
    });
  }
});

export default router;
