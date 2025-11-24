process.env.DYNAMODB_TABLE_NAME = 'Ingressos';

import { handler } from './src/handler';
import { SQSEvent, SQSRecord } from 'aws-lambda';

// --- PASSO 1: SIMULAR O EVENTO SQS ---
// Crie aqui as mensagens que você quer testar.
// O 'body' deve ser uma string JSON, exatamente como o SQS envia.
const testMessages: Partial<SQSRecord>[] = [
  // Mensagem 1: Um usuário tentando reservar um ingresso para um evento válido
  {
    messageId: 'local-test-id-01',
    body: JSON.stringify({
      eventName: 'show-sabrina-carpenter', // <- Use um eventId que exista e tenha ingressos disponíveis na sua tabela
      userId: 'test-user-123',
    }),
  },
  // Mensagem 2: Outro usuário para o mesmo evento (para testar concorrência)
  {
    messageId: 'local-test-id-02',
    body: JSON.stringify({
      eventName: 'show-sabrina-carpenter',
      userId: 'test-user-456',
    }),
  },
  // Mensagem 3: Teste de um evento que pode estar esgotado ou não existir
   {
    messageId: 'local-test-id-03',
    body: JSON.stringify({
      eventName: 'evento-esgotado-999', // <- Use um eventId que NÃO tenha ingressos
      userId: 'test-user-789',
    }),
  },
];

// Monta o objeto SQSEvent completo.
const mockSqsEvent: SQSEvent = {
  Records: testMessages.map(msg => ({
    ...msg,
    receiptHandle: 'mock-receipt-handle',
    md5OfBody: 'mock-md5',
    eventSource: 'aws:sqs',
    eventSourceARN: 'arn:aws:sqs:us-east-1:000000000000:ingressos-eventos.fifo',
    awsRegion: 'us-east-1',
    attributes: {
      ApproximateReceiveCount: '1',
      SentTimestamp: new Date().getTime().toString(),
      SenderId: 'mock-sender-id',
      ApproximateFirstReceiveTimestamp: new Date().getTime().toString(),
    },
  })) as SQSRecord[],
};

/**
 * Função principal para executar o teste.
 */
async function runTest() {
  console.log('--- INICIANDO TESTE LOCAL DA LAMBDA CONSUMIDORA ---');
  console.log(`Simulando um lote com ${mockSqsEvent.Records.length} mensagens.`);
  
  try {
    // --- PASSO 2: CHAMAR O HANDLER ---
    // O segundo e terceiro parâmetros (context e callback) podem ser mocks vazios para este teste.
    const result = await handler(mockSqsEvent, {} as any, () => {});

    console.log('\n--- EXECUÇÃO CONCLUÍDA ---');
    console.log('Resultado retornado pelo handler:', result);
    
    if (result && result.batchItemFailures.length > 0) {
        console.warn('\nAlgumas mensagens falharam e seriam retornadas para a fila:');
        result.batchItemFailures.forEach((failure: { itemIdentifier: string }) => console.log(`- Message ID: ${failure.itemIdentifier}`));
    } else {
        console.log('\nTodas as mensagens foram processadas (ou consideradas falhas de negócio esperadas).');
    }

  } catch (error) {
    console.error('\n--- ERRO INESPERADO DURANTE A EXECUÇÃO ---');
    console.error(error);
  }
}

// Executa o script
runTest();