# Inteli - Instituto de Tecnologia e Liderança

<table>
    <tr>
        <td align="center" valign="middle">
            <a href="https://www.inteli.edu.br/"><img src="assets/logo-inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0" width="300px"></a>
        </td>
        <td align="center" valign="middle">
            <a href=""><img src="assets/logo-pulse-stage.png" alt="Flow" border="0" width="200px"></a>
        </td>
    </tr>
</table>

# Título do Projeto:

### Flow: Plataforma de Alta Escalabilidade para Venda de Ingressos

# Grupo: Flow - Grupo 03

## Integrantes:

* <a href="https://www.linkedin.com/in/eduardo-rizk/">Eduardo Farias Rizk</a>
* <a href="https://www.linkedin.com/in/felipe-elgenneni/">Felipe de Melo Elgenneni</a>
* <a href="https://www.linkedin.com/in/joao-gabriel-ouro-preto/">João Gabriel de Ouro Preto</a>
* <a href="https://www.linkedin.com/in/j%C3%BAlia-alvesdejesus/">Júlia Alves de Jesus</a>
* <a href="https://www.linkedin.com/in/larissamartinsz/">Larissa Martins Pereira de Souza</a>
* <a href="https://www.linkedin.com/in/mbepplerp/">Mateus Beppler Pereira</a>
* <a href="https://www.linkedin.com/in/raphaelfelipesilva/">Raphael Felipe da Silva</a>

## Orientadora

* Ana Cristina dos Santos

## Professores:

* André Godoi
* Filipe Gonçalves
* Francisco Escobar
* Lisane Valdo
* Rodolfo Riyoei Goya
* Tomaz Mikio Sasaki

# Descrição

A PulseStage enfrenta instabilidades em seu sistema legado durante picos de acesso na abertura de vendas de ingressos, o que causa quedas de sistema, lentidão e perda de receita. Para resolver isso, a solução proposta é uma nova arquitetura baseada em microsserviços, containers, orquestração com Kubernetes e computação em nuvem. O objetivo é garantir alta disponibilidade, escalabilidade horizontal e uma melhor experiência para os usuários durante a jornada de compra, especialmente em momentos de alta demanda.

# Estrutura de Pastas

```
2025-2A-T11-CC07-G03/
├── apps/                               # Diretório das aplicações
│   ├── backend/                       # Versão inicial/básica do Backend
│   ├── basica/                        # Versão básica/de estudo
│   ├── frontend/                      # Versão inicial/básica do Frontend
│   ├── fullstack/                     # Aplicação completa do projeto (Arquitetura final)
│   │   ├── backend/                   # Código do backend/API (Node.js/Microsserviços)
│   │   ├── fila/                      # Scripts e configurações para o serviço de fila (SQS)
│   │   └── frontend/                  # Código do frontend da aplicação (Next.js)
│   └── teste-carga/                   # Scripts e configurações de teste de carga (k6)
├── infra/                              # **Arquivos de Infraestrutura como Código (Terraform)**
├── lambdas/                            # Código-fonte das funções AWS Lambda (ex: processamento de pagamento)
├── artefatos/                          # Artefatos do projeto (documentação, requisitos)
├── assets/                             # Recursos estáticos do README.md (imagens, logos)
│   ├── logo-inteli.png
│   └── logo-pulse-stage.png
└── README.md                           # Documentação principal do projeto
```

# Tecnologias Utilizadas

O projeto é construído em uma arquitetura de microsserviços e utiliza a **Amazon Web Services (AWS)** para garantir alta escalabilidade e desempenho. As principais tecnologias e componentes incluem:

## Infraestrutura e Orquestração

* **Amazon Web Services (AWS)**: Plataforma de nuvem principal
* **EC2**: Instâncias virtuais para hospedar o cluster Kubernetes
* **Application Load Balancer (ALB)**: Balanceamento de carga e distribuição de tráfego
* **Auto Scaling Group**: Escalonamento automático de Workers
* **S3**: Armazenamento de objetos e hospedagem de website estático para o frontend
* **VPC**: Isolamento de rede com subnets públicas e privadas
* **Bastion Host**: Acesso seguro às instâncias na rede privada
* **Docker**: Containerização das aplicações
* **Kubernetes**: Orquestração de containers para alta disponibilidade
* **Calico CNI**: Plugin de rede para Kubernetes
* **containerd**: Runtime de containers
* **Nginx**: Servidor web e proxy reverso para roteamento interno

## Serviços Gerenciados AWS

* **DynamoDB**: Banco de dados NoSQL serverless para carrinho, eventos, tickets e pagamentos
* **SQS FIFO**: Fila de mensagens para processamento assíncrono de pagamentos
* **Lambda**: Função serverless para consumir e processar mensagens da fila SQS
* **CloudWatch**: Monitoramento, logs e alarmes da infraestrutura
* **IAM**: Gerenciamento de identidades e permissões
* **AWS SSM Parameter Store**: Armazenamento seguro de parâmetros de configuração

## Frontend

