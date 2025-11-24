import { Sequelize } from 'sequelize-typescript';
import { Ticket } from '../model/ticket.model';

const useSSL = process.env.DB_SSL === 'true';
const enableLogging = process.env.DB_LOGGING === 'true';

export const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  models: [Ticket],
  logging: enableLogging ? console.log : false,
  dialectOptions: useSSL
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : undefined,
});
