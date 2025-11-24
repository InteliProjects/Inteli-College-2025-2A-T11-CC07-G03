import express from 'express';
import cors from 'cors';
import loginRoutes from './routes/login.routes';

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
app.use(loginRoutes);

const port = process.env.LOGIN_PORT || 3002;

app.listen(port, () => {
  console.log(`Microsserviço Login rodando na porta ${port}`);
});