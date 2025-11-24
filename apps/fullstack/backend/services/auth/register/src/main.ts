import express from 'express';
import cors from 'cors';
import registerRoutes from './routes/register.routes';
<<<<<<< HEAD
import { sequelize } from './db';
=======
>>>>>>> origin/feat/userRDS-to-userDYNAMO

const app = express();

app.use(cors({
<<<<<<< HEAD
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true,
=======
  origin: 'http://34.207.213.252:3000',
  methods: ['GET','POST','PUT','DELETE']
>>>>>>> origin/feat/userRDS-to-userDYNAMO
}));

app.use(express.json());
app.use(registerRoutes);

const port = process.env.REGISTER_PORT || 3001;

<<<<<<< HEAD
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
=======
app.listen(port, () => {
  console.log(`Microsserviço Register rodando na porta ${port}`);
});
>>>>>>> origin/feat/userRDS-to-userDYNAMO