* **Next.js**: Framework para construção de interfaces de usuário com React
* **React**: Biblioteca JavaScript para UI
* **JavaScript/TypeScript**: Linguagem de programação
* **NPM**: Gerenciador de pacotes

## Backend (API)

* **Node.js**: Ambiente de execução para o backend
* **Express.js**: Framework para a criação da API REST
* **JSON Web Tokens (JWT)**: Para autenticação e segurança
* **AWS SDK**: Para integração com serviços AWS (DynamoDB, SQS)

## Testes e Observabilidade

* **K6**: Ferramenta de teste de carga e performance
* **CloudWatch Metrics**: Monitoramento de métricas da aplicação e infraestrutura
* **CloudWatch Logs**: Centralização de logs

# Instalação e Execução

Este guia apresenta três formas de executar a aplicação: desenvolvimento via Codespaces, desenvolvimento local e deploy completo na AWS com Kubernetes.

## Desenvolvimento Codespaces

### Requisitos

* Criar um Codespace dentro do repositório do grupo

### Passos

**1. Inicializar o Backend:**

Abra um terminal dentro do Codespaces e execute:

```bash
cd apps/fullstack/backend
npm install
npm run dev
```

**2. Inicializar o Frontend:**

Abra um novo terminal e execute:

```bash
cd apps/fullstack/frontend
npm install
npm run dev
```

## Desenvolvimento Local

### Requisitos Locais

* **Node.js (versão 18+)** instalado
* **Git** configurado
* **Docker & Docker Compose** (recomendado)

### Instalação e Execução Local

**1. Clone do Repositório:**

```bash
git clone https://github.com/Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03
```

**2. Execução via Docker:**

```bash
# Executar ambos os serviços
cd apps/fullstack
docker-compose up
```

**3. Execução via Node.js:**

```bash
# Backend
cd apps/fullstack/backend
npm install
npm run dev

# Frontend (em outro terminal)
cd apps/fullstack/frontend
npm install
npm run dev
```

**4. Acesso Local:**

* **Frontend**: http://localhost:3000
* **Backend API**: http://localhost:8000

## Deploy na AWS com Kubernetes

Este guia apresenta o passo a passo completo para realizar o deploy da aplicação fullstack em um cluster Kubernetes na AWS EC2, seguindo as melhores práticas de segurança com rede pública/privada, Bastion Host e Auto Scaling.

### Pré-requisitos

Antes de iniciar, certifique-se de ter:

- ✅ Conta AWS Academy ou AWS regular com acesso ativo ao Lab
- ✅ AWS CLI instalado e configurado na sua máquina local
- ✅ Par de chaves SSH criado no console AWS EC2
- ✅ Conhecimentos básicos de:
  - AWS EC2, VPC, Subnets, S3, IAM
  - DynamoDB, SQS, Lambda, ALB
  - Kubernetes e Docker
- ✅ Região AWS selecionada: `us-east-1` (recomendado)

### Checklist de Validação Inicial

Execute os comandos abaixo para validar seu ambiente:

```bash
# 1. Verificar AWS CLI instalado
aws --version
# Esperado: aws-cli/2.x.x ou superior

# 2. Verificar credenciais AWS ativas
aws sts get-caller-identity
# Deve retornar: Account ID, UserId e ARN

# 3. Verificar região configurada
aws configure get region
# Deve retornar: us-east-1

# 4. Listar chaves SSH disponíveis
aws ec2 describe-key-pairs --region us-east-1
# Deve listar suas key pairs

# 5. Salvar sua chave SSH local
export KEY_NAME="SUA_CHAVE_SSH"  # Nome da chave no AWS
export KEY_PATH="~/Downloads/sua-chave.pem"  # Caminho local da chave
chmod 400 $KEY_PATH
```

⚠️ **Importante**: Se estiver usando AWS Academy, as credenciais expiram em **4 horas**. Você precisará renová-las periodicamente durante o deploy.

---

## Passo 1: Configurar VPC e Subnets

### 1.1 Obter VPC Padrão e Criar Subnets

