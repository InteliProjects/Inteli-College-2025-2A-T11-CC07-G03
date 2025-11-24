import AWS from 'aws-sdk';

const dynamoDBConfig: AWS.DynamoDB.ClientConfiguration = {
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy'
};

export const dynamoDB = new AWS.DynamoDB.DocumentClient(dynamoDBConfig);
export const dynamoDBClient = new AWS.DynamoDB(dynamoDBConfig);
export const tableName = process.env.DYNAMODB_TABLE_NAME || 'tickets';

export async function createTableIfNotExists() {
  try {
    await dynamoDBClient.describeTable({ TableName: tableName }).promise();
    console.log('Tabela já existe');
  } catch (error: any) {
    if (error.code === 'ResourceNotFoundException') {
      console.log('Criando tabela...');
      const params: AWS.DynamoDB.CreateTableInput = {
        TableName: tableName,
        KeySchema: [
          { AttributeName: 'id', KeyType: 'HASH' }
        ],
        AttributeDefinitions: [
          { AttributeName: 'id', AttributeType: 'S' },
          { AttributeName: 'eventId', AttributeType: 'S' }
        ],
        GlobalSecondaryIndexes: [
          {
            IndexName: 'eventId-index',
            KeySchema: [
              { AttributeName: 'eventId', KeyType: 'HASH' }
            ],
            Projection: {
              ProjectionType: 'ALL'
            },
            ProvisionedThroughput: {
              ReadCapacityUnits: 5,
              WriteCapacityUnits: 5
            }
          }
        ],
        ProvisionedThroughput: {
          ReadCapacityUnits: 5,
          WriteCapacityUnits: 5
        }
      };

      await dynamoDBClient.createTable(params).promise();
      console.log('Tabela criada com sucesso');
    } else {
      throw error;
    }
  }
}
