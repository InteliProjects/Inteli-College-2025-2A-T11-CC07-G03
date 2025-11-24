import express from 'express';
import request from 'supertest';
import routes from '../routes/login.routes';

jest.mock('../model/user.model', () => {
  class UserMock {
    static findOne = jest.fn();
  }
  return { User: UserMock };
});

jest.mock('bcrypt', () => ({
  compare: jest.fn(async (pwd: string, hash: string) => hash === 'hashed:' + pwd),
}));

describe('POST /auth/login', () => {
  const app = express();
  app.use(express.json());
  app.use(routes);

  const { User } = jest.requireMock('../model/user.model');
  const bcrypt = jest.requireMock('bcrypt');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 200 quando credenciais estão corretas', async () => {
    User.findOne.mockResolvedValue({ id: 1, email: 'ana@example.com', password: 'hashed:SenhaF0rte!' });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'SenhaF0rte!' });

    expect(res.status).toBe(200);
  });

  it('retorna 401 quando senha é incorreta', async () => {
    User.findOne.mockResolvedValue({ id: 1, email: 'ana@example.com', password: 'hashed:SenhaCorreta' });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'Errada' });

    expect(res.status).toBe(401);
  });

  it('retorna 404 quando usuário não existe', async () => {
    User.findOne.mockResolvedValue(null);

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'x@example.com', password: 'x' });

    expect(res.status).toBe(404);
  });

  it('retorna 400 quando repositório lança erro', async () => {
    User.findOne.mockRejectedValue(new Error('DB indisponível'));

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'qualquer' });

    expect(res.status).toBe(400);
  });
});


