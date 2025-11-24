import { Sequelize } from 'sequelize-typescript';
import { User } from '../model/user.model';


async function ensureDatabaseExists() {
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

  const client = new Client({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: 'postgres', // conecta no banco padrão do Postgres
  });

  await client.connect();

  const res = await client.query(`SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'`);
  if (res.rowCount === 0) {
    await client.query(`CREATE DATABASE "${DB_NAME}"`);
  }

  await client.end();
}

// Antes de inicializar o Sequelize
export async function initializeSequelize() {
  await ensureDatabaseExists();

  return new Sequelize({
    dialect: 'postgres',
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    models: [User],
    logging: false,
    dialectOptions: {
    }
  }
});