```bash
# Obter VPC padrão
export VPC_ID=$(aws ec2 describe-vpcs \
  --filters "Name=isDefault,Values=true" \
  --query 'Vpcs[0].VpcId' \
  --output text \
  --region us-east-1)

echo "VPC ID: $VPC_ID"

# Obter Availability Zones disponíveis
AZ1=$(aws ec2 describe-availability-zones \
  --query 'AvailabilityZones[0].ZoneName' \
  --output text \
  --region us-east-1)

AZ2=$(aws ec2 describe-availability-zones \
  --query 'AvailabilityZones[1].ZoneName' \
  --output text \
  --region us-east-1)

echo "AZ1: $AZ1"
echo "AZ2: $AZ2"

# Criar Subnet Pública 1 (para ALB e Bastion)
PUBLIC_SUBNET_1=$(aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 172.31.48.0/24 \
  --availability-zone $AZ1 \
  --query 'Subnet.SubnetId' \
  --output text \
  --region us-east-1)

aws ec2 create-tags \
  --resources $PUBLIC_SUBNET_1 \
  --tags Key=Name,Value=public-subnet-1 \
  --region us-east-1

# Criar Subnet Pública 2 (para ALB multi-AZ)
PUBLIC_SUBNET_2=$(aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 172.31.49.0/24 \
  --availability-zone $AZ2 \
  --query 'Subnet.SubnetId' \
  --output text \
  --region us-east-1)

aws ec2 create-tags \
  --resources $PUBLIC_SUBNET_2 \
  --tags Key=Name,Value=public-subnet-2 \
  --region us-east-1

# Criar Subnet Privada (para Master, Workers, K6)
PRIVATE_SUBNET=$(aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 172.31.50.0/24 \
  --availability-zone $AZ1 \
  --query 'Subnet.SubnetId' \
  --output text \
  --region us-east-1)

aws ec2 create-tags \
  --resources $PRIVATE_SUBNET \
  --tags Key=Name,Value=private-subnet \
  --region us-east-1

echo "Public Subnet 1: $PUBLIC_SUBNET_1"
echo "Public Subnet 2: $PUBLIC_SUBNET_2"
echo "Private Subnet: $PRIVATE_SUBNET"

# Habilitar auto-assign IP público nas subnets públicas
aws ec2 modify-subnet-attribute \
  --subnet-id $PUBLIC_SUBNET_1 \
  --map-public-ip-on-launch \
  --region us-east-1

aws ec2 modify-subnet-attribute \
  --subnet-id $PUBLIC_SUBNET_2 \
  --map-public-ip-on-launch \
  --region us-east-1
```

### 1.2 Criar NAT Gateway para Subnet Privada

```bash
# Alocar Elastic IP para NAT Gateway
NAT_EIP_ALLOC=$(aws ec2 allocate-address \
  --domain vpc \
  --query 'AllocationId' \
  --output text \
  --region us-east-1)

echo "NAT EIP Allocation ID: $NAT_EIP_ALLOC"

# Criar NAT Gateway na subnet pública
NAT_GW=$(aws ec2 create-nat-gateway \
  --subnet-id $PUBLIC_SUBNET_1 \
  --allocation-id $NAT_EIP_ALLOC \
  --query 'NatGateway.NatGatewayId' \
  --output text \
  --region us-east-1)

echo "NAT Gateway ID: $NAT_GW"

# Aguardar NAT Gateway ficar disponível (pode levar 2-3 minutos)
aws ec2 wait nat-gateway-available \
  --nat-gateway-ids $NAT_GW \
  --region us-east-1

echo "NAT Gateway is ready!"

# Criar tabela de rotas para subnet privada
PRIVATE_RT=$(aws ec2 create-route-table \
  --vpc-id $VPC_ID \
  --query 'RouteTable.RouteTableId' \
  --output text \
  --region us-east-1)

aws ec2 create-tags \
  --resources $PRIVATE_RT \
  --tags Key=Name,Value=private-route-table \
  --region us-east-1

# Adicionar rota para NAT Gateway
aws ec2 create-route \
  --route-table-id $PRIVATE_RT \
  --destination-cidr-block 0.0.0.0/0 \
  --nat-gateway-id $NAT_GW \
  --region us-east-1

# Associar tabela de rotas com subnet privada
aws ec2 associate-route-table \
  --route-table-id $PRIVATE_RT \
  --subnet-id $PRIVATE_SUBNET \
  --region us-east-1

echo "Private subnet configured with NAT Gateway access"
```

---

## Passo 2: Criar Infraestrutura AWS Base

### 2.1 Criar Tabelas DynamoDB

```bash
# Tabela de Carrinho de Compras
aws dynamodb create-table \
  --table-name cart-items \
  --attribute-definitions \
    AttributeName=userId,AttributeType=S \
    AttributeName=itemId,AttributeType=S \
  --key-schema \
    AttributeName=userId,KeyType=HASH \
    AttributeName=itemId,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Tabela de Eventos
aws dynamodb create-table \
  --table-name events \
  --attribute-definitions \
    AttributeName=eventId,AttributeType=S \
  --key-schema \
    AttributeName=eventId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Tabela de Tickets
aws dynamodb create-table \
  --table-name tickets \
  --attribute-definitions \
    AttributeName=ticketId,AttributeType=S \
  --key-schema \
    AttributeName=ticketId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Tabela de Pagamentos
aws dynamodb create-table \
  --table-name payments \
  --attribute-definitions \
    AttributeName=paymentId,AttributeType=S \
  --key-schema \
    AttributeName=paymentId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Verificar criação
aws dynamodb list-tables --region us-east-1
```

### 2.2 Criar Fila SQS FIFO

```bash
# Criar fila FIFO
aws sqs create-queue \
  --queue-name payment-processing.fifo \
  --attributes '{
    "FifoQueue": "true",
    "ContentBasedDeduplication": "true",
    "MessageRetentionPeriod": "1209600",
    "VisibilityTimeout": "300"
  }' \
  --region us-east-1

# Obter URL da fila
export QUEUE_URL=$(aws sqs get-queue-url \
  --queue-name payment-processing.fifo \
  --region us-east-1 \
  --query 'QueueUrl' \
  --output text)

echo "Queue URL: $QUEUE_URL"
```

