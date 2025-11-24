import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import deleteRoutes from './routes/delete.routes';
import { createTableIfNotExists } from './db';

dotenv.config();

const app = express();

// Configuração do CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  credentials: true,
}));

app.use(express.json());
app.use(deleteRoutes);

const port = process.env.DELETE_TICKET_PORT || 5004;

async function startServer() {
  try {
    // Aguardar um pouco para o DynamoDB Local estar pronto
    await new Promise(resolve => setTimeout(resolve, 5000));

    await createTableIfNotExists();
    console.log('Conectado ao DynamoDB');

    app.listen(port, () => {
      console.log(`Servidor Delete Ticket rodando na porta ${port}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no DynamoDB:', error);
  }
}

startServer();
