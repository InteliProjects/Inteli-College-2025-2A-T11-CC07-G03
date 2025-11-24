# PulseStage - Frontend

Este repositório contém o **frontend** da plataforma **PulseStage**, desenvolvido em **Next.js 13+ (App Router)**.  
O sistema oferece uma experiência moderna para login, registro, compra de ingressos, visualização de eventos e gerenciamento de tickets.

---

## Estrutura do Projeto

```
frontend/
├── app/ # Rotas principais da aplicação
│ ├── cart/ # Página do carrinho
│ ├── events/[eventId] # Página dinâmica de detalhes do evento
│ ├── login/ # Tela de login
│ ├── my-tickets/ # Página de ingressos do usuário
│ ├── payment/ # Tela de pagamento
│ ├── register/ # Cadastro de usuário
│ ├── globals.css # Estilos globais
│ ├── layout.tsx # Layout raiz da aplicação
│ └── page.tsx # Página inicial
│
├── components/ # Componentes reutilizáveis
├── hooks/ # Hooks customizados
├── lib/ # Funções auxiliares e utilitários
├── public/ # Arquivos estáticos (imagens, ícones, etc.)
├── styles/ # Estilos específicos
│
├── Dockerfile # Configuração para container Docker
├── index.html # Página estática auxiliar
├── .gitignore # Arquivos e pastas ignorados pelo Git
└── components.json # Configuração de componentes

```

---

## Tecnologias Utilizadas

- [Next.js 13+ (App Router)](https://nextjs.org/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Docker](https://www.docker.com/)

---

## Como Rodar o Projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/link-do-repositorio
cd apps/frontend
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Rodar em modo desenvolvimento

```bash
npm run dev
Acesse em: http://localhost:3000
```

### 4. Build para produção

```bash
npm run build
npm start
```

### 5. Rodando com Docker

```bash
docker build -t pulsestage-frontend .
docker run -p 3000:3000 pulsestage-frontend
```

## Passo a passo completo para rodar o frontend Next.js usando Docker na sua EC2

```bash

# 1. Conectar na EC2
ssh -i "SUA_CHAVE.pem" ubuntu@SEU_IP_EC2

# 2. Atualizar pacotes e instalar dependências do sistema
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential

# 3. Instalar Docker
sudo apt install -y docker.io
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER  # Permite rodar docker sem sudo
# Depois faça logout/login da EC2 para aplicar permissão sem sudo

# 4. Clonar repositório (substitua pela branch desejada)
git clone -b feat/telas-frontend git@github.com:Inteli-College/2025-2A-T11-CC07-G03.git
cd 2025-2A-T11-CC07-G03/apps/frontend

# 5. Limpar espaço caso necessário
sudo apt clean
docker system prune -af

# 6. Build da imagem Docker
docker build -t meu-frontend .

# 7. Rodar o container do frontend Next.js
docker run -d -p 3000:3000 meu-frontend

# 8. Verificar se o container está rodando
docker ps

# Agora você pode acessar o frontend pelo navegador:
# http://<IP-da-EC2>:3000

```