### 2.3 Criar Função Lambda

**Criar Role IAM:**

```bash
cat > lambda-trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

aws iam create-role \
  --role-name PaymentProcessorLambdaRole \
  --assume-role-policy-document file://lambda-trust-policy.json

aws iam attach-role-policy \
  --role-name PaymentProcessorLambdaRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

aws iam attach-role-policy \
  --role-name PaymentProcessorLambdaRole \
  --policy-arn arn:aws:iam::aws:policy/AmazonSQSFullAccess

aws iam attach-role-policy \
  --role-name PaymentProcessorLambdaRole \
  --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess
```

**Criar código da Lambda:**

```bash
mkdir -p ~/lambda-payment-processor
cd ~/lambda-payment-processor

cat > index.js << 'EOF'
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const ddbDocClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
    console.log('Received event:', JSON.stringify(event, null, 2));
    
    const results = [];
    
    for (const record of event.Records) {
        try {
            const body = JSON.parse(record.body);
            console.log('Processing payment:', body);
            
            const paymentResult = {
                paymentId: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                userId: body.userId,
                amount: body.amount,
                status: 'PROCESSED',
                processedAt: new Date().toISOString(),
                paymentMethod: body.paymentMethod || 'credit_card',
                eventId: body.eventId || null,
                ticketIds: body.ticketIds || []
            };
            
            const params = {
                TableName: process.env.DYNAMODB_PAYMENTS_TABLE || 'payments',
                Item: paymentResult
            };
            
            await ddbDocClient.send(new PutCommand(params));
            console.log('Payment saved:', paymentResult.paymentId);
            
            results.push({ success: true, paymentId: paymentResult.paymentId });
            
        } catch (error) {
            console.error('Error processing payment:', error);
            results.push({ success: false, error: error.message });
        }
    }
    
    return {
        statusCode: 200,
        body: JSON.stringify({ message: 'Payments processed', results })
    };
};
EOF

cat > package.json << 'EOF'
{
  "name": "payment-queue-consumer",
  "version": "1.0.0",
  "dependencies": {
    "@aws-sdk/client-dynamodb": "^3.0.0",
    "@aws-sdk/lib-dynamodb": "^3.0.0"
  }
}
EOF

npm install
zip -r function.zip .
```

**Deploy da Lambda:**

```bash
ROLE_ARN=$(aws iam get-role \
  --role-name PaymentProcessorLambdaRole \
  --query 'Role.Arn' \
  --output text)

sleep 10

aws lambda create-function \
  --function-name payment-queue-consumer \
  --runtime nodejs18.x \
  --role $ROLE_ARN \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 60 \
  --memory-size 256 \
  --environment Variables="{DYNAMODB_PAYMENTS_TABLE=payments,AWS_REGION=us-east-1}" \
  --region us-east-1

aws lambda wait function-active-v2 \
  --function-name payment-queue-consumer \
  --region us-east-1

# Conectar SQS à Lambda
QUEUE_ARN=$(aws sqs get-queue-attributes \
  --queue-url $QUEUE_URL \
  --attribute-names QueueArn \
  --query 'Attributes.QueueArn' \
  --output text)

aws lambda create-event-source-mapping \
  --function-name payment-queue-consumer \
  --event-source-arn $QUEUE_ARN \
  --batch-size 10 \
  --region us-east-1

echo "Lambda created and connected to SQS!"
```

### 2.4 Criar Bucket S3 para Frontend

```bash
export BUCKET_NAME="frontend-flowgroup-$(openssl rand -hex 4)"
echo "Bucket name: $BUCKET_NAME"

aws s3 mb s3://$BUCKET_NAME --region us-east-1

aws s3 website s3://$BUCKET_NAME \
  --index-document index.html \
  --error-document index.html

cat > bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::${BUCKET_NAME}/*"
        }
    ]
}
EOF

aws s3api put-bucket-policy \
  --bucket $BUCKET_NAME \
  --policy file://bucket-policy.json

aws s3api put-public-access-block \
  --bucket $BUCKET_NAME \
  --public-access-block-configuration \
    "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"

export FRONTEND_URL="http://${BUCKET_NAME}.s3-website-us-east-1.amazonaws.com"
echo "Frontend URL: $FRONTEND_URL"
```

---

## Passo 3: Criar Security Groups

### 3.1 Security Group para Bastion Host

```bash
BASTION_SG=$(aws ec2 create-security-group \
  --group-name bastion-sg \
  --description "Security group for Bastion Host" \
  --vpc-id $VPC_ID \
  --region us-east-1 \
  --query 'GroupId' \
  --output text)

# SSH de qualquer lugar
aws ec2 authorize-security-group-ingress \
  --group-id $BASTION_SG \
  --protocol tcp \
  --port 22 \
  --cidr 0.0.0.0/0 \
  --region us-east-1

echo "Bastion SG: $BASTION_SG"
```

