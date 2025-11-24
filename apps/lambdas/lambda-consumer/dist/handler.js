"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
// Inicializa o cliente do DynamoDB
const client = new client_dynamodb_1.DynamoDBClient({});
// Traduz os comandos para o DocumentClient
const ddbDocClient = lib_dynamodb_1.DynamoDBDocumentClient.from(client);
// Lê as variáveis de ambiente configuradas na Lambda
const DYNAMODB_TABLE_NAME = process.env.DYNAMODB_TABLE_NAME;
const GSI_NAME = "status";
/**
 * Handler principal da Lambda, acionado pelo SQS.
 */
const handler = async (event) => {
    if (!DYNAMODB_TABLE_NAME) {
        console.error("Variável de ambiente DYNAMODB_TABLE_NAME não está definida.");
        throw new Error("Configuração da Lambda incompleta.");
    }
    // Armazena os IDs das mensagens que falharam no processamento
    const batchItemFailures = [];
    // Processa cada mensagem do lote recebido
    for (const record of event.Records) {
        try {
            await processMessage(record, DYNAMODB_TABLE_NAME);
        }
        catch (error) {
            console.error(`FALHA ao processar a mensagem ${record.messageId}. Retornando para a fila. Erro:`, error);
            // Adiciona o ID da mensagem com falha para ser reenfileirada pelo SQS
            batchItemFailures.push({ itemIdentifier: record.messageId });
        }
    }
    // Retorna a lista de falhas para o SQS
    return { batchItemFailures };
};
exports.handler = handler;
/**
 * Processa uma única mensagem SQS para reservar um ingresso.
 */
async function processMessage(record, tableName) {
    console.log(`Processando mensagem ID: ${record.messageId}`);
    const messageBody = JSON.parse(record.body);
    const { eventName, userId } = messageBody;
    if (!eventName || !userId) {
        throw new Error("Mensagem inválida: eventName ou userId ausente.");
    }
    // 1. Encontrar um ingresso disponível usando o GSI
    const queryParams = new lib_dynamodb_1.QueryCommand({
        TableName: tableName,
        IndexName: GSI_NAME,
        KeyConditionExpression: "eventId = :eventId and #status = :status",
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
            ":eventId": eventName,
            ":status": "disponivel",
        },
        Limit: 1, // Pega apenas o primeiro ingresso disponível
    });
    const queryResult = await ddbDocClient.send(queryParams);
    if (!queryResult.Items || queryResult.Items.length === 0) {
        console.warn(`Ingressos esgotados para o evento '${eventName}'.`);
        throw new Error(`Esgotado: ${eventName}`);
    }
    const availableTicket = queryResult.Items[0];
    const { ticketId } = availableTicket;
    // 2. Tentar reservar o ingresso de forma atômica
    const RESERVATION_DURATION_SECONDS = 15 * 60; // 15 minutos
    const expiresAt = Math.floor(Date.now() / 1000) + RESERVATION_DURATION_SECONDS;
    const updateParams = new lib_dynamodb_1.UpdateCommand({
        TableName: tableName,
        Key: { eventId: eventName, ticketId: ticketId },
        UpdateExpression: "SET #status = :newStatus, ownerId = :userId, reservationTimestamp = :ts, expiresAt = :expiresAt",
        ConditionExpression: "#status = :expectedStatus", // Garante que ninguém reservou antes de nós
        ExpressionAttributeNames: { "#status": "status" },
        ExpressionAttributeValues: {
            ":newStatus": "reservado",
            ":userId": userId,
            ":expectedStatus": "disponivel",
            ":ts": Math.floor(Date.now() / 1000),
            ":expiresAt": expiresAt
        },
    });
    try {
        await ddbDocClient.send(updateParams);
        console.log(`SUCESSO! Ingresso ${ticketId} reservado para o usuário '${userId}'.`);
        // Aqui você adicionaria a lógica de notificação (WebSocket, etc.)
    }
    catch (error) {
        if (error.name === 'ConditionalCheckFailedException') {
            console.warn(`Conflito de reserva para o ingresso ${ticketId}. Outro processo foi mais rápido.`);
        }
        // Lança o erro para que a mensagem seja reenfileirada e tente pegar outro ingresso
        throw error;
    }
}
