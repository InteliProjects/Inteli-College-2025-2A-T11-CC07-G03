import AWS from 'aws-sdk';
import dotenv from 'dotenv';

dotenv.config();

// Configurar AWS SDK para DynamoDB real da AWS
const awsConfig: any = {
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy'
};

// Adicionar session token se disponível (necessário para AWS Academy)
if (process.env.AWS_SESSION_TOKEN) {
  awsConfig.sessionToken = process.env.AWS_SESSION_TOKEN;
}

AWS.config.update(awsConfig);

// Se DYNAMODB_ENDPOINT estiver definido, usa local, senão usa AWS real
export const dynamoDB = new AWS.DynamoDB.DocumentClient(
  process.env.DYNAMODB_ENDPOINT ? { endpoint: process.env.DYNAMODB_ENDPOINT } : {}
);
export const tableName = process.env.DYNAMODB_TABLE_NAME || 'cart-items';

// Função para criar tabela se não existir
export async function createTableIfNotExists() {
  const dynamodbService = new AWS.DynamoDB(
    process.env.DYNAMODB_ENDPOINT ? { endpoint: process.env.DYNAMODB_ENDPOINT } : {}
  );
  
  try {
    await dynamodbService.describeTable({ TableName: tableName }).promise();
    console.log('Tabela já existe');
  } catch (error: any) {
    if (error.code === 'ResourceNotFoundException') {
      console.log('Criando tabela...');
      
      const params = {
        TableName: tableName,
        KeySchema: [
          { AttributeName: 'id', KeyType: 'HASH' }
        ],
        AttributeDefinitions: [
          { AttributeName: 'id', AttributeType: 'S' }
        ],
        BillingMode: 'PAY_PER_REQUEST'
      };

      await dynamodbService.createTable(params).promise();
      console.log('Tabela criada com sucesso');
    } else if (error.code === 'ResourceInUseException') {
      console.log('Tabela já existe ou está sendo criada por outro serviço');
    } else {
      console.error('Erro ao verificar tabela:', error);
    }
  }
}
