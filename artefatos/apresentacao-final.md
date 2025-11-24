# Vídeo de apresentação técnica da solução

&nbsp;&nbsp;&nbsp;&nbsp;O projeto teve como principal objetivo implantar uma aplicação fullstack conteinerizada, utilizando Docker para empacotamento dos componentes e Kubernetes como orquestrador em ambiente de nuvem (AWS).

&nbsp;&nbsp;&nbsp;&nbsp;O frontend foi publicado no Amazon S3, completando a arquitetura distribuída e escalável da solução.

&nbsp;&nbsp;&nbsp;&nbsp;O foco principal foi garantir:

- Padronização do deploy por meio de scripts automatizados (deploy-master.sh e deploy-worker.sh);
- Disponibilidade e isolamento de componentes via contêineres Docker;
- Escalabilidade e resiliência com Kubernetes;
- Observabilidade e validação funcional com comandos de teste e verificação de logs.

## Estrutura técnica

&nbsp;&nbsp;&nbsp;&nbsp;A aplicação é composta por múltiplos microserviços backend, um frontend estático e um gateway de API, implantados em um cluster Kubernetes com topologia master–worker.

- Componentes principais:
    - Backend: múltiplos serviços (auth, cart, ticket, payment, etc.) rodando em pods Docker.
    - Frontend: hospedado no bucket S3 configurado para static website hosting.
    - Banco de dados: DynamoDB
    - Orquestração: Kubernetes controlando o ciclo de vida de cada pod.
    - Scripts de automação:
        - deploy-master.sh: instala Docker, containerd e Kubernetes, inicializa o cluster e aplica os manifestos.
        - deploy-worker.sh: adiciona o worker ao cluster automaticamente via SSM.

&nbsp;&nbsp;&nbsp;&nbsp;O vídeo demonstra a implementação do projeto através dos scripts citados, apresentando o funcionamento completo da aplicação, desde a inicialização do cluster até o deploy final dos serviços, evidenciando o domínio técnico e a coerência metodológica da equipe.

&nbsp;&nbsp;&nbsp;&nbsp;A demonstração pode ser encontra [nesse link](https://www.youtube.com/watch?v=ZmF3FrQp0RY).