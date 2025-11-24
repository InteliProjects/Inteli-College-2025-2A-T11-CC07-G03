import { Router } from 'express';
import { dynamoDB, tableName } from '../db';
import { CartItem } from '../model/cart.model';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'list-cart' });
});

// GET /cart - Listar todos os itens do carrinho
router.get('/cart', async (_req: any, res: any) => {
  try {
    const params = {
      TableName: tableName
    };

    const result = await dynamoDB.scan(params).promise();
    const cartItems: CartItem[] = result.Items as CartItem[];

    res.status(200).json({
      success: true,
      data: cartItems,
      count: cartItems.length
    });
  } catch (error: any) {
    console.error('Erro ao listar itens do carrinho:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || "Não foi possível listar os itens do carrinho" 
    });
  }
});

// GET /cart/:id - Buscar item específico do carrinho por ID
router.get('/cart/:id', async (req: any, res: any) => {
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
        error: "Item não encontrado no carrinho"
      });
    }

    const cartItem: CartItem = result.Item as CartItem;

    res.status(200).json({
      success: true,
      data: cartItem
    });
  } catch (error: any) {
    console.error('Erro ao buscar item do carrinho:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || "Não foi possível buscar o item do carrinho" 
    });
  }
});

// GET /cart/user/:userId - Listar itens do carrinho por usuário
router.get('/cart/user/:userId', async (req: any, res: any) => {
  const { userId } = req.params;

  try {
    const params = {
      TableName: tableName,
      FilterExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    };

    const result = await dynamoDB.scan(params).promise();
    const cartItems: CartItem[] = result.Items as CartItem[];

    res.status(200).json({
      success: true,
      data: cartItems,
      count: cartItems.length
    });
  } catch (error: any) {
    console.error('Erro ao listar itens do carrinho do usuário:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || "Não foi possível listar os itens do carrinho do usuário" 
    });
  }
});

export default router;
