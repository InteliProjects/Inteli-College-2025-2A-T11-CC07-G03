import { Router } from 'express';
import { Cart } from '../model/cart.model';
import axios from 'axios';

const router = Router();

const EVENTS_SERVICE_URL = process.env.EVENTS_SERVICE_URL || 'http://events-service:3005';

// GET /cart - lista carrinho com info de eventos
router.get('/cart', async (_req, res) => {
  try {
    const items = await Cart.findAll();

    const result = await Promise.all(
      items.map(async (item: Cart) => {
        try {
          const eventResponse = await axios.get(`${EVENTS_SERVICE_URL}/events/${item.event_id}`);
          const event = eventResponse.data;

          return {
            id: item.id,
            event_id: item.event_id,
            local: item.local,
            lote: item.lote,
            meia: item.meia,
            value: item.value,
            qtd: item.qtd,
            event_name: event.name,
            date: event.date,
            localization: event.localization,
            image: event.image,
          };
        } catch {
          // fallback se evento não encontrado
          return item.toJSON();
        }
      })
    );

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /cart/:id - lista item específico
router.get('/cart/:id', async (req, res) => {
  try {
    const item = await Cart.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }

    try {
      const eventResponse = await axios.get(`${EVENTS_SERVICE_URL}/events/${item.event_id}`);
      const event = eventResponse.data;

      return res.json({
        id: item.id,
        event_id: item.event_id,
        local: item.local,
        lote: item.lote,
        meia: item.meia,
        value: item.value,
        qtd: item.qtd,
        event_name: event.name,
        date: event.date,
        localization: event.localization,
        image: event.image,
      });
    } catch {
      return res.json(item.toJSON());
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