### 3.2 Security Group para Kubernetes Cluster

```bash
K8S_SG=$(aws ec2 create-security-group \
  --group-name k8s-cluster-sg \
  --description "Security group for Kubernetes cluster" \
  --vpc-id $VPC_ID \
  --region us-east-1 \
  --query 'GroupId' \
  --output text)

echo "K8S SG: $K8S_SG"

# SSH do Bastion
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 22 \
  --source-group $BASTION_SG \
  --region us-east-1

# Kubernetes API Server
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 6443 \
  --cidr 0.0.0.0/0 \
  --region us-east-1

# etcd
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 2379-2380 \
  --source-group $K8S_SG \
  --region us-east-1

# Kubelet API
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 10250 \
  --source-group $K8S_SG \
  --region us-east-1

# kube-scheduler
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 10251 \
  --source-group $K8S_SG \
  --region us-east-1

# kube-controller-manager
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 10252 \
  --source-group $K8S_SG \
  --region us-east-1

# kube-scheduler (new)
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 10257 \
  --source-group $K8S_SG \
  --region us-east-1

# kube-controller-manager (new)
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 10259 \
  --source-group $K8S_SG \
  --region us-east-1

# NodePort range
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 30000-32767 \
  --cidr 0.0.0.0/0 \
  --region us-east-1

# Calico Typha
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 5473 \
  --source-group $K8S_SG \
  --region us-east-1

# Calico BGP
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 179 \
  --source-group $K8S_SG \
  --region us-east-1

# Calico VXLAN
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol udp \
  --port 4789 \
  --source-group $K8S_SG \
  --region us-east-1

# HTTP/HTTPS
aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0 \
  --region us-east-1

aws ec2 authorize-security-group-ingress \
  --group-id $K8S_SG \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0 \
  --region us-east-1
```

---

## Passo 4: Criar Instâncias EC2

### 4.1 Obter AMI Ubuntu 24.04

```bash
AMI_ID=$(aws ec2 describe-images \
  --owners 099720109477 \
  --filters "Name=name,Values=ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*" \
  --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' \
  --output text \
  --region us-east-1)

echo "Ubuntu 24.04 AMI: $AMI_ID"
```

### 4.2 Criar Bastion Host

**Via Console AWS** (recomendado para facilitar):

1. Acesse **EC2** → **Instances** → **Launch Instance**
2. **Name**: `bastion-host`
3. **AMI**: Ubuntu Server 24.04 LTS (64-bit x86)
4. **Instance type**: `t3.micro`
5. **Key pair**: Selecione sua chave SSH
6. **Network settings**:
   - VPC: Sua VPC padrão
   - Subnet: **public-subnet-1** (uma das subnets públicas)
   - Auto-assign public IP: **Enable**
   - Security group: Selecione **bastion-sg**
7. Clique em **Launch instance**
8. Aguarde ficar **Running** e anote o **IP público**

### 4.3 Criar Master Node

**Via Console AWS**:

1. **EC2** → **Launch Instance**
2. **Name**: `k8s-master`
3. **AMI**: Ubuntu Server 24.04 LTS
4. **Instance type**: `m5.large`
5. **Key pair**: Sua chave SSH
6. **Network settings**:
   - VPC: Sua VPC padrão
   - Subnet: **private-subnet** (subnet privada)
   - Auto-assign public IP: **Disable**
   - Security group: **k8s-cluster-sg**
7. **Advanced details**:
   - IAM instance profile: **LabInstanceProfile**
8. **Configure storage**: 50 GB gp3
9. **Launch instance**

### 4.4 Criar Worker Node (Primeiro)

**Via Console AWS**:

1. **EC2** → **Launch Instance**
2. **Name**: `k8s-worker-1`
3. **AMI**: Ubuntu Server 24.04 LTS
4. **Instance type**: `m5.large`
5. **Key pair**: Sua chave SSH
6. **Network settings**:
   - VPC: Sua VPC padrão
   - Subnet: **private-subnet**
   - Auto-assign public IP: **Disable**
   - Security group: **k8s-cluster-sg**
7. **Advanced details**:
   - IAM instance profile: **LabInstanceProfile**
8. **Configure storage**: 50 GB gp3
9. **Launch instance**

⚠️ **Importante**: Anote os **IPs privados** do Master e Worker!

---

## Passo 5: Criar Application Load Balancer

### 5.1 Criar Target Group

**Via Console AWS**:

1. Acesse **EC2** → **Target Groups** → **Create target group**
2. **Choose a target type**: Instances
3. **Target group name**: `k8s-workers-tg`
4. **Protocol**: HTTP | **Port**: 30080
5. **VPC**: Sua VPC padrão
6. **Protocol version**: HTTP1
7. **Health check**:
   - Protocol: HTTP
   - Path: `/health`
   - Interval: 30 seconds
   - Timeout: 5 seconds
   - Healthy threshold: 2
   - Unhealthy threshold: 3
