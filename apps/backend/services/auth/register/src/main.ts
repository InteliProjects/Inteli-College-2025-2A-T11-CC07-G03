import express from 'express';
import cors from 'cors';
import registerRoutes from './routes/register.routes';
import { sequelize } from './db';

const app = express();

// Configuração do CORS
app.use(cors({
  origin: 'http://34.207.213.252:3000', // domínio ou IP do seu frontend
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true, // permite enviar cookies ou auth se precisar
}));

app.use(express.json());
app.use(registerRoutes);

const port = process.env.REGISTER_PORT || 3001;

async function startServer() {
  try {
    await sequelize.authenticate();  // tenta conectar no banco
    console.log('Conectado ao banco de dados');

    await sequelize.sync();  // sincroniza os models com o banco, cria tabelas se não existirem

    // Escutando em todas as interfaces para permitir conexões externas
    app.listen(port, () => {
      console.log(`Servidor rodando na porta ${port}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no banco:', error);
  }
}

startServer();
