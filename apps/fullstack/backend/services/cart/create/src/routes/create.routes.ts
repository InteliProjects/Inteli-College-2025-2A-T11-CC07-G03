import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { dynamoDB, tableName } from '../db';
import { CartItem, CreateCartItemRequest } from '../model/cart.model';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'create-cart' });
});

// POST /cart - Criar novo item no carrinho
router.post('/cart', async (req: any, res: any) => {
  const { userId, ticketId, quantity, ticketTitle, ticketPrice }: CreateCartItemRequest = req.body;

  // Validação básica
  if (!userId || !ticketId || !quantity || !ticketTitle || ticketPrice === undefined) {
    return res.status(400).json({
      success: false,
      error: "Todos os campos são obrigatórios: userId, ticketId, quantity, ticketTitle, ticketPrice"
    });
  }

  if (quantity <= 0) {
    return res.status(400).json({
      success: false,
      error: "Quantidade deve ser maior que zero"
    });
  }

  try {
    // Verificar se o item já existe no carrinho
    const existingParams = {
      TableName: tableName,
      FilterExpression: 'userId = :userId AND ticketId = :ticketId',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':ticketId': ticketId
      }
    };

    const existingResult = await dynamoDB.scan(existingParams).promise();
    
    if (existingResult.Items && existingResult.Items.length > 0) {
      // Atualizar quantidade se já existir
      const existingItem = existingResult.Items[0] as CartItem;
      const updateParams = {
        TableName: tableName,
        Key: {
          id: existingItem.id
        },
        UpdateExpression: 'SET quantity = quantity + :quantity, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':quantity': quantity,
          ':updatedAt': new Date().toISOString()
        },
        ReturnValues: 'ALL_NEW'
      };

      const updateResult = await dynamoDB.update(updateParams).promise();
      
      return res.status(200).json({
        success: true,
        data: updateResult.Attributes,
        message: "Quantidade atualizada no carrinho"
      });
    }

    // Criar novo item
    const cartItem: CartItem = {
      id: uuidv4(),
      userId,
      ticketId,
      quantity,
      ticketTitle,
      ticketPrice,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const params = {
      TableName: tableName,
      Item: cartItem
    };

    await dynamoDB.put(params).promise();

    res.status(201).json({
      success: true,
      data: cartItem,
      message: "Item adicionado ao carrinho com sucesso"
    });
  } catch (error: any) {
    console.error('Erro ao criar item no carrinho:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível adicionar o item ao carrinho"
    });
  }
});

export default router;
