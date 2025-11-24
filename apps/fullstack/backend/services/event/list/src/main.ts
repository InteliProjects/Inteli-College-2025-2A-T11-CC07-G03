import express from 'express';
import cors from 'cors';
import eventRoutes from './routes/event.routes.js';
import { docClient, EVENTS_TABLE } from './db/dynamodb.js';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { DynamoDBClient, CreateTableCommand, DescribeTableCommand } from "@aws-sdk/client-dynamodb";

const app = express();

// Configuração do CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
}));

app.use(express.json());
app.use(eventRoutes);

const port = process.env.EVENT_PORT || 3005;

// Função para aguardar o DynamoDB Local estar pronto
async function waitForDynamoDB(maxRetries = 10, delay = 2000) {
  const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
    endpoint: process.env.AWS_ENDPOINT || 'http://dynamodb-local:8000',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy',
    },
  });

  for (let i = 0; i < maxRetries; i++) {
    try {
      const command = new DescribeTableCommand({ TableName: 'test' });
      await client.send(command);
      console.log('DynamoDB está pronto!');
      return true;
    } catch (error: any) {
      if (error.name === 'ResourceNotFoundException') {
        console.log('DynamoDB está pronto!');
        return true;
      }
      console.log(`Aguardando DynamoDB... tentativa ${i + 1}/${maxRetries}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('DynamoDB não está disponível após várias tentativas');
}

// Função para criar tabela se não existir
async function ensureTableExists() {
  const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
    endpoint: process.env.AWS_ENDPOINT || 'http://dynamodb-local:8000',
    credentials: {
      accessKeyId: 'dummy',
      secretAccessKey: 'dummy',
    },
  });

  try {
    // Verifica se a tabela existe
    const describeCommand = new DescribeTableCommand({
      TableName: EVENTS_TABLE,
    });
    await client.send(describeCommand);
    console.log(`Tabela ${EVENTS_TABLE} já existe`);
  } catch (error: any) {
    if (error.name === 'ResourceNotFoundException') {
      // Cria a tabela se não existir
      console.log(`Criando tabela ${EVENTS_TABLE}...`);
      const createCommand = new CreateTableCommand({
        TableName: EVENTS_TABLE,
        KeySchema: [
          { AttributeName: 'id', KeyType: 'HASH' },
        ],
        AttributeDefinitions: [
          { AttributeName: 'id', AttributeType: 'S' },
        ],
        BillingMode: 'PAY_PER_REQUEST',
      });
      await client.send(createCommand);
      console.log(`Tabela ${EVENTS_TABLE} criada com sucesso!`);
      
      // Aguarda a tabela ficar ativa
      await new Promise(resolve => setTimeout(resolve, 3000));
    } else {
      throw error;
    }
  }
}

// Função de seed para popular dados iniciais
async function seedEvents() {
  const events = [
    {
      id: '1',
      name: 'Rock Arena Spectacle',
      image: 'https://c.pxhere.com/photos/ee/a6/audience_band_celebration_concert_crowd_festival_lights_music-912966.jpg!d',
      date: '2025-08-20',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '2',
      name: 'Midnight Rock Concert',
      image: 'https://c.pxhere.com/photos/b5/4c/photo-1621938.jpg!d',
      date: '2025-09-01',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '3',
      name: 'Lollapalooza Chicago Skyline',
      image: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Lollapalooza_Chicago_Skyline.jpg',
      date: '2025-08-02',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '4',
      name: 'Coachella Day 1',
      image: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/The_crowd_on_day_1%2C_Coachella_%282009%29.jpg',
      date: '2025-04-18',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '5',
      name: 'Rock in Rio Night Crowd',
      image: 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Show_em_Rock_in_Rio.jpg',
      date: '2025-10-04',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '6',
      name: 'Tuska Open Air',
      image: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Crowd_Tuska_2019.jpg',
      date: '2025-06-29',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '7',
      name: 'Glastonbury Hill Crowd',
      image: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Clouds%2C_Crowd_%26_Glastonbury.jpg',
      date: '2025-06-22',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    },
    {
      id: '8',
      name: 'Coldplay Amsterdam',
      image: 'https://upload.wikimedia.org/wikipedia/commons/7/71/ColdplayAMS18072023.jpg',
      date: '2025-07-18',
      localization: 'desconhecido',
      lote: 'Inteira',
      meia: true,
      value: 180,
      qtd: 50
    }
  ];

  try {
    for (const event of events) {
      const command = new PutCommand({
        TableName: EVENTS_TABLE,
        Item: event,
        ConditionExpression: 'attribute_not_exists(id)',
      });
      
      try {
        await docClient.send(command);
        console.log(`Evento ${event.id} inserido com sucesso`);
      } catch (err: any) {
        if (err.name === 'ConditionalCheckFailedException') {
          console.log(`Evento ${event.id} já existe, pulando...`);
        } else {
          throw err;
        }
      }
    }
    console.log('Seed de eventos concluído!');
  } catch (error) {
    console.error('Erro ao fazer seed dos eventos:', error);
  }
}

async function startServer() {
  try {
    console.log('Iniciando servidor...');
    
    // Aguarda o DynamoDB estar pronto
    await waitForDynamoDB();
    
    // Garante que a tabela existe
    await ensureTableExists();
    
    // Popula dados iniciais
    await seedEvents();

    app.listen(port, () => {
      console.log(`✅ Event service rodando na porta ${port}`);
      console.log(`📍 Acesse: http://localhost:${port}/events`);
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}


startServer();