8. Clique em **Next**
9. **Register targets**:
   - Selecione a instância `k8s-worker-1`
   - Port: 30080
   - Clique em **Include as pending below**
10. Clique em **Create target group**

### 5.2 Criar Application Load Balancer

**Via Console AWS**:

1. **EC2** → **Load Balancers** → **Create Load Balancer**
2. Selecione **Application Load Balancer**
3. **Name**: `flow-app-alb`
4. **Scheme**: Internet-facing
5. **IP address type**: IPv4
6. **Network mapping**:
   - VPC: Sua VPC padrão
   - Mappings: Selecione **public-subnet-1** e **public-subnet-2**
7. **Security groups**: Selecione **k8s-cluster-sg**
8. **Listeners**:
   - Protocol: HTTP | Port: 80
   - Default action: Forward to → **k8s-workers-tg**
9. Clique em **Create load balancer**
10. Aguarde status **Active** (2-3 minutos)
11. **Anote o DNS name do ALB** (você precisará dele!)
   - Formato: `flow-app-alb-XXXXXXXXX.us-east-1.elb.amazonaws.com`

---

## Passo 6: Configurar Auto Scaling Group

### 6.1 Criar Launch Template

**Via Console AWS**:

1. **EC2** → **Launch Templates** → **Create launch template**
2. **Name**: `k8s-worker-template`
3. **AMI**: Ubuntu Server 24.04 LTS
4. **Instance type**: `m5.large`
5. **Key pair**: Sua chave SSH
6. **Network settings**:
   - Subnet: **private-subnet**
   - Security groups: **k8s-cluster-sg**
7. **Advanced details**:
   - IAM instance profile: **LabInstanceProfile**
   - User data: (deixe vazio por enquanto - o script será executado manualmente)
8. **Storage**: 50 GB gp3
9. **Create launch template**

### 6.2 Criar Auto Scaling Group

**Via Console AWS**:

1. **EC2** → **Auto Scaling Groups** → **Create Auto Scaling group**
2. **Name**: `k8s-workers-asg`
3. **Launch template**: Selecione `k8s-worker-template`
4. Clique em **Next**
5. **Network**:
   - VPC: Sua VPC padrão
   - Subnets: Selecione **private-subnet**
6. Clique em **Next**
7. **Load balancing**:
   - ✅ Attach to an existing load balancer
   - Choose from your load balancer target groups
   - Selecione **k8s-workers-tg**
8. **Health checks**:
   - ✅ Turn on Elastic Load Balancing health checks
   - Health check grace period: 300 seconds
9. Clique em **Next**
10. **Group size**:
    - Desired capacity: 2
    - Minimum capacity: 1
    - Maximum capacity: 5
11. **Scaling policies**:
    - ✅ Target tracking scaling policy
    - Metric type: Average CPU utilization
    - Target value: 70
12. Clique em **Next** até **Create Auto Scaling group**

---

## Passo 7: Criar Instância K6 para Testes

**Via Console AWS**:

1. **EC2** → **Launch Instance**
2. **Name**: `k6-load-test`
3. **AMI**: Ubuntu Server 24.04 LTS
4. **Instance type**: `t3.medium`
5. **Key pair**: Sua chave SSH
6. **Network settings**:
   - VPC: Sua VPC padrão
   - Subnet: **private-subnet**
   - Auto-assign public IP: **Disable**
   - Security group: **k8s-cluster-sg**
7. **Launch instance**

---

## Passo 8: Deploy do Kubernetes

### 8.1 Copiar Chave SSH para Bastion

```bash
# Da sua máquina local, copie a chave SSH para o Bastion
scp -i $KEY_PATH $KEY_PATH ubuntu@BASTION_PUBLIC_IP:~/.ssh/
```

### 8.2 Conectar ao Master via Bastion

```bash
# Conectar ao Bastion
ssh -i $KEY_PATH ubuntu@BASTION_PUBLIC_IP

# Do Bastion, conectar ao Master (use o IP PRIVADO)
ssh -i ~/.ssh/sua-chave.pem ubuntu@MASTER_PRIVATE_IP
```

### 8.3 Executar Deploy no Master

**No Master Node:**

```bash
# Criar diretório para scripts
mkdir -p ~/scripts
cd ~/scripts

# Baixar script de deploy do Master
curl -o deploy-master.sh https://raw.githubusercontent.com/Inteli-College/2025-2A-T11-CC07-G03/main/apps/fullstack/backend/k8s/scripts/deploy-master.sh

# Dar permissão de execução
chmod +x deploy-master.sh

# Executar script
# Sintaxe: ./deploy-master.sh <ALB_DNS> <BUCKET_NAME>
./deploy-master.sh http://flow-app-alb-XXXXXXXX.us-east-1.elb.amazonaws.com frontend-flowgroup-XXXXXXXX

# Aguardar conclusão (5-10 minutos)
```

