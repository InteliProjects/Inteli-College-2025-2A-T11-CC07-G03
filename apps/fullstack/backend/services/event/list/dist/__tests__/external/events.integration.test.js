import axios from 'axios';
const baseUrl = process.env.BASE_URL || 'http://IP_EC2:30080';
describe('Integração serviço↔banco - Events', () => {
    it('GET /api/events → 200 e array com itens (seed)', async () => {
        const res = await axios.get(`${baseUrl}/api/events`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.data)).toBe(true);
        expect(res.data.length).toBeGreaterThan(0);
        expect(res.data[0]).toHaveProperty('id');
        expect(res.data[0]).toHaveProperty('name');
    });
    it('GET /api/events/1 → 200 ou 404 conforme seed', async () => {
        try {
            const res = await axios.get(`${baseUrl}/api/events/1`);
            expect([200]).toContain(res.status);
            expect(res.data).toHaveProperty('id');
            expect(res.data).toHaveProperty('name');
        }
        catch (err) {
            // axios lança em 404
            expect(err.response?.status).toBe(404);
        }
    });
});
