import 'reflect-metadata';
import express from 'express';
import dotenv from 'dotenv';
import { sequelize } from './db/index';
import cartRoutes from './routes/cart.routes';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cartRoutes);

const port = process.env.CART_ADD_PORT || 3010;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Conectado ao banco de dados');
    await sequelize.sync();
    console.log('Models sincronizados');

    app.listen(port, () => {
      console.log(`Cart-add service rodando na porta ${port}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no banco:', error);
  }
}

startServer();
