import axios from 'axios';
const baseUrl = process.env.BASE_URL || 'http://IP_EC2:30080';
describe('Gateway - health', () => {
    it('GET /health → 200 e texto', async () => {
        const res = await axios.get(`${baseUrl}/health`);
        expect(res.status).toBe(200);
        expect(typeof res.data).toBe('string');
    });
});
