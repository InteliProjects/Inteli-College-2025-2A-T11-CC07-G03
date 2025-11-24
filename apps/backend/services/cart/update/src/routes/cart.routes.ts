import { Router } from 'express';
import { Cart } from '../model/cart.model';

const router = Router();

// UPDATE item do carrinho
router.put('/cart/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { qtd, local, lote, meia, value } = req.body;

    const [updated] = await Cart.update(
      { qtd, local, lote, meia, value }, 
      { where: { id } }
    );

    if (updated === 0) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }

    const updatedItem = await Cart.findByPk(id);
    res.json(updatedItem);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
