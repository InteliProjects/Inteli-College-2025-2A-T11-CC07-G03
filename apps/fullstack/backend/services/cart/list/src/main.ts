import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import listRoutes from './routes/list.routes';
import { createTableIfNotExists } from './db';

dotenv.config();

const app = express();

// Configuração do CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true
}));

app.use(express.json());
app.use(listRoutes);

const port = process.env.LIST_CART_PORT || 4001;

async function startServer() {
  try {
    await createTableIfNotExists();
    console.log('Conectado ao DynamoDB');

    app.listen(port, () => {
      console.log(`Servidor List Cart rodando na porta ${port}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no DynamoDB:', error);
    process.exit(1);
  }
}

startServer();
