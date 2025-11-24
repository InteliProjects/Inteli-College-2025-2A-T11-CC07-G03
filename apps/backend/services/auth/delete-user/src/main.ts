import express from 'express';
import registerRoutes from './routes/delete-user.routes';
import { sequelize } from './db';

const app = express();

app.use(express.json());
app.use(registerRoutes);

const port = process.env.DELETE_PORT || 3003;

async function startServer() {
  try {
    await sequelize.authenticate();  // tenta conectar no banco
    console.log('Conectado ao banco de dados');

    app.listen(port, () => {
      console.log(`Servidor rodando na porta ${port}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no banco:', error);
  }
}

startServer();
