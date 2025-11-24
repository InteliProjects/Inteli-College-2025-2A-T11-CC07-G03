import express from 'express';
import ticketRoutes from './routes/ticket.routes';
import { sequelize } from './db/index';

const app = express();
app.use(express.json());
app.use('/tickets', ticketRoutes);

const PORT = process.env.PORT || 3000;

sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`Ticket service running on port ${PORT}`);
  });
});
