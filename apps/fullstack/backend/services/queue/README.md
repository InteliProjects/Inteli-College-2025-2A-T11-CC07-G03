# Queue Service

Este microsserviço é responsável por atuar como a porta de entrada para o sistema de compra de ingressos. Sua principal função é receber solicitações de usuários, validá-las e enfileirá-las em uma fila **Amazon SQS FIFO** para processamento assíncrono.

Este serviço garante que a aplicação principal não seja sobrecarregada durante picos de acesso, gerenciando o fluxo de entrada de forma ordenada e resiliente.

## Arquitetura e Funcionamento

1.  **API de Entrada**: O serviço expõe um endpoint `POST /enter-queue`.
2.  **Construção da Mensagem**: Ao receber uma requisição, o serviço cria uma mensagem JSON contendo informações do usuário e do evento.
3.  **Enfileiramento**: A mensagem é enviada para uma fila SQS FIFO na AWS.
      * **`MessageGroupId`**: É utilizado o `eventName` para garantir que todas as solicitações para um mesmo evento sejam processadas na ordem exata em que chegaram.
      * **`MessageDeduplicationId`**: Um UUID é gerado para cada mensagem para prevenir duplicatas.
4.  **Processamento Assíncrono**: Uma função **AWS Lambda** consome as mensagens da fila em lotes, processando cada solicitação de reserva de ingresso.
5.  **Persistência**: A Lambda atualiza o status dos ingressos em uma tabela **Amazon DynamoDB**.

## Tecnologias Utilizadas

  * **Node.js** com **TypeScript**
  * **Express.js** para a criação da API
  * **AWS SDK v3** para integração com Amazon SQS e DynamoDB
  * **AWS Lambda** para processamento serverless
  * **Docker** para containerização

## Pré-requisitos

  * Node.js (v18 ou superior)
  * NPM
  * AWS CLI configurado com credenciais de acesso (`aws configure`)

## Configuração do Ambiente AWS

Para o sistema funcionar de ponta a ponta, precisamos configurar três componentes na AWS: a fila SQS, a tabela DynamoDB e a função Lambda.

### 1\. Criando a Fila SQS FIFO

Siga os passos abaixo no Console da AWS:

1.  Acesse o serviço **Amazon SQS** e clique em **Criar fila**.
2.  **Tipo**: Selecione a opção **FIFO**.
3.  **Nome**: Dê o nome exato de **`ingressos-eventos.fifo`**. O sufixo `.fifo` é obrigatório.
4.  No final da página, clique em **Criar fila**.

### 2\. Criando a Tabela DynamoDB para Ingressos

A Lambda precisa de uma tabela para gerenciar o estado de cada ingresso.

1.  Acesse o serviço **Amazon DynamoDB** e clique em **Criar tabela**.
2.  **Nome da tabela**: `Ingressos`
3.  **Chave de partição**: `eventId` (String)
4.  **Chave de classificação**: `ticketId` (String)
5.  **Índice Secundário Global (GSI)**: Crie um índice para permitir que a Lambda busque ingressos por status de forma eficiente.
      * Clique em **Adicionar índice**.
      * **Chave de partição**: `eventId`
      * **Chave de classificação**: `status`
      * **Nome do índice**: `status`
6.  Clique em **Criar tabela**.

### 3\. Criando a Função Lambda Consumidora

Esta função será acionada por novas mensagens na fila SQS.
**a. Crie a Função Lambda**

1.  Acesse o serviço **AWS Lambda** e clique em **Criar função**.
2.  **Nome da função**: `consome-fila-ingressos`.
3.  **Runtime**: `Node.js 18.x` (ou superior).
4.  **Permissões**: Use uma função de execução existente. Em ambientes de laboratório como o AWS Academy Learner Lab, você pode utilizar a função (`role`) **`LabRole`**.

**b. Configure o Código, Variáveis de Ambiente e Timeout**

1.  Na aba **Código**, cole o conteúdo do arquivo `lambda-consumer/src/handler.ts`.
2.  Na aba **Configuração \> Variáveis de ambiente**, adicione:
      * **Chave**: `DYNAMODB_TABLE_NAME`
      * **Valor**: `Ingressos`
3.  Em **Configuração \> Geral**, edite o **Timeout** para, no mínimo, **30 segundos** e o **Handler** para `handler.handler`.

**c. Configure o Gatilho (Trigger) SQS**

1.  Na página da Lambda, clique em **Adicionar gatilho**.
2.  Selecione **SQS** e a fila `ingressos-eventos.fifo`.
3.  **Tamanho do lote**: `10`.
4.  **IMPORTANTE**: Marque a caixa **"Relatar falhas de item de lote"**.
5.  Clique em **Adicionar**.

## Como Rodar e Testar o Fluxo Completo

### 1\. Inicie o Serviço de Fila

```bash
npm install
npm run dev
```

### 2\. Envie uma Mensagem para a Fila

Em um novo terminal, envie uma requisição de teste:

```bash
# No PowerShell
curl.exe -X POST http://localhost:5002/enter-queue -H "Content-Type: application/json" -d '{\"eventName\": \"show-sabrina-carpenter\", \"userId\": \"user-123-abc\"}'
```

### 3\. Verifique o Processamento pela Lambda

1.  **Verifique os Logs**: Acesse **Amazon CloudWatch \> Grupos de logs** e encontre o log da sua Lambda para ver as mensagens de sucesso.
2.  **Verifique o DynamoDB**: Acesse a tabela `Ingressos` e confirme que o status do ingresso mudou para `reservado`.

-----

## Configurando um Gatilho Agendado com EventBridge

É possível invocar uma função Lambda em intervalos de tempo fixos ou em horários específicos, o que é útil para tarefas de manutenção, como a limpeza de reservas expiradas.

1.  **Acesse a Função Lambda** que deseja agendar.
2.  Clique em **Adicionar gatilho**.
3.  **Selecione uma origem**: Escolha **EventBridge (CloudWatch Events)**.
4.  **Regra**: Selecione **Criar uma nova regra**.
5.  **Nome da regra**: Dê um nome descritivo (ex: `Limpeza-Reservas-Expiradas`).
6.  **Tipo de regra**: Selecione **Agendamento**.
7.  **Configure o Agendamento**:
      * **Opção A: Intervalo Fixo (Expressão de Taxa)**

          * Para executar a cada X minutos/horas/dias.
          * Exemplo: `rate(5 minutes)`

      * **Opção B: Horário Específico (Expressão Cron)**

          * Para execuções agendadas. Os horários são em UTC.
          * Exemplo (todo dia às 8h UTC): `cron(0 8 * * ? *)`
8.  Clique em **Adicionar**.