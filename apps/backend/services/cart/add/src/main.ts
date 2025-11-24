import express from 'express';
import cartRoutes from './routes/cart.routes';
import { sequelize } from './db';

const app = express();
app.use(express.json());
app.use(cartRoutes);

const port = process.env.CART_ADD_PORT || 3007;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Conectado ao banco');

    await sequelize.sync();

    app.listen(port, () => {
      console.log(`Servidor rodando na porta ${port}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no banco:', error);
  }
}

startServer();
