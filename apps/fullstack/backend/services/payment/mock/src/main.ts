import express from 'express';
import cors from 'cors';

const app = express();
const port = 5001;

// Configuração do CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true,
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'healthy', service: 'payment-mock' });
});

// Função para gerar delay aleatório entre 10 e 30 segundos
function getRandomDelay(): number {
  return Math.floor(Math.random() * (30000 - 10000 + 1)) + 10000; // 10-30 segundos em ms
}

// Mock Payment endpoint
app.post('/payment', async (req, res) => {
  try {
    console.log('Iniciando processamento de pagamento...');
    
    // Delay aleatório entre 10 e 30 segundos
    const delay = getRandomDelay();
    console.log(`Aguardando ${delay/1000} segundos para processar pagamento...`);
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    console.log('Pagamento processado com sucesso!');
    
    res.status(200).json({
      success: true,
      message: 'Pagamento processado com sucesso',
      processingTime: `${delay/1000} segundos`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erro no processamento do pagamento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno no processamento do pagamento'
    });
  }
});

app.listen(port, () => {
  console.log(`Payment Service rodando na porta ${port}`);
});
