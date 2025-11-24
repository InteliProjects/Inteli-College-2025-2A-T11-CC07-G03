import express from 'express';
import request from 'supertest';
import routes from '../routes/event.routes';
jest.mock('../model/event.model', () => {
    class EventMock {
        static findAll = jest.fn();
        static findByPk = jest.fn();
    }
    return { Event: EventMock };
});
describe('Events routes', () => {
    const app = express();
    app.use(express.json());
    app.use(routes);
    const { Event } = jest.requireMock('../model/event.model');
    beforeEach(() => jest.clearAllMocks());
    it('GET /events retorna lista (200)', async () => {
        Event.findAll.mockResolvedValue([{ id: 1, name: 'Rock' }]);
        const res = await request(app).get('/events');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
    it('GET /events/:id retorna 404 se não encontrado', async () => {
        Event.findByPk.mockResolvedValue(null);
        const res = await request(app).get('/events/999');
        expect(res.status).toBe(404);
    });
    it('GET /events/:id retorna evento quando encontrado', async () => {
        Event.findByPk.mockResolvedValue({ id: 2, name: 'Pop' });
        const res = await request(app).get('/events/2');
        expect(res.status).toBe(200);
        expect(res.body.id).toBe(2);
    });
});
