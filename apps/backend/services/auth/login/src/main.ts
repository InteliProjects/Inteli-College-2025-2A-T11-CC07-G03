import express from 'express';
import cors from 'cors';                  // ✅ importar cors
import registerRoutes from './routes/login.routes';
import { sequelize } from './db';

const app = express();

// ✅ Configuração do CORS, antes das rotas
app.use(cors({
  origin: 'http://34.207.213.252:3000', // domínio ou IP do seu frontend
  methods: ['GET','POST','PUT','DELETE']
}));

app.use(express.json());
app.use(registerRoutes);

const port = process.env.LOGIN_PORT || 3002;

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
