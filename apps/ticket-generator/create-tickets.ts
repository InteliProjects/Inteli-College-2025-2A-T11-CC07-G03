import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from 'uuid';

// --- CONFIGURAÇÕES ---
const AWS_REGION = "us-east-1";
const DYNAMODB_TABLE_NAME = "Ingressos"; 

// --- DADOS DO EVENTO - EDITE PARA CADA EXECUÇÃO ---
const EVENT_ID = "show-sabrina-carpenter"; // <- O ID do evento para o qual os ingressos serão criados
const QUANTITY_TO_CREATE = 1500;       // <- A quantidade de ingressos a serem criados
const TICKET_PREFIX = "SSc-";         // <- Um prefixo para os IDs dos ingressos
// ----------------------------------------------------


// Inicializa o cliente do DynamoDB
const client = new DynamoDBClient({ region: AWS_REGION });
const ddbDocClient = DynamoDBDocumentClient.from(client);

async function main() {
  console.log(`Iniciando a criação de ${QUANTITY_TO_CREATE} ingressos para o evento '${EVENT_ID}'...`);

  let ticketsCreated = 0;
  const batchSize = 25; // Limite do BatchWriteItem do DynamoDB

  for (let i = 0; i < QUANTITY_TO_CREATE; i += batchSize) {
    const ticketBatch = [];
    const batchLimit = Math.min(i + batchSize, QUANTITY_TO_CREATE);

    for (let j = i; j < batchLimit; j++) {
      const ticketId = `${TICKET_PREFIX}${uuidv4()}`;
      const ticketItem = {
        PutRequest: {
          Item: {
            eventId: EVENT_ID,
            ticketId: ticketId,
            status: 'disponivel',
          },
        },
      };
      ticketBatch.push(ticketItem);
    }

    const params = new BatchWriteCommand({
      RequestItems: {
        [DYNAMODB_TABLE_NAME]: ticketBatch,
      },
    });

    try {
      await ddbDocClient.send(params);
      ticketsCreated += ticketBatch.length;
      console.log(`Lote de ${ticketBatch.length} ingressos criado com sucesso. Total criado: ${ticketsCreated}`);
    } catch (error) {
      console.error("Erro ao escrever lote no DynamoDB:", error);
      console.log(`Processo interrompido. Total de ingressos criados antes do erro: ${ticketsCreated}.`);
      return; // Interrompe a execução em caso de erro
    }
  }

  console.log(`\nConcluído! ${ticketsCreated} ingressos foram criados com sucesso para o evento '${EVENT_ID}'.`);
}

// Executa a função principal
main().catch(error => {
  console.error("Ocorreu um erro inesperado:", error);
});