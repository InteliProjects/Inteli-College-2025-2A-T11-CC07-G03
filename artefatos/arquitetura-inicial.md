# Arquitetura Inicial do Sistema

## Sumário

1. [Diagrama de Implantação do Sistema](#1-diagrama-de-implantação-do-sistema)
2. [Descrição dos Nós e Componentes](#2-descrição-dos-nós-e-componentes)
3. [Justificativa da Arquitetura e Tecnologias](#3-justificativa-da-arquitetura-e-tecnologias)
4. [Plano de Deploy Detalhado na AWS](#4-plano-de-deploy-detalhado-na-aws)

---

## 1. Diagrama de Implantação do Sistema

<p align="center"><b>Figura 1</b> - Arquitetura do Sistema</p>
<p align="center"><img src="assets/arquitetura-sistema.png" alt="Arquitetura do Sistema"></p>
<p align="center">Material produzido pelos autores (2025).</p>

## 2. Descrição dos Nós e Componentes

### 2.1. Camadas de rede

A arquitetura adota três camadas de rede principais: internet, sub-redes públicas, sub-redes privadas (Kubernetes) e sub-redes de dados. Cada camada desempenha um papel específico no fluxo de tráfego e na organização dos recursos em alta disponibilidade (3 AZs), assegurando resiliência e redundância.

A camada de **Internet** inicia o percurso com o ```Usuário/Navegador```, que acessa o sistema por meio de um ```DNS público```. Este resolve o domínio e direciona o tráfego ao ```ALB público (HTTPS)```, responsável por balancear e rotear requisições. O ```ALB``` possui duas funções essenciais: (i) rotear requisições com caminho `/api/*` para o ```API Gateway/Ingress (Kong ou NGINX)``` hospedado no cluster Kubernetes em sub-redes privadas e (ii) rotear a raiz `/` e os assets estáticos para o ```Front-end em EC2 (Auto Scaling Group)```.

Nas **sub-redes públicas**, além do ```ALB``` e do ```front-end```, estão posicionados os ```NAT Gateways```, que oferecem saída controlada para comunicação dos serviços privados com provedores externos, como gateways de pagamento e provedores de e-mail. Esta camada atua, portanto, como fronteira entre o tráfego externo e os recursos internos, conciliando acessibilidade com segurança.

As **sub-redes privadas** concentram a execução dos microsserviços em um cluster de ```Kubernetes puro em EC2```, distribuído em três zonas de disponibilidade para garantir tolerância a falhas. O cluster é administrado por um ```Control Plane em EC2```, e expõe os serviços ao ```ALB``` através do ```API Gateway/Ingress```, responsável por encaminhar as requisições para os microsserviços adequados com base em regras de roteamento configuradas.

Por fim, a **camada de dados** é composta por um ```RDS Proxy (endpoint único)``` conectado a um ```Aurora PostgreSQL (cluster)```, provendo persistência relacional, e pelo ```DynamoDB```, utilizado para gerenciamento de locks, carrinhos e contadores. Essa camada assegura consistência de dados e baixa latência no acesso concorrente a informações críticas.

### 2.2. Microsserviços

No cluster Kubernetes estão implantados os microsserviços que compõem o backend da aplicação. Todos são expostos via ```API Gateway/Ingress```, que recebe chamadas do ```ALB``` e distribui para os pods correspondentes baseado em regras de roteamento por path.

- ```auth-service```: responsável pela autenticação de usuários e emissão de tokens, persistindo dados no Aurora via ```RDS Proxy```.  
- ```catalog-service```: provê CRUD e listagem do catálogo de produtos/eventos, acessando o ```Aurora``` para leitura e escrita.  
- ```search-service```: implementa funcionalidades de busca sobre os dados persistidos no ```Aurora```.  
- ```cart-service```: mantém o estado dos carrinhos de compra, armazenando dados no ```DynamoDB```.  
- ```inventory/locking-service```: controla a disponibilidade de itens e reservas temporárias, utilizando o ```DynamoDB``` para garantir consistência e locks distribuídos.  
- ```order-service```: orquestra o ciclo de vida de pedidos, persistindo em ```Aurora``` e interagindo com filas ```SQS``` (```OrderQueue```, ```InventoryQueue``` e ```NotifyQueue```).  
- ```payment-service```: integra o sistema a provedores externos de pagamento por meio do ```NAT Gateway```, publicando eventos de confirmação ou falha em ```OrderQueue```.  
- ```notification-service```: consome eventos de ```NotifyQueue``` e envia notificações a usuários via serviços externos, também acessados pelo ```NAT Gateway```.

### 2.3. Filas
A arquitetura utiliza três filas ```SQS``` como mecanismo de mensageria assíncrona, implementando um modelo que desacopla os serviços e assegura resiliência, idempotência e tolerância a falhas. São elas:

- ```InventoryQueue```: recebe eventos de reserva, liberação e confirmação de estoque, consumidos pelo ```inventory/locking-service```.  
- ```OrderQueue```: armazena mensagens relacionadas ao status de pagamento, produzidas pelo ```payment-service``` e consumidas pelo ```order-service```.  
- ```NotifyQueue```: canaliza eventos de negócio como criação, pagamento ou cancelamento de pedidos, produzidas pelo ```order-service``` e consumidas pelo ```notification-service```.

### 2.4. Mecanismos de persistência de dados

A camada de persistência é composta por dois mecanismos complementares:

- ```Aurora PostgreSQL (Cluster)```: banco relacional principal, acessado de forma centralizada por meio do ```RDS Proxy```, que gerencia conexões e aumenta a eficiência do uso do cluster. É utilizado por serviços críticos como ```auth```, ```catalog```, ```search``` e ```order```.   
- ```DynamoDB```: banco NoSQL de baixa latência, adotado para cenários de locks, carrinho de compras e contadores. Sua capacidade de TTL e escrita condicional garante consistência no controle de estoque e reservas.

### 2.5. Observabilidade

Do ponto de vista de suporte e monitoramento, destacam-se dois componentes:

- ```CloudWatch (logs/métricas)```: consolida métricas e registros de execução de todos os serviços, filas e instâncias EC2. Garante visibilidade operacional e subsidia alarmes de disponibilidade.  
- ```Control Plane (EKS)```: gerencia o cluster Kubernetes, coordenando a orquestração de containers, auto-scaling e health checks dos microsserviços. Fornece APIs para deploy, monitoramento e manutenção do ambiente.

## 3. Justificativa da Arquitetura e Tecnologias

&emsp;A escolha por uma arquitetura de microserviços, em comparação ao modelo monolítico tradicional, se baseia em princípios modernos de engenharia de _software_ que priorizam modularidade, escalabilidade e resiliência operacional. Sistemas monolíticos concentram todas as funcionalidades em um único aplicativo, o que pode gerar gargalos de desempenho, dificuldade de manutenção e risco elevado de falhas críticas. Por outro lado, a abordagem de microserviços fragmenta a aplicação em unidades independentes, cada uma responsável por uma funcionalidade específica, permitindo que evoluções, correções e testes sejam realizados de forma isolada e sem impactar o funcionamento global do sistema. Essa estratégia também possibilita que diferentes equipes de desenvolvimento trabalhem simultaneamente em serviços distintos, acelerando o ciclo de entrega e promovendo entrega contínua (CI/CD) de forma segura e eficiente.

&emsp;A decisão de hospedar os microserviços na nuvem, ao invés de servidores on-premise, se apoia na necessidade de elasticidade, disponibilidade e redução de complexidade operacional. Plataformas de nuvem, como AWS, oferecem recursos de escalabilidade automática, gerenciamento centralizado de infraestrutura, redundância geográfica e recuperação de desastres integrada. Esses fatores são essenciais para garantir alta disponibilidade e confiabilidade em aplicações corporativas modernas, além de reduzir custos com manutenção de hardware e suporte técnico local. A nuvem também facilita a integração de serviços complementares, como bancos de dados gerenciados, sistemas de fila e monitoramento, criando um ecossistema robusto para aplicações distribuídas.

&emsp;O uso de **Kubernetes** como orquestrador de containers potencializa os benefícios dos microserviços, fornecendo ferramentas avançadas de gerenciamento, monitoramento e escalonamento de cada serviço. Kubernetes garante balanceamento de carga, auto-recuperação de pods com falha, _deploys_ sem _downtime_ e escalabilidade automática baseada em métricas de utilização. Essa orquestração torna a infraestrutura mais resiliente e reduz significativamente o esforço necessário para operações de DevOps, permitindo foco maior no desenvolvimento de funcionalidades e melhoria contínua do produto.

&emsp;Do ponto de vista de tecnologias implementadas na arquitetura, o _frontend_ será desenvolvido em **React**, oferecendo produtividade, componentes reutilizáveis, modularidade e interface responsiva. O _backend_ será estruturado em microserviços, cada um containerizado via **Docker**, garantindo isolamento de ambientes, consistência entre deploys e rastreabilidade completa das versões de cada serviço. Essa abordagem facilita testes automatizados, _rollback_ rápido em caso de falhas e integração contínua com _pipelines_ de CI/CD, promovendo segurança, eficiência e confiabilidade operacional.

&emsp;Além disso, a infraestrutura em AWS fornece recursos avançados para suportar aplicações distribuídas em larga escala, incluindo serviços de monitoramento, bancos de dados escaláveis, armazenamento redundante e redes privadas seguras. A combinação de microserviços, Docker, Kubernetes e nuvem cria um ambiente moderno e robusto, capaz de adaptar-se rapidamente às demandas de usuários, reduzir o tempo de resposta a incidentes e oferecer qualidade de serviço consistente, mesmo em cenários de alta carga ou falhas pontuais em algum serviço.

&emsp;Em síntese, a adoção dessa arquitetura representa uma abordagem alinhada às melhores práticas de engenharia de software, permitindo que a aplicação seja escalável, resiliente, segura e de fácil manutenção, com infraestrutura moderna que suporta crescimento contínuo e inovação constante.

---

## 4. Plano de Deploy Detalhado na AWS

### 4.1. Introdução

O deploy do microsserviço de autenticação na AWS utiliza uma arquitetura de microserviços distribuída, implementando boas práticas de segurança, escalabilidade e isolamento de recursos. O sistema foi projetado para fornecer autenticação robusta utilizando **Node.js/Express** com **TypeScript**, **PostgreSQL** como banco de dados e **Docker** para containerização.

### 4.2. Configuração da Infraestrutura na AWS

#### 4.2.1. Criação da VPC (Virtual Private Cloud)

O primeiro passo é estabelecer uma rede virtual isolada na AWS que fornecerá o ambiente seguro para todos os recursos da aplicação.

**Acessar Serviço VPC:**
1. No console da AWS, procure por **"VPC"** na barra de pesquisa
2. Clique em **"Criar VPC"**

<center>Figura 1 - Criação da VPC</center>

![Criação da VPC](assets/arquitetura-inicial/vpc1.png)

<center>Fonte: Autores (2025)</center>

**Configurações da VPC:**
- **Recurso a criar**: Somente VPC
- **Tag de nome**: `vpc-arquitetura-inicial`
- **Bloco CIDR IPv4**: `10.0.0.0/16`

3. Descer a tela e clicar em **"Criar VPC"**

#### 4.2.2. Criação das Sub-redes

As sub-redes segmentam a VPC em diferentes zonas de disponibilidade, proporcionando alta disponibilidade e isolamento de recursos.

**Configurar Sub-redes Privadas:**
1. No menu lateral em **"Painel VPC"** clique em **"Sub-redes"**
2. Clique em **"Criar sub-rede"**

<center>Figura 2 - Configuração da Primeira Sub-rede</center>

![Configuração da Primeira Sub-rede](assets/arquitetura-inicial/subrede1.png)

<center>Fonte: Autores (2025)</center>

**Sub-rede Private1:**
- **ID da VPC**: Selecione a VPC criada `vpc-arquitetura-inicial`
- **Nome da sub-rede**: `private1`
- **Zona de disponibilidade**: `us-east-1a`
- **Bloco CIDR IPv4 da sub-rede**: `10.0.1.0/24`

3. Clicar em **"Adicionar nova sub-rede"**

<center>Figura 3 - Configuração da Segunda Sub-rede</center>

![Configuração da Segunda Sub-rede](assets/arquitetura-inicial/subrede2.png)

<center>Fonte: Autores (2025)</center>

**Sub-rede Private2:**
- **Nome da sub-rede**: `private2`
- **Zona de disponibilidade**: `us-east-1a`
- **Bloco CIDR IPv4 da sub-rede**: `10.0.2.0/24`

4. Clicar em **"Adicionar nova sub-rede"**

<center>Figura 4 - Configuração da Terceira Sub-rede</center>

![Configuração da Terceira Sub-rede](assets/arquitetura-inicial/subrede3.png)

<center>Fonte: Autores (2025)</center>

**Sub-rede Private3:**
- **Nome da sub-rede**: `private3`
- **Zona de disponibilidade**: `us-east-1b`
- **Bloco CIDR IPv4 da sub-rede**: `10.0.3.0/24`

5. Clicar em **"Criar sub-rede"**

#### 4.2.3. Configuração do Grupo de Sub-redes para RDS

O grupo de sub-redes é necessário para distribuir o banco de dados RDS entre múltiplas zonas de disponibilidade.

**Criar Grupo de Sub-redes:**
1. Acesse o serviço **"Aurora and RDS"**
2. No menu lateral esquerdo clique em **"Grupos de sub-redes"**
3. Clique em **"Criar grupo de sub-redes de banco de dados"**

<center>Figura 5 - Configuração do Grupo de Sub-redes</center>

![Configuração do Grupo de Sub-redes](assets/arquitetura-inicial/subnetgroup1.png)

<center>Fonte: Autores (2025)</center>

**Configurações:**
- **Nome**: `rds-subnet-group`
- **Descrição**: `RDS subnet group`
- **VPC**: Selecione a VPC `vpc-arquitetura-inicial`
- **Zonas de disponibilidade**: Selecione apenas `us-east-1a` e `us-east-1b`
- **Sub-redes**: Selecione as três sub-redes: `private1`, `private2` e `private3`

4. Clicar em **"Criar"**

#### 4.2.4. Criação do Security Group do Backend

Os Security Groups funcionam como firewalls virtuais que controlam o tráfego de entrada e saída das instâncias.

**Configurar Security Group Backend:**
1. Acesse o serviço **"EC2"**
2. No painel esquerdo selecione **"Security groups"**
3. Clique em **"Criar grupo de segurança"**

<center>Figura 6 - Configuração do Security Group Backend</center>

![Configuração do Security Group Backend](assets/arquitetura-inicial/sg1.png)

<center>Fonte: Autores (2025)</center>

**Configurações:**
- **Nome do grupo de segurança**: `backend-sg`
- **Descrição**: `Security Group Backend`
- **VPC**: Selecione a VPC `vpc-arquitetura-inicial`

**Regras de Entrada:**
- **Regra 1**: TCP Personalizado, Porta 3001, Origem 0.0.0.0/0
- **Regra 2**: TCP Personalizado, Porta 3002, Origem 0.0.0.0/0
- **Regra 3**: TCP Personalizado, Porta 3003, Origem 0.0.0.0/0
- **Regra 4**: SSH, Origem Meu IP

4. Clicar em **"Criar grupo de segurança"**

#### 4.2.5. Criação do Security Group do Banco de Dados

**Configurar Security Group RDS:**
1. No painel esquerdo selecione **"Security groups"**
2. Clique em **"Criar grupo de segurança"**

<center>Figura 7 - Configuração do Security Group RDS</center>

![Configuração do Security Group RDS](assets/arquitetura-inicial/sg2.png)

<center>Fonte: Autores (2025)</center>

**Configurações:**
- **Nome do grupo de segurança**: `rds-sg`
- **Descrição**: `Security Group Banco`
- **VPC**: Selecione a VPC `vpc-arquitetura-inicial`

**Regras de Entrada:**
- **Regra 1**: PostgreSQL, Origem: `backend-sg`

3. Clicar em **"Criar grupo de segurança"**

#### 4.2.6. Criação do Banco de Dados RDS

**Configurar RDS PostgreSQL:**
1. Acesse o serviço **"Aurora and RDS"**
2. Clique em **"Criar um banco de dados"**

<center>Figura 8 - Seleção do Engine PostgreSQL</center>

![Seleção do Engine PostgreSQL](assets/arquitetura-inicial/rds1.png)

<center>Fonte: Autores (2025)</center>

**Opções do Mecanismo:**
- **Engine**: PostgreSQL

<center>Figura 9 - Configuração de Template e Disponibilidade</center>

![Configuração de Template e Disponibilidade](assets/arquitetura-inicial/rds2.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Template:**
- **Modelos**: Dev/Test
- **Disponibilidade e durabilidade**: Implantação de instância de banco de dados Multi-AZ (2 instâncias)

<center>Figura 10 - Configuração de Identificador e Credenciais</center>

![Configuração de Identificador e Credenciais](assets/arquitetura-inicial/rds3.png)

<center>Fonte: Autores (2025)</center>

**Identificação e Credenciais:**
- **Identificador da instância de banco de dados**: `database-auth`
- **Nome do usuário principal**: `postgres`
- **Gerenciamento de credenciais**: Autogerenciada
- **Senha principal**: `postgrespassword`

<center>Figura 11 - Configuração da Instância</center>

![Configuração da Instância](assets/arquitetura-inicial/rds4.png)

<center>Fonte: Autores (2025)</center>

**Configuração da Instância:**
- **Classe**: Classes com capacidade de intermitência (inclui classes t)
- **Armazenamento**: 20 GiB

<center>Figura 12 - Configuração de Rede</center>

![Configuração de Rede](assets/arquitetura-inicial/rds5.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Conectividade:**
- **VPC**: Selecione a VPC `vpc-arquitetura-inicial`
- **Grupo de sub-redes de banco de dados**: `rds-subnet-group`
- **Grupo de segurança de VPC (firewall)**: Selecionar Existente
- **Selecionar**: `rds-sg` e desselecionar o default

<center>Figura 13 - Configuração de Monitoramento</center>

![Configuração de Monitoramento](assets/arquitetura-inicial/rds6.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Monitoramento:**
- **Performance Insights**: Desabilitado
- **Enhanced Monitoring**: Desabilitado

<center>Figura 14 - Configurações Adicionais</center>

![Configurações Adicionais](assets/arquitetura-inicial/rds7.png)

<center>Fonte: Autores (2025)</center>

**Configuração Adicional:**
- **Nome do banco de dados inicial**: `auth`
- **Backups automatizados**: Desabilitado
- **Criptografia**: Desabilitado

3. Clicar em **"Criar banco de dados"**

#### 4.2.7. Criação do Gateway da Internet

O Internet Gateway permite comunicação entre a VPC e a internet pública.

**Configurar Internet Gateway:**
1. Acesse o serviço **"VPC"**
2. No menu lateral clique em **"Gateways da internet"**
3. Clique em **"Criar gateway da Internet"**

<center>Figura 15 - Criação do Gateway da Internet</center>

![Criação do Gateway da Internet](assets/arquitetura-inicial/gateway.png)

<center>Fonte: Autores (2025)</center>

**Configurações:**
- **Tag de nome**: `gateway-arquitetura-inicial`

4. Clique em **"Criar gateway da Internet"**
5. Clique no botão **"Associar a um VPC"**
6. Selecione a VPC: `vpc-arquitetura-inicial`
7. Clique no botão **"Associar gateway da Internet"**

#### 4.2.8. Criação e Configuração da Sub-rede Pública

A sub-rede pública permitirá acesso direto à internet para as instâncias EC2.

**Criar Sub-rede Pública:**
1. No menu lateral clique em **"Sub-redes"**
2. Clique em **"Criar sub-rede"**

<center>Figura 16 - Configuração da Sub-rede Pública</center>

![Configuração da Sub-rede Pública](assets/arquitetura-inicial/subnetp1.png)

<center>Fonte: Autores (2025)</center>

**Configurações:**
- **VPC**: Selecione `vpc-arquitetura-inicial`
- **Nome da sub-rede**: `publica1`
- **Zona de disponibilidade**: `us-east-1a`
- **Bloco CIDR IPv4 da sub-rede**: `10.0.10.0/24`

3. Clicar em **"Criar sub-rede"**

**Configurar Tabela de Rotas:**
1. No painel esquerdo clique em **"Tabela de rotas"**
2. Clique em **"Criar tabela de rotas"**

<center>Figura 17 - Criação da Tabela de Rotas</center>

![Criação da Tabela de Rotas](assets/arquitetura-inicial/rtb1.png)

<center>Fonte: Autores (2025)</center>

**Configurações da Tabela:**
- **Nome**: `rtb-public`
- **VPC**: Selecione `vpc-arquitetura-inicial`

3. Clique em **"Criar tabela de rotas"**
4. Selecione a rota criada: `rtb-public`
5. Vá na guia **"Rotas"** e clique em **"Editar rotas"**

<center>Figura 18 - Configuração das Rotas</center>

![Configuração das Rotas](assets/arquitetura-inicial/rtb2.png)

<center>Fonte: Autores (2025)</center>

6. Clique em **"Adicionar rota"**
7. **Destino**: `0.0.0.0/0`
8. **Alvo**: Gateway da Internet
9. Selecione o Gateway: `gateway-arquitetura-inicial`
10. Clique em **"Salvar alterações"**

#### 4.2.9. Criação da Instância EC2 Backend

A instância EC2 hospedará os microsserviços de autenticação desenvolvidos em Node.js/TypeScript.

**Configurar EC2 Backend:**
1. Acesse o serviço **"EC2"**
2. Clique em **"Executar instância"**

<center>Figura 19 - Configuração Básica da Instância Backend</center>

![Configuração Básica da Instância Backend](assets/arquitetura-inicial/ec2_1.png)

<center>Fonte: Autores (2025)</center>

**Configurações Básicas:**
- **Nome**: `backend`
- **Imagem**: Ubuntu
- **Par de chaves**: Configure conforme necessário

<center>Figura 20 - Configurações de Rede da Instância Backend</center>

![Configurações de Rede da Instância Backend](assets/arquitetura-inicial/ec2_2.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Rede:**
- **VPC**: Selecione `vpc-arquitetura-inicial`
- **Sub-rede**: Selecione `publica1`
- **Atribuir IP público automaticamente**: Habilitado
- **Security Group**: Selecionar grupo existente `backend-sg`

3. Clique em **"Executar instância"**

#### 4.2.10. Configuração do Backend

**Conectar via SSH:**
1. No serviço EC2, acesse **"Instâncias"**
2. Selecione a instância backend e clique em **"Conectar"**
3. Na aba **"Cliente SSH"**, copie o comando de exemplo
4. Execute o comando no terminal local onde está a chave .pem

**Autenticação GitHub:**
```bash
ssh-keygen -t ed25519 -C "seu-email@sou.inteli.edu.br"
cat ~/.ssh/id_ed25519.pub
# Copiar a chave e adicionar na conta do GitHub (Settings > SSH and GPG keys)
```

**Instalação do Docker:**
```bash
# Atualizar sistema
sudo apt-get update -y && sudo apt-get upgrade -y

# Instalar dependências
sudo apt-get install -y ca-certificates curl gnupg
sudo apt install -y docker.io docker-compose nodejs npm git curl

# Adicionar repositório Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] 
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" 
| sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

sudo usermod -aG docker $USER && newgrp docker
node -v && npm -v && docker -v && docker compose version
```

**Configuração da Aplicação:**
```bash
# Clonar repositório
git clone git@github.com:Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03/apps/backend/services/auth

# Configurar variáveis de ambiente
nano .env
```

**Conteúdo do arquivo .env:**
```bash
DB_HOST={Endpoint RDS}
DB_USER=postgres
DB_PASSWORD=postgrespassword
DB_NAME=auth
REGISTER_PORT=3001
LOGIN_PORT=3002
DELETE_PORT=3003
FORGOT_PORT=3004
```

**Inicialização dos Serviços:**
```bash
sudo systemctl enable --now docker
docker compose up -d --build
docker logs -f register
```

**Acesso**: `http://{IP_PUBLICO}:3001`

#### 4.2.11. Criação da Instância EC2 Frontend

A instância EC2 frontend servirá a interface do usuário e atuará como proxy para os microsserviços.

**Configurar EC2 Frontend:**
1. Acesse o serviço **"EC2"**
2. Clique em **"Executar instância"**

<center>Figura 21 - Configuração Básica da Instância Frontend</center>

![Configuração Básica da Instância Frontend](assets/arquitetura-inicial/ec2front_1.png)

<center>Fonte: Autores (2025)</center>

**Configurações Básicas:**
- **Nome**: `frontend`
- **Imagem**: Ubuntu
- **Par de chaves**: Configure conforme necessário

<center>Figura 22 - Configurações de Rede da Instância Frontend</center>

![Configurações de Rede da Instância Frontend](assets/arquitetura-inicial/ec2front_2.png)

<center>Fonte: Autores (2025)</center>

**Configurações de Rede:**
- **Criar grupo de segurança**: Habilitado
- **Permitir tráfego SSH de**: Habilitado
- **Permitir tráfego HTTPS da Internet**: Habilitado
- **Permitir tráfego HTTP da Internet**: Habilitado

3. Clique em **"Executar instância"**

#### 4.2.12. Configuração do Frontend

**Conectar à Instância:**
1. Após executar a instância, clique em **"Visualizar todas as Instâncias"**
2. Selecione a EC2 do frontend e clique em **"Conectar"**

**Instalação de Dependências:**
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential
sudo apt install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER
# Fazer logout/login da EC2 para aplicar permissão
```

**Autenticação GitHub:**
```bash
ssh-keygen -t ed25519 -C "seu-email@sou.inteli.edu.br"
cat ~/.ssh/id_ed25519.pub
# Copiar a chave e adicionar na conta do GitHub
```

**Configuração da Aplicação:**
```bash
git clone git@github.com:Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03/apps/frontend

sudo apt clean
docker system prune -af

# Antes de prosseguir edite os arquivos que fazem referencia a IP publico do backend para alterar o IP para o IP da EC2 do backend

docker build -t meu-frontend .
docker run -d -p 80:3000 meu-frontend
```

**Acesso**: `http://{IP_PUBLICO}`
