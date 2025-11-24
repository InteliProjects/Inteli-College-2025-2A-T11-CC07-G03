import { Router } from 'express';
import { Cart } from '../model/cart.model';

const router = Router();

router.post('/cart', async (req, res) => {
  try {
    const { event_id, local, lote, meia = false, value, qtd = 1 } = req.body;

    if (!event_id || !local || !lote || !value) {
      return res.status(400).json({ error: 'event_id, local, lote e value são obrigatórios' });
    }

    const item = await Cart.create({
      event_id: Number(event_id),
      local,
      lote,
      meia: Boolean(meia),
      value: Number(value),
      qtd: Number(qtd),
    });

    res.status(201).json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;