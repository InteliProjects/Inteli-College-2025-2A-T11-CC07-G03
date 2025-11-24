import 'reflect-metadata';
import express from 'express';
import cors from 'cors'; // importar cors
import eventRoutes from './routes/event.routes';
import { initializeSequelize } from './db/index';
const app = express();
// Configuração do CORS
app.use(cors({
    origin: '*', // coloque o IP ou domínio do frontend
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
app.use(express.json());
app.use(eventRoutes);
const port = process.env.EVENT_PORT || 3005;
const sequelize = await initializeSequelize();
async function seed() {
    await sequelize.authenticate();
    console.log('Conectado ao banco!');
    // Criação das tabelas
    await sequelize.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      image TEXT,
      date DATE NOT NULL,
      localization VARCHAR(255) DEFAULT 'desconhecido',
      lote VARCHAR(50) DEFAULT 'Inteira',
      meia BOOLEAN DEFAULT True,
      value DECIMAL(10,2) DEFAULT 180,
      qtd INT DEFAULT 50
    );
  `);
    await sequelize.query(`
    CREATE TABLE IF NOT EXISTS cart (
      id SERIAL PRIMARY KEY,
      event_name VARCHAR(255) NOT NULL,
      date DATE NOT NULL,
      localization VARCHAR(255),
      local VARCHAR(100),
      lote VARCHAR(50),
      meia BOOLEAN,
      value DECIMAL(10,2),
      qtd INT,
      image TEXT
    );
  `);
    // Inserção dos eventos
    await sequelize.query(`
    INSERT INTO events (id, name, image, date, localization) VALUES
      (1, 'Rock Arena Spectacle', 'https://c.pxhere.com/photos/ee/a6/audience_band_celebration_concert_crowd_festival_lights_music-912966.jpg!d', '2025-08-20', 'desconhecido'),
      (2, 'Midnight Rock Concert', 'https://c.pxhere.com/photos/b5/4c/photo-1621938.jpg!d', '2025-09-01', 'desconhecido'),
      (3, 'Lollapalooza Chicago Skyline', 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Lollapalooza_Chicago_Skyline.jpg', '2025-08-02', 'desconhecido'),
      (4, 'Coachella Day 1', 'https://upload.wikimedia.org/wikipedia/commons/6/6d/The_crowd_on_day_1%2C_Coachella_%282009%29.jpg', '2025-04-18', 'desconhecido'),
      (5, 'Rock in Rio Night Crowd', 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Show_em_Rock_in_Rio.jpg', '2025-10-04', 'desconhecido'),
      (6, 'Tuska Open Air', 'https://upload.wikimedia.org/wikipedia/commons/7/77/Crowd_Tuska_2019.jpg', '2025-06-29', 'desconhecido'),
      (7, 'Glastonbury Hill Crowd', 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Clouds%2C_Crowd_%26_Glastonbury.jpg', '2025-06-22', 'desconhecido'),
      (8, 'Coldplay Amsterdam', 'https://upload.wikimedia.org/wikipedia/commons/7/71/ColdplayAMS18072023.jpg', '2025-07-18', 'desconhecido')
    ON CONFLICT (id) DO NOTHING;
  `);
    console.log('Tabelas criadas e eventos inseridos com sucesso!');
}
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Conectado ao banco de dados');
        await sequelize.sync();
        console.log('Models sincronizados');
        app.listen(port, () => {
            console.log(`Event service rodando na porta ${port}`);
        });
    }
    catch (error) {
        console.error('Erro ao conectar no banco:', error);
    }
}
// Executa o seed e depois sobe o servidor
seed().then(() => startServer());
