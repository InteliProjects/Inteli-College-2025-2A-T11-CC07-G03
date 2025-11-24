import express from 'express';
import request from 'supertest';
import routes from '../routes/create.routes';

jest.mock('../db', () => ({
  dynamoDB: {
    scan: jest.fn(),
    put: jest.fn(),
    update: jest.fn(),
  },
  tableName: 'cart-items',
}));

describe('POST /cart (create)', () => {
  const app = express();
  app.use(express.json());
  app.use(routes);

  const { dynamoDB } = jest.requireMock('../db');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('valida payload obrigatório (400)', async () => {
    const res = await request(app).post('/cart').send({ userId: 'u1' });
    expect(res.status).toBe(400);
  });

  it('cria novo item quando não existe (201)', async () => {
    (dynamoDB.scan as jest.Mock).mockReturnValue({ promise: async () => ({ Items: [] }) });
    (dynamoDB.put as jest.Mock).mockReturnValue({ promise: async () => ({}) });

    const res = await request(app).post('/cart').send({
      userId: 'u1',
      ticketId: 't1',
      quantity: 2,
      ticketTitle: 'Show',
      ticketPrice: 100,
    });

    expect(res.status).toBe(201);
    expect(dynamoDB.put).toHaveBeenCalled();
  });

  it('incrementa quantidade quando item já existe (200)', async () => {
    (dynamoDB.scan as jest.Mock).mockReturnValue({ promise: async () => ({ Items: [{ id: 'x', userId: 'u1', ticketId: 't1' }] }) });
    (dynamoDB.update as jest.Mock).mockReturnValue({ promise: async () => ({ Attributes: { id: 'x', quantity: 3 } }) });

    const res = await request(app).post('/cart').send({
      userId: 'u1',
      ticketId: 't1',
      quantity: 1,
      ticketTitle: 'Show',
      ticketPrice: 100,
    });

    expect(res.status).toBe(200);
    expect(dynamoDB.update).toHaveBeenCalled();
  });

  it('retorna 500 quando DynamoDB falha no put', async () => {
    (dynamoDB.scan as jest.Mock).mockReturnValue({ promise: async () => ({ Items: [] }) });
    (dynamoDB.put as jest.Mock).mockReturnValue({ promise: async () => { throw new Error('DDB down')}});

    const res = await request(app).post('/cart').send({
      userId: 'u1',
      ticketId: 't1',
      quantity: 2,
      ticketTitle: 'Show',
      ticketPrice: 100,
    });

    expect(res.status).toBe(500);
  });
});