**O script irá:**
- ✅ Instalar Docker, containerd e Kubernetes
- ✅ Inicializar cluster Kubernetes com Calico CNI
- ✅ Criar manifestos e fazer deploy dos microsserviços
- ✅ Publicar comando de join no AWS SSM Parameter Store
- ✅ Deploy do frontend no S3

### 8.4 Executar Deploy nos Workers

**Para cada Worker (via Bastion → Worker):**

```bash
# Do Bastion, conectar ao Worker
ssh -i ~/.ssh/sua-chave.pem ubuntu@WORKER_PRIVATE_IP

# Criar diretório
mkdir -p ~/scripts
cd ~/scripts

# Baixar script
curl -o deploy-worker.sh https://raw.githubusercontent.com/Inteli-College/2025-2A-T11-CC07-G03/main/apps/fullstack/backend/k8s/scripts/deploy-worker.sh

chmod +x deploy-worker.sh

# Executar (busca join command automaticamente do SSM)
./deploy-worker.sh

# Aguardar conclusão (3-5 minutos)
```

**Repita para todos os workers do Auto Scaling Group!**

---

## Passo 9: Configurar Credenciais AWS e Integração

### 9.1 Obter Credenciais AWS

**Se estiver usando AWS Academy**:
1. No Lab, clique em **AWS Details**
2. Clique em **Show** ao lado de **AWS CLI**
3. Copie as credenciais

### 9.2 Configurar no Kubernetes

**No Master Node:**

```bash
# Criar Secret com credenciais
kubectl create secret generic aws-credentials \
  --from-literal=aws-access-key-id='SEU_ACCESS_KEY' \
  --from-literal=aws-secret-access-key='SEU_SECRET_KEY' \
  --from-literal=aws-session-token='SEU_SESSION_TOKEN' \
  -n backend

# Criar ConfigMaps
kubectl create configmap dynamodb-config \
  --from-literal=region='us-east-1' \
  --from-literal=cart-table='cart-items' \
  --from-literal=tickets-table='tickets' \
  --from-literal=events-table='events' \
  --from-literal=payments-table='payments' \
  -n backend

kubectl create configmap sqs-config \
  --from-literal=queue-url='SUA_QUEUE_URL_AQUI' \
  -n backend
```

### 9.3 Atualizar Deployments

```bash
# Criar patch para DynamoDB
cat > dynamodb-env-patch.yaml << 'EOF'
spec:
  template:
    spec:
      containers:
      - name: app
        env:
        - name: AWS_ACCESS_KEY_ID
          valueFrom:
            secretKeyRef:
              name: aws-credentials
              key: aws-access-key-id
        - name: AWS_SECRET_ACCESS_KEY
          valueFrom:
            secretKeyRef:
              name: aws-credentials
              key: aws-secret-access-key
        - name: AWS_SESSION_TOKEN
          valueFrom:
            secretKeyRef:
              name: aws-credentials
              key: aws-session-token
        - name: AWS_REGION
          valueFrom:
            configMapKeyRef:
              name: dynamodb-config
              key: region
        - name: USE_DYNAMODB_LOCAL
          value: "false"
EOF

# Aplicar nos deployments
kubectl patch deployment cart-create -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment cart-list -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment cart-update -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment cart-delete -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment ticket-list -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment ticket-create -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment events -n backend --patch-file dynamodb-env-patch.yaml
kubectl patch deployment payment-mock -n backend --patch-file dynamodb-env-patch.yaml
```

---

## Passo 10: Verificação e Testes

### 10.1 Verificar Cluster

**No Master Node:**

```bash
# Ver nodes
kubectl get nodes

# Ver pods
kubectl get pods -n backend

# Ver services
kubectl get svc -n backend
```

### 10.2 Testar ALB

**Da sua máquina local:**

```bash
# Testar health
curl http://SEU_ALB_DNS/health

# Testar eventos
curl http://SEU_ALB_DNS/events

# Testar criação no carrinho
curl -X POST http://SEU_ALB_DNS/cart \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","itemId":"ticket1","quantity":2,"price":75}'
```

### 10.3 Verificar Integração com AWS

```bash
# Ver itens no DynamoDB
aws dynamodb scan --table-name cart-items --region us-east-1

# Ver mensagens na fila SQS
aws sqs get-queue-attributes \
  --queue-url $QUEUE_URL \
  --attribute-names ApproximateNumberOfMessages \
  --region us-east-1

# Ver logs da Lambda
aws logs tail /aws/lambda/payment-queue-consumer --follow --region us-east-1
```

### 10.4 Acessar Frontend

```bash
# Abrir no navegador
echo "Frontend: http://$BUCKET_NAME.s3-website-us-east-1.amazonaws.com"
```

---

## Passo 11: Configurar Testes de Carga com K6

### 11.1 Instalar K6

**Conectar à instância K6 (via Bastion):**

```bash
ssh -i ~/.ssh/sua-chave.pem ubuntu@K6_PRIVATE_IP

# Instalar K6
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69

echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | \
  sudo tee /etc/apt/sources.list.d/k6.list

sudo apt-get update
sudo apt-get install k6 -y
```

