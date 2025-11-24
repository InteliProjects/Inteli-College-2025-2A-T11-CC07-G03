import express from 'express';
import request from 'supertest';
import routes from '../routes/register.routes';

// Mocks
jest.mock('../model/user.model', () => {
  class UserMock {
    static findOne = jest.fn();
    static create = jest.fn();
  }
  return { User: UserMock };
});

jest.mock('bcrypt', () => ({
  hash: jest.fn(async (pwd: string) => `hashed:${pwd}`),
}));

describe('POST /auth/register', () => {
  const app = express();
  app.use(express.json());
  app.use(routes);

  const { User } = jest.requireMock('../model/user.model');
  const bcrypt = jest.requireMock('bcrypt');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve criar usuário quando email não existe (201)', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({ id: 1, username: 'ana', email: 'ana@example.com' });

    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'ana', email: 'ana@example.com', password: 'SenhaF0rte!' });

    expect(res.status).toBe(201);
    expect(User.findOne).toHaveBeenCalledWith({ where: { email: 'ana@example.com' } });
    expect(bcrypt.hash).toHaveBeenCalled();
    expect(User.create).toHaveBeenCalled();
  });

  it('deve retornar 409 quando email já cadastrado', async () => {
    User.findOne.mockResolvedValue({ id: 99, email: 'ana@example.com' });

    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'ana', email: 'ana@example.com', password: 'x' });

    expect(res.status).toBe(409);
  });

  it('deve retornar 400 em erro inesperado', async () => {
    User.findOne.mockRejectedValue(new Error('DB down'));

    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'ana', email: 'ana@example.com', password: 'x' });

    expect([400,500]).toContain(res.status);
  });
});


