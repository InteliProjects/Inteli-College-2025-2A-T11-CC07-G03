# Script Gerador de Ingressos

Este é um script administrativo responsável por popular a tabela de ingressos no **Amazon DynamoDB**. Sua principal função é criar uma quantidade pré-definida de ingressos para um evento específico, deixando-os com o status `disponivel` e prontos para serem processados pelo sistema de vendas.

Este script foi projetado para ser executado localmente por um desenvolvedor ou administrador do sistema como uma tarefa de setup, antes da abertura das vendas de um evento.

## Funcionamento

1.  **Configuração Local**: O script é configurado diretamente no arquivo `create-tickets.ts`, onde o administrador define para qual evento e quantos ingressos deseja criar.
2.  **Geração em Lote**: O script gera programaticamente os dados de cada ingresso, incluindo um `ticketId` único, e os agrupa em lotes (batches) de 25 itens para otimizar a escrita.
3.  **Escrita no DynamoDB**: Utilizando o AWS SDK, o script envia os lotes para a tabela `Ingressos` através do comando `BatchWriteItem`, a forma mais eficiente de realizar inserções em massa.
4.  **Feedback no Terminal**: O progresso da criação é exibido em tempo real no terminal, informando quantos ingressos já foram criados até a conclusão do processo.

## Tecnologias Utilizadas

  * **Node.js** com **TypeScript**
  * **AWS SDK v3** para integração com o Amazon DynamoDB
  * **ts-node** para execução direta de scripts TypeScript
  * **uuid** para a geração de identificadores únicos de ingressos

## Pré-requisitos

  * Node.js (v18 ou superior)
  * NPM
  * **AWS CLI configurado** com credenciais de acesso (`aws configure`). O script utilizará as mesmas credenciais para se autenticar.

## Configuração do Ambiente AWS

Antes de rodar o script, a tabela alvo no DynamoDB precisa existir e estar configurada corretamente na sua conta da AWS.

### 1\. Criando a Tabela `Ingressos` no DynamoDB

Se ainda não foi criada, siga a estrutura abaixo. A tabela deve ter um Índice Secundário Global (GSI) para que a aplicação consumidora possa buscar ingressos disponíveis de forma eficiente.

1.  Acesse o serviço **Amazon DynamoDB** e clique em **Criar tabela**.
2.  **Nome da tabela**: `Ingressos`
3.  **Chave de partição**: `eventId` (String)
4.  **Chave de classificação**: `ticketId` (String)
5.  **Índice Secundário Global (GSI)**:
      * Clique em **Adicionar índice**.
      * **Chave de partição**: `eventId` (String)
      * **Chave de classificação**: `status` (String)
      * **Nome do índice**: `EventStatusIndex`
6.  As demais configurações podem ser mantidas com seus valores padrão.
7.  No final da página, clique em **Criar tabela**.

## Como Rodar o Script

O script é executado diretamente da sua máquina local.

**1. Instale as dependências:**
Na raiz do projeto do script, execute:

```bash
npm install
```

**2. Configure o script:**
Abra o arquivo `create-tickets.ts` em um editor de código. Localize e edite o bloco de configurações no topo do arquivo com os detalhes do evento que você deseja popular.

```typescript
// --- CONFIGURAÇÕES - EDITE ESTAS VARIÁVEIS ---
const AWS_REGION = "us-east-1"; // <- Insira a sua região da AWS
const DYNAMODB_TABLE_NAME = "Ingressos"; // <- Verifique se o nome da tabela está correto

// --- DADOS DO EVENTO - EDITE PARA CADA EXECUÇÃO ---
const EVENT_ID = "concerto-indie-2026"; // <- O ID do evento para o qual os ingressos serão criados
const QUANTITY_TO_CREATE = 1500;       // <- A quantidade de ingressos a serem criados
const TICKET_PREFIX = "CI26-";         // <- (Opcional) Um prefixo para os IDs dos ingressos
// ----------------------------------------------------
```

**3. Execute o script:**
Após salvar suas configurações, execute o seguinte comando no seu terminal:

```bash
npm start
```

*ou diretamente:*

```bash
npx ts-node create-tickets.ts
```

**4. Verifique o resultado:**

  * Você verá mensagens de progresso sendo exibidas no seu terminal, confirmando a criação dos lotes.
  * Ao final, uma mensagem de sucesso será exibida.
  * Acesse o console do **Amazon DynamoDB**, navegue até a tabela `Ingressos` e utilize a função **Explorar itens** para verificar que os novos ingressos foram criados com o `eventId` correto e com o `status` definido como `disponivel`.