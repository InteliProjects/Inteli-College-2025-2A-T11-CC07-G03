# Backend Fullstack - Microsserviços

Este diretório contém a configuração para executar todos os microsserviços do backend de forma orquestrada usando Docker Compose.

## Arquitetura

A arquitetura consiste em:

- **Nginx**: API Gateway que roteia as requisições para os microsserviços
- **Microsserviços de Auth**: Register, Login, Delete User, Forgot Password
- **Microsserviço de Events**: Listagem de eventos
- **Bancos de Dados**: PostgreSQL separados para Auth e Events

## Como usar

### Pré-requisitos

- Docker e Docker Compose instalados
- Portas 80 e 443 livres para o Nginx

### Docker Compose

```bash
# Iniciar todos os serviços
docker-compose up -d

# Iniciar com rebuild (recomendado na primeira execução)
docker-compose up --build -d

# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f nginx
docker-compose logs -f register
docker-compose logs -f events

# Verificar status dos containers
docker-compose ps

# Parar todos os serviços
docker-compose down

# Parar e remover volumes (reset completo)
docker-compose down -v
````

## Configuração Adicional (Frontend e S3)

Para que a arquitetura completa funcione, conectando o frontend (hospedado no S3) com este backend, algumas configurações manuais são necessárias:

### 1\. Atualizar o Bucket do Frontend no Nginx

O arquivo `nginx/default.conf` aponta para um bucket S3 de exemplo. Você **precisa** substituí-lo pelo endpoint do seu bucket.

Localize o bloco `location /` e altere as URLs nos campos `proxy_pass` e `proxy_set_header`:

```nginx
# nginx/default.conf

location / {
    # MUDE A URL ABAIXO PARA O SEU BUCKET S3 WEBSITE ENDPOINT
    proxy_pass [http://seu-bucket-aqui.s3-website-us-east-1.amazonaws.com](http://seu-bucket-aqui.s3-website-us-east-1.amazonaws.com);
    proxy_set_header Host seu-bucket-aqui.s3-website-us-east-1.amazonaws.com;
    # ...
}
```

### 2\. Configurar o Bucket S3

O bucket S3 que hospeda o frontend precisa estar configurado corretamente:

  - **Hospedagem de site estático:** Na aba "Propriedades" do seu bucket, habilite a opção "Static website hosting" e defina o documento de índice como `index.html`.
  - **Acesso Público:** O bucket deve permitir acesso público de leitura para que o Nginx consiga buscar os arquivos. Isso é feito na aba "Permissões" com uma política de bucket (`Bucket policy`).

### 3\. Ajustar as Chamadas de API no Frontend

O código do seu frontend (nos hooks `useAuth`, `useEvents`, etc.) precisa saber o endereço completo do backend para fazer as requisições.

As chamadas `fetch` não podem ser relativas (ex: `/api/events`). Elas devem usar o caminho completo do seu Load Balancer (ALB) que está na frente do Nginx.

**Exemplo de ajuste no código do frontend:**

```javascript
// No seu código frontend (ex: hooks/useEvents.ts)

// INCORRETO (só funciona se frontend e backend estiverem no mesmo domínio)
// const res = await fetch("/api/events");

// CORRETO (para arquitetura com S3 + ALB/Nginx)
const backendUrl = "http://<URL_DO_SEU_LOAD_BALANCER>"; // Idealmente, vindo de uma variável de ambiente
const res = await fetch(`${backendUrl}/api/events`);
```

## Endpoints Disponíveis

Todos os endpoints estão disponíveis através do Nginx Gateway em `http://localhost`:

### Auth Services

  - `POST /api/auth/register` - Registro de usuário
  - `POST /api/auth/login` - Login de usuário
  - `DELETE /api/auth/delete` - Deletar usuário
  - `POST /api/auth/forgot-password` - Recuperar senha

### Event Services

  - `GET /api/events` - Listar eventos

### Health Check

  - `GET /health` - Health check do gateway

## 🗂️ Estrutura dos Arquivos

```
backend/
├── docker-compose.yml      # Configuração principal dos serviços
├── nginx/
│   └── default.conf      # Configuração do Nginx
├── services/
│   ├── auth/             # Microsserviços de autenticação
│   │   ├── .env          # Configurações do banco auth
│   │   ├── register/
│   │   ├── login/
│   │   ├── delete-user/
│   │   └── forgot-password/
│   └── event/            # Microsserviços de eventos
│       ├── .env          # Configurações do banco event
│       └── list/
├── .env.example          # Exemplo de configurações
└── README.md             # Esta documentação
```

## Monitoramento

### Ver uso de recursos

```bash
docker stats
```

### Ver logs em tempo real

```bash
docker-compose logs -f
```

### Verificar saúde dos serviços

```bash
# Verificar se todos os containers estão rodando
docker-compose ps

# Testar o gateway
curl http://localhost/health
```