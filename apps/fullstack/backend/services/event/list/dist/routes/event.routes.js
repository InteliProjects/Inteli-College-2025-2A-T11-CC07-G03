import { Router } from 'express';
import { Event } from '../model/event.model'; // caminho ajustado
const router = Router();
// Listar todos os eventos
router.get('/events', async (_req, res) => {
    try {
        const events = await Event.findAll();
        res.json(events);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Buscar um evento por ID
router.get('/events/:id', async (req, res) => {
    try {
        const event = await Event.findByPk(req.params.id);
        if (!event) {
            return res.status(404).json({ error: 'Evento não encontrado' });
        }
        res.json(event);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export default router;
