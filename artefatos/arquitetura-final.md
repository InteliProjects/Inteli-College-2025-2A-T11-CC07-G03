# Documentação da Arquitetura Final

## Sumário
1. [Diagrama de Implantação e Componentes](#1-diagrama-de-implantação-e-componentes)
2. [Documentação Kubernetes e Docker](#2-documentação-kubernetes-e-docker)
   - [2.1 Introdução ao Kubernetes](#21-introdução-ao-kubernetes)
   - [2.2 Análise da Infraestrutura](#22-análise-da-infraestrutura)
   - [2.3 Componentes do Sistema](#23-componentes-do-sistema)
      - [2.3.1 Namespace e Configurações](#231-namespace-e-configurações)
      - [2.3.2 Serviços de Autenticação](#232-serviços-de-autenticação)
      - [2.3.3 Serviços de Eventos](#233-serviços-de-eventos)
      - [2.3.4 Serviços de Carrinho](#234-serviços-de-carrinho)
      - [2.3.5 Serviço de Pagamento](#235-serviço-de-pagamento)
3. [Plano de Recuperação de Falhas](#3-plano-de-recuperação-de-falhas)

## 1. Diagrama de Implantação e Componentes

A arquitetura apresentada no diagrama reflete uma abordagem moderna para sistemas distribuídos, onde cada componente foi pensado para trabalhar em harmonia com os demais. O que vemos aqui é uma plataforma que cresce naturalmente com a demanda, sem comprometer a estabilidade ou a experiência do usuário.

<p align="center"><b>Imagem 1 - Diagrama de Plataforma Distribuída</b></p>
<p align="center"><img src="assets/diagrama-de-plataforma-distribuida.png" alt="Diagrama Implantacao"></p>
<p align="center">Material produzido pelos autores (2025).</p>

Na entrada do sistema, o Application Load Balancer funciona como um porteiro inteligente, direcionando cada requisição para onde ela precisa ir. Requisições por páginas web seguem para o frontend hospedado em S3, enquanto chamadas de API são encaminhadas ao API Gateway. Essa separação mantém as preocupações organizadas e permite que cada parte evolua no seu próprio ritmo.

O API Gateway atua como um intermediário diplomático entre o mundo externo e os microserviços internos. Ele cuida de questões como autenticação e controle de tráfego, liberando os serviços para focarem no que fazem de melhor. Por trás dele, um cluster Kubernetes orquestra diversos microserviços especializados - desde o gerenciamento de usuários até o processamento de pagamentos - cada um rodando de forma independente mas coordenada.

Para persistir dados, a arquitetura combina o melhor de dois mundos: RDS cuida de informações que precisam de relacionamentos complexos e transações rigorosas, enquanto DynamoDB lida com dados que precisam ser acessados rapidamente e em grande escala. Não é uma questão de escolher um ou outro, mas de usar cada ferramenta onde ela brilha.

A comunicação entre serviços acontece de duas formas. Para interações imediatas, há chamadas diretas através do API Gateway. Para processamentos que podem esperar, o sistema usa SQS FIFO que garante que as mensagens sejam processadas na ordem certa, conectando-se a funções Lambda que despertam quando há trabalho a fazer.

Essa combinação de componentes síncronos e assíncronos cria um sistema resiliente, onde um problema em uma parte não derruba o resto da plataforma. O resultado é uma arquitetura que escala quando precisa, economiza quando pode, e continua funcionando mesmo quando algumas peças precisam de manutenção.

## 2. Documentação Kubernetes e Docker

### 2.1 Introdução ao Kubernetes

O Kubernetes (K8s) constitui uma plataforma de orquestração de contêineres de código aberto que revolucionou significativamente a arquitetura de sistemas distribuídos contemporâneos. Originalmente concebido pelos engenheiros do Google, fundamentado em uma década de experiência com o sistema interno Borg, o Kubernetes estabeleceu-se como o paradigma dominante para a gestão de aplicações containerizadas em escala empresarial.

### 2.2 Análise da Infraestrutura

A infraestrutura implementada em nosso projeto utiliza uma arquitetura de microserviços, orquestrada através do Kubernetes. O arquivo de configuração localizado em `/apps/fullstack/backend/k8s/backend.yaml` representa nossa infraestrutura como código (IaC), definindo todos os componentes necessários para o funcionamento do sistema distribuído.

### 2.3 Componentes do Sistema

#### 2.3.1 Namespace e Configurações

Nossa infraestrutura começa com a definição de um namespace dedicado para o backend:

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: backend
```

Este namespace isola logicamente nossos recursos, proporcionando uma melhor organização e segurança. Além disso, implementamos um ConfigMap para o Nginx, que atua como nosso gateway de API, gerenciando o roteamento de requisições para os diferentes microserviços:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: nginx-config
  namespace: backend
```

#### 2.3.2 Serviços de Autenticação

O sistema implementa um conjunto abrangente de serviços de autenticação, cada um com sua responsabilidade específica:

1. Registro de Usuários (porta 3001)
2. Login (porta 3002)
3. Deletar Usuário (porta 3003)
4. Recuperação de Senha (porta 3004)

#### 2.3.3 Serviços de Eventos

O serviço de eventos (porta 3005) é responsável pelo gerenciamento de eventos no sistema:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: event-pv
spec:
  capacity:
    storage: 10Gi
```

#### 2.3.4 Serviços de Carrinho

A funcionalidade de carrinho é implementada através de quatro microserviços distintos:

1. Listagem (porta 4001)
2. Criação (porta 4002)
3. Atualização (porta 4003)
4. Deletar (porta 4004)

Estes serviços utilizam o DynamoDB da AWS como banco de dados, demonstrando a integração com serviços cloud:

```yaml
stringData:
  AWS_REGION: "us-east-1"
  DYNAMODB_TABLE_NAME: "cart-items"
```

#### 2.3.5 Serviço de Pagamento

O serviço de pagamento (porta 5001) é implementado como um mock service para simulação de transações financeiras. Possui configurações especiais de timeout para acomodar delays de processamento:

```yaml
proxy_read_timeout: 40s
proxy_connect_timeout: 10s
proxy_send_timeout: 10s
```

Esta arquitetura distribuída demonstra uma implementação robusta de microserviços, aproveitando as capacidades do Kubernetes para orquestração de contêineres, gerenciamento de configuração e descoberta de serviços. A utilização de probes de saúde, volumes persistentes e secrets demonstra uma preocupação com a resiliência e segurança do sistema.

## 3. Plano de Recuperação de Falhas

O plano de recuperação foi estruturado para preservar disponibilidade e consistência mesmo diante de incidentes severos. Ele combina mecanismos automáticos do Kubernetes, recursos gerenciados da AWS e rotinas operacionais que reduzem o tempo de reação da equipe.

### 3.1 Estratégias de Replicação e Escalabilidade Proativa
- **Pods replicados e métricas de CPU:** Os `Deployments` do cluster Kubernetes são configurados para manter, em produção, pelo menos duas réplicas por microserviço. O `Horizontal Pod Autoscaler` monitora o consumo de CPU e aciona escala horizontal sempre que a média ultrapassa 60% por cinco minutos, garantindo absorção de picos antes da saturação.
- **Auto Scaling Group para workloads complementares:** As instâncias EC2 do módulo `asg` (`apps/infra/modules/asg/main.tf`) operam com capacidade elástica (mínimo 1, máximo 4). Alertas de CloudWatch são alinhados ao mesmo limiar de 60% de CPU para ampliar o pool de servidores quando o cluster precisar de mais nós para agendar pods.
- **Armazenamento resiliente:** O plano operacional prevê RDS em modo Multi-AZ com réplicas síncronas, enquanto o DynamoDB opera como serviço gerenciado distribuído em múltiplas zonas. Ambos suportam read replicas opcionais para workloads analíticos sem impactar produção.

### 3.2 Fallback e Degradação Controlada
- **Fila SQS + Lambdas como amortecedor:** Eventos que podem ser processados de forma assíncrona são enfileirados em SQS FIFO; as funções Lambda (`apps/infra/main.tf`) consomem a fila e mantêm a ordem. Em caso de lentidão no backend, o frontend informa ao usuário que o pedido entrou na fila e prossegue quando a Lambda confirmar a disponibilidade de ingressos.
- **Roteamento via Nginx/API Gateway:** O Nginx no cluster (`apps/fullstack/backend/k8s/backend.yaml`) e o API Gateway redirecionam chamadas para endpoints saudáveis. Se um microserviço estiver indisponível, a configuração devolve respostas padronizadas de indisponibilidade temporária e registra o fallback para auditoria.
- **Feature flags de degradação:** O ConfigMap do gateway permite desligar apenas rotas problemáticas, preservando funcionalidades críticas como autenticação e consulta de eventos enquanto correções são aplicadas.

### 3.3 Reinicialização Automática de Containers
- **Auto-healing nativo do Kubernetes:** Todas as cargas utilizam `restartPolicy: Always`. As `livenessProbe` e `readinessProbe` declaradas no `backend.yaml` garantem que pods travados sejam reiniciados e que apenas instâncias saudáveis recebam tráfego.
- **Resiliência de dados locais:** Os `PersistentVolumeClaims` do Postgres (`auth-pvc`, `event-pvc`) preservam dados mesmo após reinicializações. Montagens são reanexadas automaticamente quando o pod volta ao ar.
- **Configuração reidempotente:** Secrets e ConfigMaps versionados no repositório são reaplicados em cada `kubectl apply`, reduzindo a chance de drift manual entre ambientes.

### 3.4 Contingências para Falhas Críticas
- **Banco de dados:** RDS mantém backups automáticos diários e permite `point-in-time recovery`. Em um desastre regional, restauramos a partir do último snapshot em outra região e apontamos o API Gateway/ALB para o novo endpoint.
- **Recuperação de infraestrutura:** Terraform (`apps/infra/main.tf`) possibilita reprovisionar toda a pilha em menos de uma hora. Scripts como `scripts/build_deployments.sh` recompilam imagens e atualizam Lambdas rapidamente após incidentes.
- **Observabilidade e runbooks:** Logs centralizados (CloudWatch, S3) e métricas de fila permitem identificar falhas antes de impacto generalizado. Runbooks catalogam fluxos de failover, desde o isolamento de pods problemáticos até o redirecionamento de DNS.

### 3.5 Fluxo Operacional de Resposta
1. **Detecção:** Alarmes de CPU (60%), fila crescente ou probes falhando disparam alertas no canal de incidentes.
2. **Isolamento:** SLOs guiam a decisão de escalar horizontalmente, pausar rotas via ConfigMap ou mover tráfego para a fila.
3. **Recuperação:** Aplique `kubectl rollout restart` ou reimplante módulos Terraform conforme o elemento afetado, validando com probes e testes de fumaça automatizados.
4. **Devolução de serviço:** Encerrar degradação, reabrir rotas e monitorar métricas por pelo menos 30 minutos para confirmar estabilidade.
5. **Pós-incident report:** Documentar causa raiz, atualizações de runbook e melhorias de automação (por exemplo, novos testes de caos ou alarmes adicionais).

Essas práticas mantêm a plataforma disponível mesmo diante de falhas parciais, viabilizando crescimento seguro e garantindo previsibilidade para usuários e organizadores de eventos.