### 11.2 Criar Script de Teste

```bash
mkdir -p ~/load-tests
cd ~/load-tests

cat > test-flow.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = 'http://SEU_ALB_DNS_AQUI';

export let options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  let resEvents = http.get(`${BASE_URL}/events`);
  check(resEvents, { 'events status 200': (r) => r.status === 200 });
  
  sleep(1);
  
  let payload = JSON.stringify({
    userId: `user${__VU}`,
    itemId: `ticket${Math.floor(Math.random() * 100)}`,
    quantity: Math.floor(Math.random() * 3) + 1,
    price: 75.00,
  });
  
  let resCart = http.post(`${BASE_URL}/cart`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  
  check(resCart, { 'cart status 200/201': (r) => r.status === 200 || r.status === 201 });
  
  sleep(2);
}
EOF

# Editar e substituir SEU_ALB_DNS_AQUI pelo DNS real
nano test-flow.js
```

### 11.3 Executar Teste

```bash
k6 run test-flow.js

# Ou com output JSON
k6 run --out json=results.json test-flow.js
```

**Durante o teste, monitore no Master:**

```bash
watch kubectl top pods -n backend
watch kubectl get hpa -n backend
```

---

## Comandos Úteis

### Gerenciamento de Pods

```bash
# Ver todos os recursos
kubectl get all -n backend

# Logs de um deployment
kubectl logs -n backend -f deployment/events

# Escalar manualmente
kubectl scale deployment/events --replicas=3 -n backend

# Reiniciar deployment
kubectl rollout restart deployment/events -n backend
```

### Renovar Credenciais AWS (AWS Academy)

```bash
# Deletar secret antigo
kubectl delete secret aws-credentials -n backend

# Criar novo secret
kubectl create secret generic aws-credentials \
  --from-literal=aws-access-key-id='NOVO_ACCESS_KEY' \
  --from-literal=aws-secret-access-key='NOVO_SECRET_KEY' \
  --from-literal=aws-session-token='NOVO_SESSION_TOKEN' \
  -n backend

# Reiniciar deployments
kubectl rollout restart deployment -n backend
```

---

## Troubleshooting

### ALB retorna 503

**Verificar:**
1. Target Group health no console EC2
2. Security Group permite porta 30080
3. Workers estão registrados no Target Group

```bash
# Testar NodePort diretamente do Master
curl http://WORKER_PRIVATE_IP:30080/health
```

### Pods não acessam DynamoDB

**Solução:**
1. Verificar se credenciais estão válidas
2. Verificar se ConfigMaps estão corretos
3. Reiniciar pods após atualizar secrets

### Lambda não processa mensagens

**Verificar:**
1. Event Source Mapping está ativo
2. Lambda tem permissões corretas
3. Logs da Lambda no CloudWatch

---

## Arquitetura Final

### Camadas da Solução

**Camada Pública (Internet-facing)**:
- S3 Bucket (Frontend estático)
- Application Load Balancer
- Bastion Host

**Camada Privada (Segura)**:
- Kubernetes Master Node
- Kubernetes Worker Nodes (Auto Scaling)
- Instância K6 (Testes de carga)

**Camada de Dados**:
- DynamoDB (cart-items, events, tickets, payments)

**Camada de Mensageria**:
- SQS FIFO (payment-processing)
- Lambda (payment-queue-consumer)

**Observabilidade**:
- CloudWatch Logs
- CloudWatch Metrics
- Kubernetes Metrics Server
- Grafana e K6


---

# Histórico de Versões

* **SPRINT 1**:
  * MVP Inicial da Aplicação
  * Entendimento do Usuário
  * Entendimento do Negócio
  * Especificação dos requisitos dos sistemas

* **SPRINT 2**:
  * Arquitetura Inicial do Sistema
  * Desenvolvimento Front-end
  * Desenvolvimento do Back-end

* **SPRINT 3**:
  * Modelagem de Software
  * Testes de Carga e Observabilidade – Versão Inicial
  * Infraestrutura e Integração da Aplicação

* **SPRINT 4**:
  * Arquitetura Final da Solução
  * Testes Funcionais do Sistema
  * Aplicação Conteinerizada e Resiliente

* **SPRINT 5**:
  * Testes de Carga e Observabilidade – Versão Final
  * Aplicação Distribuída - Versão Final
  * Apresentação Final do Módulo

---

## 📋 Licença/License

<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1">

<p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/">
<a property="dct:title" rel="cc:attributionURL">Grupo Flow</a> by <a rel="cc:attributionURL dct:creator" property="cc:attributionName">Inteli, Eduardo Farias Rizk, Felipe de Melo Elgenneni, João Gabriel de Ouro Preto, Júlia Alves de Jesus, Larissa Martins Pereira de Souza, Mateus Beppler Pereira and Raphael Felipe da Silva</a> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener noreferrer" style="display:inline-block;">Attribution 4.0 International</a>.
</p>