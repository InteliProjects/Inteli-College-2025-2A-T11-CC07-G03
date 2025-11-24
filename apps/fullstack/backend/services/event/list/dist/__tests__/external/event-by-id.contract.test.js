import axios from 'axios';
const baseUrl = process.env.BASE_URL || 'http://IP_EC2:30080';
describe('Contrato - Events by id', () => {
    it('GET /api/events/1 → 200/404; se 200 valida shape mínimo', async () => {
        try {
            const res = await axios.get(`${baseUrl}/api/events/1`);
            expect(res.status).toBe(200);
            expect(res.headers['content-type']).toContain('application/json');
            expect(res.data).toEqual(expect.objectContaining({
                id: expect.any(Number),
                name: expect.any(String),
            }));
        }
        catch (err) {
            expect(err.response?.status).toBe(404);
        }
    });
});
