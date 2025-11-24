import { Router } from 'express';
import { dynamoDB, tableName } from '../db';

const router = Router();

// Health check endpoint
router.get('/health', (_req: any, res: any) => {
  res.status(200).json({ status: 'healthy', service: 'delete-cart' });
});

// DELETE /cart/:id - Deletar item específico do carrinho
router.delete('/cart/:id', async (req: any, res: any) => {
  const { id } = req.params;

  try {
    // Verificar se o item existe antes de deletar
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

    // Deletar o item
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
      message: "Item removido do carrinho com sucesso"
    });
  } catch (error: any) {
    console.error('Erro ao deletar item do carrinho:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível remover o item do carrinho"
    });
  }
});

// DELETE /cart/user/:userId - Limpar carrinho do usuário
router.delete('/cart/user/:userId', async (req: any, res: any) => {
  const { userId } = req.params;

  try {
    // Buscar todos os itens do usuário
    const scanParams = {
      TableName: tableName,
      FilterExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    };

    const scanResult = await dynamoDB.scan(scanParams).promise();
    
    if (!scanResult.Items || scanResult.Items.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Nenhum item encontrado no carrinho do usuário"
      });
    }

    // Deletar todos os itens encontrados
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
      message: `${scanResult.Items.length} itens removidos do carrinho`,
      deletedCount: scanResult.Items.length
    });
  } catch (error: any) {
    console.error('Erro ao limpar carrinho do usuário:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível limpar o carrinho do usuário"
    });
  }
});

// DELETE /cart - Limpar todo o carrinho (funcionalidade administrativa)
router.delete('/cart', async (_req: any, res: any) => {
  try {
    // Buscar todos os itens
    const scanParams = {
      TableName: tableName
    };

    const scanResult = await dynamoDB.scan(scanParams).promise();
    
    if (!scanResult.Items || scanResult.Items.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Carrinho já está vazio"
      });
    }

    // Deletar todos os itens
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
      message: `Todos os ${scanResult.Items.length} itens foram removidos do carrinho`,
      deletedCount: scanResult.Items.length
    });
  } catch (error: any) {
    console.error('Erro ao limpar todo o carrinho:', error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível limpar o carrinho"
    });
  }
});

export default router;
