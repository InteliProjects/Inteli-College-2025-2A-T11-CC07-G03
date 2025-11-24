import { sequelize } from './db/index';
import { Ticket } from './model/ticket.model';

async function seed() {
  try {
    await sequelize.sync(); 
    await Ticket.bulkCreate([
      { status: 'disponível', id_user_associado: 1, event: 'Show Rock',      tipo_ingresso: 'inteira', preco: (120).toFixed(2), descricao: 'Ingresso para pista',     local: 'pista' },
      { status: 'disponível', id_user_associado: 2, event: 'Festival Jazz',  tipo_ingresso: 'meia',    preco: (60).toFixed(2),  descricao: 'Ingresso para cadeiras', local: 'cadeiras' },
      { status: 'reservado',  id_user_associado: 3, event: 'Teatro Infantil',tipo_ingresso: 'idoso',   preco: (30).toFixed(2),  descricao: 'Ingresso especial',       local: 'cadeiras' },
      { status: 'vendido',    id_user_associado: 4, event: 'Concerto Clássico',tipo_ingresso: 'meia', preco: (80).toFixed(2),  descricao: 'Meia entrada',            local: 'pista' },
      { status: 'disponível', id_user_associado: 5, event: 'Stand Up Comedy',tipo_ingresso: 'inteira',preco: (100).toFixed(2), descricao: 'Área VIP',                 local: 'vip' }
    ]);
    console.log('Tickets inseridos com sucesso!');
    process.exit(0);
  } catch (err) {
    console.error('Erro no seed:', err);
    process.exit(1);
  }
}
seed();
