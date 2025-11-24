import axios from 'axios';
const baseUrl = process.env.BASE_URL || 'http://IP_EC2:30080';
describe('Contrato - Events', () => {
    it('GET /api/events → 200, JSON e shape mínimo', async () => {
        const res = await axios.get(`${baseUrl}/api/events`);
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('application/json');
        const data = res.data;
        expect(Array.isArray(data)).toBe(true);
        if (data.length) {
            expect(data[0]).toEqual(expect.objectContaining({
                id: expect.any(Number),
                name: expect.any(String),
            }));
        }
    });
});
