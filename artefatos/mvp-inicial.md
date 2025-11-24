# MVP Inicial da Aplicação

## Sumário

1. [Introdução](#1-introdução)
2. [Arquitetura da Aplicação](#2-arquitetura-da-aplicação)
3. [Páginas da Aplicação](#3-páginas-da-aplicação)
   - 3.1. [Página de Eventos](#31-página-de-eventos)
   - 3.2. [Página do Carrinho](#32-página-do-carrinho)
4. [Estrutura do Projeto](#4-estrutura-do-projeto)
5. [Rotas e Endpoints](#5-rotas-e-endpoints)
6. [Relatório de Testes](#6-relatório-de-testes)
7. [Vídeo Demonstrativo](#7-vídeo-demonstrativo)
8. [Guia de Instalação](#8-guia-de-instalação)
   - 8.1. [Desenvolvimento Codespaces](#81-desenvolvimento-codespaces)
   - 8.2. [Desenvolvimento Local](#82-desenvolvimento-local)
   - 8.3. [Deploy na AWS](#83-deploy-na-aws)
9. [Conclusão](#9-conclusão)
10. [Referências](#10-referências)

---

## 1. Introdução

O MVP inicial do Pulse Stage foi desenvolvido utilizando Flask como framework web principal, com arquitetura modular que separa claramente as responsabilidades entre rotas, dados e templates.

A escolha do Flask se deve à sua simplicidade e flexibilidade, permitindo desenvolvimento rápido de protótipos e MVPs. A estrutura foi projetada para ser facilmente escalável, com separação clara entre frontend (templates HTML) e backend (API REST), facilitando futuras integrações e expansões.

---

## 2. Arquitetura da Aplicação

A aplicação foi estruturada seguindo os princípios de arquitetura limpa, com separação de responsabilidades entre as camadas:

<center>Figura 1 - Arquitetura da Aplicação na AWS</center>

![Arquitetura da Aplicação](assets/mvp-inicial/arquitetura.png)

<center>Fonte: Autores (2025)</center>

### Tecnologias e Componentes

A arquitetura está implementada na **Amazon Web Services (AWS)** utilizando uma abordagem de microserviços distribuídos em instâncias **EC2** separadas, garantindo escalabilidade, isolamento de falhas e facilidade de manutenção.

#### Frontend EC2 Instance
A instância EC2 do frontend hospeda uma aplicação **Flask** responsável pela interface do usuário e proxy das requisições para o backend. As tecnologias principais incluem:

- **Flask Framework**: Servidor web Python para renderização de templates HTML e roteamento
- **Nginx**: Proxy reverso para balanceamento de carga e serving de arquivos estáticos
- **Docker & Docker Compose**: Containerização para deployment consistente
- **Gunicorn**: Servidor WSGI de produção para aplicações Python
- **HTML/CSS/JavaScript**: Interface do usuário responsiva
- **Templates Jinja2**: Motor de templates integrado ao Flask

**Configuração Técnica**:
- **Tipo de Instância**: t2.micro ou t3.micro (1 vCPU, 1GB RAM)
- **Sistema Operacional**: Ubuntu Server 24.04 LTS
- **Portas**: 80 (HTTP), 443 (HTTPS), 22 (SSH)
- **Security Group**: Acesso público HTTP/HTTPS

#### Backend EC2 Instance
A instância EC2 do backend implementa a **API REST** que processa toda a lógica de negócio e comunicação com o banco de dados:

- **Flask-RESTful**: Framework para APIs REST padronizadas
- **Nginx**: Proxy reverso para balanceamento de carga e serving de arquivos estáticos
- **Gunicorn**: Servidor WSGI de produção para aplicações Python
- **SQLAlchemy**: ORM (Object-Relational Mapping) para abstração do banco de dados
- **Psycopg2**: Driver nativo PostgreSQL para Python
- **Flask-Migrate**: Gerenciamento de migrações de schema do banco
- **Docker Multi-stage**: Build otimizado com imagem de produção enxuta

**Endpoints Principais**:
- `/api/events/` - Listar eventos do banco de dados
- `/api/cart/` - Listar ingressos no carrinho de compras
- `/api/cart/add/` - Adicionar ingresso ao carrinho 

**Configuração Técnica**:
- **Tipo de Instância**: t2.micro ou t3.micro (1 vCPU, 1GB RAM)
- **Sistema Operacional**: Ubuntu Server 24.04 LTS
- **Portas**: 80 (API), 22 (SSH)
- **Security Group**: Acesso restrito apenas do frontend e SSH administrativo

#### Banco de Dados RDS PostgreSQL
O **Amazon RDS PostgreSQL** fornece um banco de dados gerenciado, altamente disponível e com backup automático:

- **PostgreSQL 15.x**: Sistema de gerenciamento de banco de dados relacional
- **RDS Multi-AZ**: Alta disponibilidade com failover automático
- **Automated Backups**: Backup automático com retenção configurável
- **Security Groups**: Isolamento de rede com acesso apenas do backend
- **Connection Pooling**: Otimização de conexões para performance

**Configuração Técnica**:
- **Classe**: db.t3.micro (1 vCPU, 1GB RAM) - Free Tier
- **Storage**: 20GB gp2 (General Purpose SSD)
- **Engine**: PostgreSQL 15.4
- **Porta**: 5432 (restrita ao Security Group do backend)
- **Multi-AZ**: Habilitado para alta disponibilidade

#### Comunicação Entre Serviços
A comunicação entre os componentes utiliza **IPs privados da VPC AWS**, garantindo segurança e performance:

- **Frontend → Backend**: Requisições HTTP via IP privado (172.31.x.x)
- **Backend → RDS**: Conexões PostgreSQL via endpoint privado
- **Load Balancing**: Nginx como proxy reverso no frontend
- **Service Discovery**: Configuração manual via variáveis de ambiente

**Fluxo de Dados**:
1. Cliente acessa Frontend via IP público
2. Frontend renderiza templates HTML
3. JavaScript faz chamadas AJAX para `/api/*`
4. Frontend proxy redireciona para Backend (IP privado)
5. Backend processa lógica e consulta RDS
6. Resposta JSON retorna através da cadeia inversa

---

## 3. Páginas da Aplicação

### 3.1. Página de Eventos

<center>Figura 2 - Página Inicial de Eventos</center>

![Página Inicial de Eventos](assets/mvp-inicial/events.png)

<center>Fonte: Autores (2025)</center>

A página de eventos (`/events`) é responsável por exibir a lista completa de eventos disponíveis para compra de ingressos. Os dados são carregados dinamicamente através da API endpoint `/api/events/`, que retorna informações mockadas incluindo:

- Nome do evento
- Imagem
- Data do evento

O template HTML está preparado para receber e exibir estes dados, proporcionando a visualização inicial dos eventos.

### 3.2. Página do Carrinho

<center>Figura 3 - Página do Carrinho</center>

![Página Inicial de carrinho](assets/mvp-inicial/cart.png)

<center>Fonte: Autores (2025)</center>

A página do carrinho (`/cart`) permite aos usuários visualizar os itens adicionados ao carrinho de compras. Os dados são obtidos através da API endpoint `/api/cart/`, retornando informações detalhadas como:

- Nome do evento
- Data e localização
- Tipo de ingresso (meia-entrada, setor)
- Quantidade e valor
- Imagem do evento

A funcionalidade de adicionar itens ao carrinho está implementada via POST endpoint, simulando a adição de ingressos ao carrinho, podendo também remover itens do carrinho ao clicar no botão Remover, fazendo uma requisição de DELETE no backend.

---

## 4. Estrutura do Projeto

A aplicação está dividida em uma arquitetura de **Frontend** e **Backend** separados, proporcionando maior escalabilidade e modularidade:

### Frontend
```
apps/basica/frontend/
├── app/
│   ├── __init__.py          # Factory function da aplicação frontend
│   ├── routes.py            # Rotas para páginas HTML e proxy para API
│   └── templates/
│       ├── events.html      # Template da página de eventos
│       └── cart.html        # Template da página do carrinho
├── wsgi.py                  # Ponto de entrada WSGI do frontend
├── requirements.txt         # Dependências Python do frontend
├── nginx.conf               # Configuração do Nginx para frontend
├── start.sh                 # Script de inicialização do frontend
├── Dockerfile               # Configuração Docker do frontend
├── docker-compose.yml       # Orquestração do frontend
├── docker-compose.dev.yml   # Configuração para desenvolvimento
└── README.md               # Documentação técnica do frontend
```

### Backend
```
apps/basica/backend/
├── app/
│   ├── __init__.py          # Factory function da aplicação backend
│   ├── routes.py            # Endpoints da API REST
│   ├── models.py            # Modelos SQLAlchemy (Event, Cart)
│   ├── data.py              # Dados mockados (legado)
│   └── migrations/
│       └── seed.py          # Script para popular o banco de dados
├── wsgi.py                  # Ponto de entrada WSGI do backend
├── requirements.txt         # Dependências Python do backend
├── nginx.conf               # Configuração do Nginx para backend
├── start.sh                 # Script de inicialização do backend
├── Dockerfile               # Configuração Docker do backend
├── docker-compose.yml       # Orquestração do backend
└── README.md               # Documentação técnica do backend
```

---

## 5. Rotas e Endpoints

### Frontend Routes (apps/basica/frontend/)
**Páginas HTML:**
- `GET /` - Página inicial (redireciona para eventos)
- `GET /events` - Página de listagem de eventos
- `GET /cart` - Página do carrinho de compras

**Proxy API Endpoints:**
- `GET /api/events/` - Proxy para obter lista de eventos do backend
- `GET /api/cart/` - Proxy para obter itens do carrinho do backend
- `POST /api/cart/add` - Proxy para adicionar item ao carrinho
- `DELETE /api/cart/<id>` - Proxy para remover item do carrinho

### Backend API Routes (apps/basica/backend/)
**Endpoints da API REST:**
- `GET /api/events/` - Retorna lista de eventos em JSON (do banco PostgreSQL)
- `GET /api/cart/` - Retorna itens do carrinho em JSON
- `POST /api/cart/add-mock` - Adiciona item mockado ao carrinho
- `POST /api/cart/add` - Adiciona evento ao carrinho com dados aleatórios
- `DELETE /api/cart/<id>` - Remove item do carrinho pelo ID
- `GET /health` - Health check do backend
- `POST /api/seed` - Executa seed do banco de dados

---

## 6. Relatório de Testes

### 6.1. Introdução

Este relatório documenta os testes realizados na arquitetura separada de Frontend e Backend, incluindo testes de comunicação entre os serviços e integração com banco de dados PostgreSQL.

### 6.2. Fundamentação Teórica

A aplicação utiliza arquitetura de **microserviços** com Frontend e Backend separados, implementando conceitos de **API RESTful**:

**API RESTful (Representational State Transfer)** é um estilo arquitetural para desenvolvimento de serviços web que utiliza métodos HTTP padrão para realizar operações CRUD (Create, Read, Update, Delete). [(IBM, 2025)](#referências)

### 6.3. Descrição da API

#### 6.3.1 Testes do Frontend

**Requisição GET - Página de Eventos**:
```bash
curl --location 'http://<FRONTEND_IP>/events'
```
**Resposta Esperada**: Template HTML da página de eventos.

**Requisição GET - Página do Carrinho**:
```bash
curl --location 'http://<FRONTEND_IP>/cart'
```
**Resposta Esperada**: Template HTML da página do carrinho.

#### 6.3.2 Testes do Backend

**Requisição GET - API de Eventos**:
```bash
curl --location 'http://<BACKEND_IP>/api/events/' \
--header 'Accept: application/json'
```
**Resposta Esperada**: JSON com eventos do banco PostgreSQL contendo id, name, image, date e localization.

**Requisição GET - API do Carrinho**:
```bash
curl --location 'http://<BACKEND_IP>/api/cart/' \
--header 'Accept: application/json'
```
**Resposta Esperada**: JSON com itens do carrinho incluindo detalhes completos do banco.

**Requisição POST - Adicionar ao Carrinho**:
```bash
curl --location --request POST 'http://<BACKEND_IP>/api/cart/add' \
--header 'Content-Type: application/json' \
--data '{"event_id": 1}'
```
**Resposta Esperada**: JSON confirmando adição com dados mockados aleatórios.

**Requisição DELETE - Remover do Carrinho**:
```bash
curl --location --request DELETE 'http://<BACKEND_IP>/api/cart/1'
```
**Resposta Esperada**: JSON confirmando remoção do item.

### 6.4. Resultados dos Testes

#### 6.4.1 Testes de Páginas HTML (Frontend)

**Teste 1 - GET: Acessar página de eventos**
```bash
curl --location 'http://<FRONTEND_IP>/events'
```

<center>Figura 4 - GET: Acessar página de eventos</center>

![Página de Eventos no Navegador](assets/mvp-inicial/test1.png)

<center>Fonte: Autores (2025)</center>

**Resultado:** A página de eventos foi carregada com sucesso, exibindo a interface HTML completa. O frontend conseguiu renderizar corretamente o template events.html e estabelecer comunicação com o backend para carregar os dados dos eventos.

---

**Teste 2 - GET: Acessar página do carrinho**
```bash
curl --location 'http://<FRONTEND_IP>/cart'
```

<center>Figura 5 - GET: Acessar página do carrinho</center>

![Página do Carrinho no Navegador](assets/mvp-inicial/test2.png)

<center>Fonte: Autores (2025)</center>


**Resultado:** A página do carrinho foi renderizada corretamente, mostrando a interface para visualização de itens adicionados. O template cart.html foi servido adequadamente pelo servidor frontend fazendo a comunicação com o backend carregando os dados do carrinho.

---

#### 6.4.2 Testes de API (Backend)

**Teste 3 - GET: API de eventos (Backend)**
```bash
curl --location 'http://<BACKEND_IP>/api/events/' \
--header 'Accept: application/json'
```

<center>Figura 6 - GET: API de eventos (Backend)</center>

![API de eventos](assets/mvp-inicial/test3.png)

<center>Fonte: Autores (2025)</center>

**Resultado:** API do backend respondeu diretamente com dados JSON dos eventos vindo do PostgreSQL RDS. Confirma que o backend está funcionando independentemente do frontend.

---

**Teste 4 - GET: API do carrinho (Backend)**
```bash
curl --location 'http://<BACKEND_IP>/api/cart/' \
--header 'Accept: application/json'
```

<center>Figura 7 - GET: API do carrinho (Backend)</center>

![API do carrinho](assets/mvp-inicial/test4.png)

<center>Fonte: Autores (2025)</center>

**Resultado:** API retornou dados do carrinho diretamente do banco de dados, confirmando conectividade Backend-PostgreSQL.

---

**Teste 5 - POST: Adicionar ao carrinho**
```bash
curl --location --request POST 'http://<BACKEND_IP>/api/cart/add' \
--header 'Content-Type: application/json' \
--data '{
    "event_id": 1
}'
```

<center>Figura 8 - POST: Adicionar ao carrinho</center>

![Adicionar ao carrinho](assets/mvp-inicial/test5.png)

<center>Fonte: Autores (2025)</center>

**Resultado:** Item adicionado ao carrinho com sucesso. O endpoint recebe `event_id` e cria um item com dados simulados (local, valor, tipo de ingresso). Confirma operação de escrita no banco.

---

**Teste 6 - DELETE: Remover item do carrinho**
```bash
curl --location --request DELETE 'http://<BACKEND_IP>/api/cart/1'
```

<center>Figura 9 - DELETE: Remover item do carrinho</center>

![Remover item do carrinho](assets/mvp-inicial/test6.png)

<center>Fonte: Autores (2025)</center>



**Resultado:** Item removido com sucesso usando ID específico. Confirma que a operação DELETE realizada na API do backend foi realizada com sucesso removendo o registro do banco de dados RDS conectado ao backend.

--- 

### 6.5. Discussão

A implementação deste MVP demonstrou a viabilidade técnica de uma arquitetura distribuída para sistemas de eventos na nuvem AWS. A separação clara entre frontend e backend proporcionou benefícios significativos em termos de manutenibilidade e escalabilidade, enquanto a utilização de contêineres Docker simplificou a configuração dos ambientes de produção.

### 6.6. Conclusão

Os testes executados validaram tanto a funcionalidade quanto a segurança da solução, confirmando que as operações CRUD do carrinho de compras funcionam corretamente e que a comunicação entre os serviços ocorre conforme projetado.

---

## 7. Vídeo Demonstrativo

Foi produzido um vídeo demonstrativo mostrando o funcionamento completo da aplicação, incluindo navegação entre páginas e realizando chamadas de API via Postman.

[Link do vídeo demonstrativo](https://drive.google.com/file/d/1a1JW_3e64MNu9C5GU5buDiZFMkXfQZs2/view?usp=sharing)

---

## 8. Guia de Instalação

Este guia apresenta duas formas de executar a aplicação: desenvolvimento local e deploy completo na AWS.

### 8.1. Desenvolvimento Codespaces

#### Requisitos
  - Criar um Codespaces dentro do repositório do grupo

**1. Inicializar o Backend:**
- Abra um terminal dentro do Codespaces e rode os seguintes comandos:
```bash
cd apps/basica/backend
./start.sh
```

**1. Inicializar o Frontend:**
- Abra um novo terminal dentro e rode os seguintes comandos:
```bash
cd apps/basica/frontend  
./start.sh
```

### 8.2. Desenvolvimento Local

#### Requisitos Locais
- **Python 3.12+** instalado
- **Git** configurado
- **Docker & Docker Compose** (recomendado)
- **PostgreSQL** (opcional - pode usar Docker)

#### Instalação e Execução Local

**1. Clone do Repositório:**
```bash
git clone https://github.com/Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03
```

**2. Execução via Docker:**
```bash
# Backend
cd apps/basica/backend
./start.sh

# Frontend (em outro terminal)
cd apps/basica/frontend  
./start.sh
```

**3. Execução via Python Virtual Environment:**
```bash
# Backend
cd apps/basica/backend
python3 -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\activate   # Windows
pip install -r requirements.txt
gunicorn --bind 0.0.0.0:8000 wsgi:app

# Frontend (em outro terminal)
cd apps/basica/frontend
python3 -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\activate   # Windows
pip install -r requirements.txt
gunicorn --bind 0.0.0.0:3000 wsgi:app
```

**4. Acesso Local:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000

---

### 8.3. Deploy na AWS

#### Passo Inicial: Acessar a AWS

Antes de iniciar o deployment, é necessário acessar o ambiente da AWS:

1. **Faça login na AWS**
   - Acesse o console da AWS através do seu método de autenticação
   - Faça login com suas credenciais

#### Passo 1: Criar Security Groups

**Navegar para Security Groups**
   - No console da AWS, procure por **"EC2"** na barra de pesquisa
   - Clique em **"EC2"** para acessar o serviço
   - No menu lateral esquerdo, role para baixo até encontrar **"Network & Security"**
   - Clique em **"Security Groups"**

**1.1. Security Group do Frontend:**

<center>Figura 10 - Criação do Security Group Frontend</center>

![Criação do Security Group Frontend](assets/mvp-inicial/sg-frontend.png)

<center>Fonte: Autores (2025)</center>

```
Nome: frontend-sg
Descrição: Security Group para instância EC2 do Frontend

Regras Inbound:
- SSH (22): 0.0.0.0/0 (acesso público)
- HTTP (80): 0.0.0.0/0 (acesso público)
- HTTPS (443): 0.0.0.0/0 (acesso público)

Regras Outbound:
- All Traffic: 0.0.0.0/0 (necessário para downloads e comunicação com backend)
```

**1.2. Security Group do Backend (Configuração Temporária):**

**Configuração Temporária:**

Esta configuração inicial do Security Group do Backend é **temporariamente permissiva** para facilitar o processo de configuração e deployment inicial. As regras liberais (0.0.0.0/0) são necessárias para:

1. **Acesso SSH irrestrito**: Permite conectar à instância de qualquer IP durante a configuração inicial
2. **Testes de conectividade**: Facilita validar se a API está funcionando corretamente após o deployment
3. **Download de dependências**: Garante que a instância possa baixar pacotes e dependências sem restrições

**Após completar a configuração da instância**, estas regras serão **atualizadas para configurações de produção seguras** no **Passo 5**, onde:
- HTTP (80) será limitado apenas ao Security Group do Frontend
- Manteremos apenas o acesso essencial entre os serviços

<center>Figura 11 - Criação do Security Group Backend</center>

![Tela de criação do Security Group Backend](assets/mvp-inicial/sg-backend1.png)

<center>Fonte: Autores (2025)</center>

```
Nome: backend-sg
Descrição: Security Group para instância EC2 do Backend

Regras Inbound Temporárias:
- SSH (22): 0.0.0.0/0 (temporário para configuração)
- Custom TCP (80): 0.0.0.0/0 (temporário para testes)

Regras Outbound:
- All Traffic: 0.0.0.0/0
```

**1.3. Security Group do RDS:**

<center>Figura 12 - Criação do Security Group RDS</center>

![Tela de criação do Security Group RDS](assets/mvp-inicial/sg-rds.png)

<center>Fonte: Autores (2025)</center>

```
Nome: rds-sg
Descrição: Security Group para banco PostgreSQL RDS

Regras Inbound:
- PostgreSQL (5432): Source backend-sg

Regras Outbound:
- Manter padrão da VPC
```

---

#### Passo 2: Criar Banco de Dados RDS

O Amazon RDS (Relational Database Service) fornece um banco de dados PostgreSQL gerenciado que elimina a necessidade de administração manual do banco de dados, oferecendo backups automáticos, patches de segurança e alta disponibilidade.

**2.1. Acessar Serviço RDS e Selecionar Engine:**

Acesse AWS Console → RDS → Create Database

<center>Figura 13 - Seleção do Engine PostgreSQL</center>

![Seleção do Engine PostgreSQL](assets/mvp-inicial/rds1.png)

<center>Fonte: Autores (2025)</center>

**Configurações Iniciais:**
- **Engine Type**: PostgreSQL

**2.2. Template e Disponibilidade:**

<center>Figura 14 - Configuração de Template e Disponibilidade</center>

![Configuração de Template e Disponibilidade](assets/mvp-inicial/rds2.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Template:**
- **Template**: **Sandbox** 
  - Ideal para desenvolvimento e testes iniciais
  - Configurações otimizadas para custos reduzidos
  - Suficiente para validar a arquitetura do MVP

**2.3. Configurações de Credenciais:**

<center>Figura 15 - Configuração de Identificador e Credenciais</center>

![Configuração de Identificador e Credenciais](assets/mvp-inicial/rds3.png)

<center>Fonte: Autores (2025)</center>

**Identificação da Instância:**
- **DB Instance Identifier**: `database-mvp-inicial`
  - Nome único que identifica esta instância RDS
  - Usado para referenciar o banco em outras configurações
  - Facilita identificação em ambientes com múltiplos bancos

**Configurações de Credenciais:**
- **Master Username**: `postgres` (usuário administrador padrão)
- **Credential Management**: **Auto-gerenciada**
  - AWS gerencia automaticamente as credenciais
  - Maior segurança com rotação automática de senhas
  - Integração simplificada com outros serviços AWS
- **Master Password**: `G03CC07T11`
  - Senha segura para acesso administrativo
  - Combine letras, números para maior segurança
  - Será usada na configuração do backend

**2.4. Configurações de Rede e Segurança:**

<center>Figura 16 - Configuração de Rede e Security Groups</center>

![Configuração de Rede e Security Groups](assets/mvp-inicial/rds4.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Conectividade:**
- **Public Access**: **Não**
  - Banco de dados privado, acessível apenas de dentro da VPC
  - Maior segurança, sem exposição à internet
  - Acesso controlado apenas por instâncias autorizadas

**Security Groups:**
- **VPC Security Groups**: **Selecionar existente**
- **Security Group**: Selecionar o `rds-sg` criado no Passo 1.3
  - Permite conexões apenas do Security Group do backend
  - Implementa o princípio de menor privilégio
  - Isolamento de rede adequado para ambiente de produção
  
**2.5. Configurações Adicionais do Banco:**

Antes de finalizar a criação, é importante expandir a seção **"Additional Configuration"** para definir o nome do banco de dados inicial.

<center>Figura 17 - Configurações Adicionais do Banco de Dados</center>

![Configurações Adicionais do Banco de Dados](assets/mvp-inicial/rds5.png)

<center>Fonte: Autores (2025)</center>

**Configurações do Banco Inicial:**
- **Initial Database Name**: `postgres`
  - Define o nome do banco de dados padrão que será criado
  - Será usado pela aplicação para armazenar dados de eventos e carrinho
  - Nome padrão PostgreSQL, facilitando configuração e manutenção

**2.6. Finalização e Endpoint:**

Após clicar em **"Create Database"**, o processo de criação levará aproximadamente alguns minutos.

**IMPORTANTE - Anote o Endpoint:**

Quando a criação for concluída, acesse RDS → Databases → database-mvp-inicial → Connectivity & Security e copie o **Endpoint**:

```
Exemplo: database-mvp-inicial.abc123xyz.us-east-1.rds.amazonaws.com
```

Este endpoint será usado na configuração do backend no **Passo 3.5** para conectar a aplicação ao banco de dados.

---

#### Passo 3: Criar Instância EC2 Backend

A instância EC2 do backend hospedará a API REST desenvolvida em Flask, responsável por processar a lógica de negócio e comunicar-se com o banco de dados RDS PostgreSQL.

**3.1. Acessar Serviço EC2 e Configurar Instância:**

Acesse AWS Console → EC2 → Launch Instance

<center>Figura 18 - Configuração Nome e Imagem da Instância Backend</center>

![Configuração Nome e Imagem da Instância Backend](assets/mvp-inicial/ec2-backend1.png)

<center>Fonte: Autores (2025)</center>

**Configurações Básicas:**
- **Name**: `mvp-inicial-backend`
  - Nome descritivo que identifica claramente a função da instância
  - Facilita gestão em ambientes com múltiplas instâncias

- **Application and OS Images (Amazon Machine Image)**:
  - **AMI**: Ubuntu Server 24.04 LTS
  - **Architecture**: 64-bit (x86)
  - **Virtualization**: hvm

O Ubuntu Server 24.04 LTS foi escolhido por ser uma distribuição estável, com suporte de longo prazo (Long Term Support), amplamente utilizada em ambientes de produção e com excelente compatibilidade para desenvolvimento Python/Flask.

**3.2. Tipo de Instância e Par de Chaves:**

<center>Figura 19 - Configuração de Tipo e Par de Chaves</center>

![Configuração de Tipo e Par de Chaves](assets/mvp-inicial/ec2-bakcend2.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Hardware:**
- **Instance Type**: `t3.micro`
  - 2 vCPUs, 1GB RAM
  - Performance burst capability
  - Ideal para aplicações web de baixo a médio tráfego
  - Elegível para Free Tier (750 horas/mês)
  - Melhor custo-benefício para MVP inicial

**Configuração de Acesso SSH:**
- **Key Pair**: Criar novo par de chaves
  - **Nome**: `minha-chave`
  - **Tipo**: RSA (compatibilidade universal)
  - **Formato**: .pem (Linux/Mac) ou .ppk (Windows/PuTTY)

**IMPORTANTE - Salvar Par de Chaves:**
1. Clique em "Create new key pair"
2. Baixe o arquivo `.pem` imediatamente
3. Armazene em local seguro (não será possível baixar novamente)
4. O arquivo será necessário para todas as conexões SSH

**3.3. Configurações de Rede e Security Group:**

<center>Figura 20 - Configuração de Rede e Security Group</center>

![Configuração de Rede e Security Group](assets/mvp-inicial/ec2-backend3.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Rede:**

**Security Group:**
- **Firewall (Security Groups)**: Selecionar grupo de segurança existente
- **Security Group**: Selecionar `backend-sg` (criado no Passo 1.2)

**Configurações de Storage:**
- **Storage**: 8GB gp3 (General Purpose SSD)
- **Volume Type**: gp3 (melhor performance/custo)
- **Encryption**: Habilitado (segurança adicional)

**3.4. Executar Instância:**

Após revisar todas as configurações:
1. Clique em **"Launch Instance"**
2. Aguarde a mensagem de confirmação
3. Anote o **Private IP** gerado
4. Aguarde o status mudar para "Running"

**Informações Importantes:**
- **Public IP**: Será usado para conexão SSH inicial
- **Private IP**: Será usado na configuração do frontend

---

**3.5. Configuração da Instância Backend:**

```bash
# 1. Conectar via SSH
chmod 400 minha-chave.pem
ssh -i minha-chave.pem ubuntu@<BACKEND_PUBLIC_IP>
```

**3.6. Configurar Chave SSH para Git:**
```bash
# Gerar chave SSH
ssh-keygen -t ed25519 -C "seu-email@sou.inteli.edu.br"

# Exibir chave pública
cat ~/.ssh/id_ed25519.pub

# Copiar a chave e adicionar na sua conta do GitHub (Settings > SSH and GPG keys)
```

**3.7. Instalar Docker:**
```bash
# Atualizar sistema
sudo apt-get update -y && sudo apt-get upgrade -y

# Instalar dependências
sudo apt-get install -y ca-certificates curl gnupg

# Adicionar repositório Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" \
| sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Configurar usuário
sudo usermod -aG docker $USER
sudo systemctl enable --now docker

# Relogar para aplicar permissões
exit
ssh -i minha-chave.pem ubuntu@<BACKEND_PUBLIC_IP>
```

**3.8. Clonar Repositório e Configurar:**
```bash
# Clonar via SSH
git clone git@github.com:Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03/apps/basica/backend

# Configurar variáveis de ambiente
nano .env.example
```

**Editar o arquivo .env.example com o endpoint do RDS:**
```bash
DB_HOST=database-1.cl0sgzbsw7zw.us-east-1.rds.amazonaws.com
DB_USER=postgres
DB_PASSWORD=G03CC07T11
DB_NAME=postgres
DB_PORT=5432
```

**Substituir o DB_HOST:** Cole o Endpoint copiado no item 2.6 no lugar do valor padrão.

**Como salvar no nano:**
1. Edite o conteúdo conforme necessário
2. Pressione `Ctrl + X` para sair
3. Digite `Y` para confirmar que deseja salvar
4. Pressione `Enter` para manter o nome do arquivo

O restante das informações DB_USER, DB_PASSWORD, DB_NAME e DB_PORT devem se manter iguais.

**3.9. Salvar como .env e iniciar serviços:**
```bash
# Salvar arquivo como .env
cp .env.example .env

# Subir aplicação
docker compose up -d

# Verificar logs
docker compose logs -f
```

---

#### Passo 4: Criar Instância EC2 Frontend

A instância EC2 do frontend hospedará a aplicação Flask responsável pela interface do usuário e proxy das requisições para o backend API.

**4.1. Acessar Serviço EC2 e Configurar Instância:**

Acesse AWS Console → EC2 → Launch Instance

<center>Figura 21 - Configuração Nome e Imagem da Instância Frontend</center>

![Configuração Nome e Imagem da Instância Frontend](assets/mvp-inicial/ec2-frontend1.png)

<center>Fonte: Autores (2025)</center>

**Configurações Básicas:**
- **Name**: `mvp-inicial-frontend`
  - Nome descritivo que identifica claramente a função da instância
  - Facilita gestão em ambientes com múltiplas instâncias

- **Application and OS Images (Amazon Machine Image)**:
  - **AMI**: Ubuntu Server 24.04 LTS
  - **Architecture**: 64-bit (x86)
  - **Virtualization**: hvm

Utilizamos a mesma imagem do backend para manter consistência no ambiente e facilitar a administração do sistema.

**4.2. Tipo de Instância e Par de Chaves:**

<center>Figura 22 - Configuração de Tipo e Par de Chaves Frontend</center>

![Configuração de Tipo e Par de Chaves Frontend](assets/mvp-inicial/ec2-frontend2.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Hardware:**
- **Instance Type**: `t3.micro`
  - 2 vCPUs, 1GB RAM
  - Performance burst capability
  - Mesma configuração do backend para padronização
  - Elegível para Free Tier (750 horas/mês)

**Configuração de Acesso SSH:**
- **Key Pair**: Usar par de chaves existente
  - **Selecionar**: `minha-chave` (criado no Passo 3)
  - Reutilizar a mesma chave facilita administração
  - Evita necessidade de gerenciar múltiplas chaves

**4.3. Configurações de Rede e Security Group:**

<center>Figura 23 - Configuração de Rede e Security Group Frontend</center>

![Configuração de Rede e Security Group Frontend](assets/mvp-inicial/ec2-backend3.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Rede:**

**Security Group:**
- **Firewall (Security Groups)**: Selecionar grupo de segurança existente
- **Security Group**: Selecionar `frontend-sg` (criado no Passo 1.1)
  - Permite SSH restrito para administração
  - Permite HTTP (80) público para usuários
  - Permite HTTPS (443) público para usuários
  - Permite comunicação outbound com backend

**Configurações de Storage:**
- **Storage**: 8GB gp3 (General Purpose SSD)
- **Volume Type**: gp3 (melhor performance/custo)
- **Encryption**: Habilitado (segurança adicional)

**4.4. Executar Instância:**

Após revisar todas as configurações:
1. Clique em **"Launch Instance"**
2. Aguarde a mensagem de confirmação
3. Aguarde o status mudar para "Running" (2-3 minutos)

**Informações Importantes:**
- **Public IP**: Será usado para acesso dos usuários finais
- **Private IP**: Será usado nas configurações do backend

---

**4.2. Configuração da Instância Frontend:**

```bash
# Conectar via SSH
ssh -i minha-chave.pem ubuntu@<FRONTEND_PUBLIC_IP>

# Configurar chave SSH (mesmo processo do backend)
ssh-keygen -t ed25519 -C "seu-email@sou.inteli.edu.br"
cat ~/.ssh/id_ed25519.pub
# Adicionar no GitHub se assim como no passo 3
```

**4.3. Instalar Docker (passo-a-passo completo):**

```bash
# Atualizar sistema
sudo apt-get update -y && sudo apt-get upgrade -y

# Instalar dependências necessárias
sudo apt-get install -y ca-certificates curl gnupg

# Adicionar chave GPG oficial do Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Adicionar repositório Docker ao sources.list
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" \
| sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Atualizar índice de pacotes
sudo apt-get update -y

# Instalar Docker Engine + Docker Compose
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Adicionar usuário ao grupo docker (evita usar sudo)
sudo usermod -aG docker $USER

# Habilitar Docker para iniciar automaticamente
sudo systemctl enable --now docker

# Relogar para aplicar permissões do grupo docker
exit
ssh -i mvp-inicial-key.pem ubuntu@<FRONTEND_PUBLIC_IP>
```

**4.4. Clonar e Configurar Frontend:**
```bash
# Clonar repositório
git clone git@github.com:Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03/apps/basica/frontend
```

**4.5. Configurar IPs do Backend:**

**Editar routes.py (linha 37):**
```bash
nano app/routes.py

# Alterar a linha 37:
# De: BACKEND_URL = "http://172.31.42.187"
# Para: BACKEND_URL = "http://<BACKEND_PRIVATE_IP>"
```

**Como salvar no nano:**
1. Localize a linha 37 com as setas do teclado
2. Edite o IP conforme necessário
3. Pressione `Ctrl + X` para sair
4. Digite `Y` para confirmar que deseja salvar
5. Pressione `Enter` para manter o nome do arquivo

**Editar nginx.conf (linhas 37 e 59):**
```bash
nano nginx.conf

# Linha 37 - upstream backend_api:
# Alterar: server 172.31.42.187:80;
# Para: server <BACKEND_PRIVATE_IP>:80;

# Linha 59 - proxy_set_header Host:
# Alterar: proxy_set_header Host 172.31.42.187;
# Para: proxy_set_header Host <BACKEND_PRIVATE_IP>;
```

**Como salvar no nano:**
1. Use `Ctrl + W` para buscar por "172.31.42.187" 
2. Edite ambas as ocorrências com o IP privado correto
3. Pressione `Ctrl + X` para sair
4. Digite `Y` para confirmar que deseja salvar
5. Pressione `Enter` para manter o nome do arquivo

**IMPORTANTE**: Use o **IP PRIVADO** da instância EC2 do Backend (formato 172.31.x.x), não o IP público.

**4.6. Iniciar Frontend:**
```bash
# Subir aplicação
docker compose up -d

# Verificar logs
docker compose logs -f
```

---

#### Passo 5: Atualizar Security Group do Backend (Configuração Final)

**CONFIGURAÇÃO DE SEGURANÇA**

Agora que ambas as instâncias estão configuradas e funcionando, é **essencial implementar as regras de segurança de produção** no Security Group do Backend. Este passo remove as permissões temporárias permissivas e estabelece comunicação segura entre os serviços.

**5.1. Acessar Security Groups:**

1. Acesse AWS Console → EC2 → Security Groups
2. Localize e clique em `backend-sg`
3. Clique na aba **"Inbound rules"**
4. Clique em **"Edit inbound rules"**

<center>Figura 24 - Atualização do Security Group Backend</center>

![Atualização do Security Group Backend](assets/mvp-inicial/sg-backend2.png)

<center>Fonte: Autores (2025)</center>

**5.2. Configurar Regras de Produção:**

**Regras Inbound Finais:**

1. **HTTP (Port 80)**:
   - **Type**: HTTP
   - **Port Range**: 80
   - **Source**: Selecionar **Security Group** → `frontend-sg`
   - **Descrição**: "Acesso API apenas do frontend"

2. **PostgreSQL (Port 5432)**:
   - **Type**: PostgreSQL
   - **Port Range**: 5432  
   - **Source**: Selecionar **Security Group** → `rds-sg`
   - **Descrição**: "Conexão com banco de dados"

**5.3. Salvar Configurações:**

1. Clique em **"Save rules"**
2. Aguarde confirmação da AWS
3. Verifique se as regras estão ativas

**Resultado Final da Arquitetura de Segurança:**
- Frontend acessível publicamente (usuários)
- Backend acessível apenas pelo frontend
- Banco de dados acessível apenas pelo backend  

---

## 9. Conclusão

O projeto demonstra com sucesso a viabilidade de uma solução enterprise-ready, utilizando as melhores práticas de desenvolvimento em nuvem e arquitetura distribuída. A base sólida estabelecida facilita expansões futuras e garante que a plataforma possa crescer junto com as necessidades do negócio.

## 10. Referências

1. IBM, O que é uma API REST (API RESTful)? | IBM, 2025, Disponível em: [https://www.ibm.com/br-pt/think/topics/rest-apis](https://www.ibm.com/br-pt/think/topics/rest-apis). Acesso em: 11/08/2025
