jest.setTimeout(60000);
import axios from 'axios';
const baseUrl = process.env.BASE_URL || 'http://IP_EC2:30080';
describe('Integração serviço↔serviço - Nginx → Payment Mock', () => {
    it('POST /api/payment → 200 e JSON esperado', async () => {
        const started = Date.now();
        const res = await axios.post(`/api/payment`);
        const elapsed = (Date.now() - started) / 1000;
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('application/json');
        expect(res.data).toMatchObject({
            success: true,
            message: expect.any(String),
            processingTime: expect.any(String),
            timestamp: expect.any(String),
        });
        expect(elapsed).toBeGreaterThanOrEqual(10);
    });
});
