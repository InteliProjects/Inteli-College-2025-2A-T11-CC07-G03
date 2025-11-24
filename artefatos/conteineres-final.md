# Conteinerização e Orquestração da Aplicação

## Sumário
1. [Demonstração em Vídeo](#demonstração-em-vídeo)
2. [Docker Compose e Serviços](#docker-compose-e-serviços)
3. [Orquestração com Kubernetes](#orquestração-com-kubernetes)
4. [Processo de Build das Imagens](#processo-de-build-das-imagens)
5. [Implementação e Testes](#implementação-e-testes)

## Demonstração em Vídeo

[Link para o vídeo demonstrativo da aplicação conteinerizada](https://drive.google.com/file/d/1eM1LQ4L4eRZz73kvb6lJ-Eh5grAHLcc9/view?usp=sharing)

## Docker Compose e Serviços

Nossa aplicação é estruturada em uma arquitetura de microserviços, onde cada componente é containerizado individualmente. Os principais serviços incluem:

### Serviços de Autenticação
- Login
- Registro
- Remoção de usuário
- Recuperação de senha

### Serviços de Eventos
- Listagem de eventos

### Serviços de Carrinho
- Criação
- Listagem
- Atualização
- Remoção

### Serviço de Pagamento
- Pagamento mockado

Cada serviço é construído usando a mesma base de imagem Docker, utilizando Node.js. A estrutura do Dockerfile de cada serviço segue um padrão de multi-stage build:
- Estágio de build: Compila o código TypeScript
- Estágio de runtime: Contém apenas as dependências de produção necessárias

## Orquestração com Kubernetes

A orquestração dos containers é realizada utilizando Kubernetes, que gerencia o ciclo de vida dos containers, escalonamento e resiliência da aplicação. Nossa configuração Kubernetes inclui:

### Namespace Dedicado
Um namespace específico `backend` para isolar os recursos da aplicação.

### Pods e Workers
Cada microserviço é executado em pods independentes, permitindo:
- Isolamento de recursos
- Escalonamento independente
- Auto-recuperação em caso de falhas
- Balanceamento de carga entre instâncias

## Processo de Build das Imagens

O processo de build das imagens Docker é automatizado através do script `build-images.sh`, que:
1. Identifica todos os microserviços no diretório backend/services
2. Executa o build de cada Dockerfile individualmente
3. Aplica tags apropriadas para cada imagem
4. Prepara as imagens para deploy no ambiente Kubernetes

O script inclui tratamento de erros e feedback visual do progresso, garantindo que todas as imagens sejam construídas corretamente antes do deploy.

## Implementação e Testes

O deploy da aplicação segue os seguintes passos:
1. Build das imagens Docker dos microserviços
2. Push das imagens para o registry
3. Aplicação das configurações Kubernetes na EC2
4. Verificação dos serviços através de requisições Postman para validar:
   - Autenticação de usuários
   - Operações do carrinho
   - Listagem de eventos

A arquitetura distribuída permite que cada componente seja atualizado independentemente, minimizando o impacto em caso de alterações ou problemas em serviços específicos.
