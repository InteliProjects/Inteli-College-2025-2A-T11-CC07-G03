import { Router } from 'express';
import { Cart } from '../model/cart.model';

const router = Router();

/**
 * Remover item do carrinho por ID
 */
router.delete('/cart/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: 'ID inválido' });

    const item = await Cart.findByPk(id);
    if (!item) return res.status(404).json({ error: 'Item não encontrado' });

    await item.destroy();
    return res.json({ message: 'Item removido do carrinho' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message ?? 'Erro interno' });
  }
});

// healthcheck
router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'cart-remove' }));

export default router;
