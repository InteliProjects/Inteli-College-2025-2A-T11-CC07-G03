import express, { Request, Response } from 'express';
import cors from 'cors';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { randomUUID } from 'crypto';

// --- Inicialização do App Express ---
const app = express();
const port = 5002;

// --- Configuração do AWS SQS Client ---
// O SDK buscará as credenciais e a região das variáveis de ambiente.
const sqsClient = new SQSClient({ 
  region: process.env.AWS_REGION || "us-east-1" 
});

// Valida se a URL da fila foi configurada no ambiente
if (!process.env.SQS_FIFO_QUEUE_URL) {
  console.error("ERRO: A variável de ambiente SQS_FIFO_QUEUE_URL não está definida.");
  process.exit(1);
}

// --- Middlewares ---
app.use(cors({ origin: '*' }));
app.use(express.json());

// --- Endpoints ---

// Rota para verificação de saúde do serviço
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy', service: 'queue-service' });
});

// Rota principal para um usuário entrar na fila
app.post('/enter-queue', async (req: Request, res: Response) => {
  try {
    // Extrai os dados do corpo da requisição.
    // 'eventName' será usado para agrupar as mensagens na fila FIFO.
    const { eventName, userName, userDetails } = req.body;

    if (!eventName || !userName) {
      return res.status(400).json({ 
        success: false, 
        message: 'Os campos eventName e userName são obrigatórios.' 
      });
    }

    // Monta a mensagem que será enviada para o SQS.
    const messagePayload = {
      eventName,
      userName,
      userDetails, // Opcional: pode conter outros dados do usuário
      timestamp: new Date().toISOString(),
    };
    
    // Cria o comando para enviar a mensagem.
    const command = new SendMessageCommand({
      QueueUrl: process.env.SQS_FIFO_QUEUE_URL,
      MessageBody: JSON.stringify(messagePayload),
      MessageGroupId: eventName,
      MessageDeduplicationId: randomUUID(),
    });

    console.log(`Enviando usuário ${userName} para a fila do evento: ${eventName}`);
    const sqsResponse = await sqsClient.send(command);
    console.log("Mensagem enfileirada com sucesso. MessageId:", sqsResponse.MessageId);
    
    // Responde com 202 Accepted, indicando que a solicitação foi aceita para processamento.
    res.status(202).json({
      success: true,
      message: 'Solicitação recebida e usuário adicionado à fila.',
      messageId: sqsResponse.MessageId
    });

  } catch (error) {
    console.error('Erro ao tentar entrar na fila:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno ao processar a solicitação.'
    });
  }
});

// --- Inicialização do Servidor ---
app.listen(port, () => {
  console.log(`Queue Service rodando na porta ${port}`);
});