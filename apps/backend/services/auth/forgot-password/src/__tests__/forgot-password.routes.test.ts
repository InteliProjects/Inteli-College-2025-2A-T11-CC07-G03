import express from 'express';
import request from 'supertest';
import routes from '../routes/forgot-password.routes';

jest.mock('../model/user.model', () => ({
  User: { findOne: jest.fn(), update: jest.fn() }
}));

jest.mock('bcrypt', () => ({
  hash: jest.fn(async (pwd: string) => `hashed:${pwd}`)
}));

describe('POST /auth/reset-password', () => {
  const app = express();
  app.use(express.json());
  app.use(routes);

  const { User } = jest.requireMock('../model/user.model');

  it('atualiza senha com sucesso (200)', async () => {
    User.findOne.mockResolvedValue({ id: 1 });
    User.update.mockResolvedValue([1]);

    const res = await request(app)
      .post('/auth/reset-password')
      .send({ email: 'test@example.com', newPassword: 'NovaSenha123!' });

    expect(res.status).toBe(200);
  });

  it('retorna 404 quando usuário não existe', async () => {
    User.findOne.mockResolvedValue(null);

    const res = await request(app)
      .post('/auth/reset-password')
      .send({ email: 'inexistente@example.com', newPassword: 'NovaSenha123!' });

    expect(res.status).toBe(404);
  });
});
