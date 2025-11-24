# Infraestrutura e Integração da Aplicação – Sistema de Vendas de Ingressos

## Introdução

Este artefato documenta a infraestrutura em nuvem e a integração entre os módulos front-end e back-end do **sistema de vendas de ingressos**, desenvolvido para suportar picos de acesso durante grandes eventos, lançamentos e promoções.  

A arquitetura foi provisionada utilizando **Terraform**, garantindo reprodutibilidade, versionamento de infraestrutura e possibilidade de rollback rápido. O ambiente foi planejado para ser **distribuído, escalável e resiliente**, minimizando riscos de indisponibilidade em momentos críticos de alta demanda.  

### Foco principal:
* **Alta disponibilidade:** Estrutura modular em subnets públicas e privadas, com bastion host e segurança segmentada.
* **Escalabilidade:** EC2 preparada para Auto Scaling, pronta para lidar com sobrecarga de usuários em grandes eventos.
* **Observabilidade:** Logs distribuídos e centralizados em bucket S3 para auditoria e monitoramento.
* **Segurança:** Acesso restrito por security groups e bastion host, protegendo instâncias e banco de dados.

---

## Diagrama de Implantação

<p align="center"><b>Imagem 1 - Diagrama Implantacao</b></p>
<p align="center"><img src="assets/diagrama-implantacao.png" alt="Diagrama Implantacao"></p>
<p align="center">Material produzido pelos autores (2025).</p>


O diagrama destacará:
* VPC e subnets (pública/privada)
* Bastion host para administração segura
* EC2 executando front-end e back-end integrados
* RDS para persistência das vendas, clientes e pedidos
* S3 para armazenamento de logs
* Security groups controlando fluxos de tráfego
* ALB (Application Load Balancer) previsto para rotear requisições entre múltiplas instâncias

---

## Componentes e Justificativas

### 1. AWS VPC
* **Função:** Rede virtual isolada para todo o ambiente  
* **Justificativa:** Essencial para proteger os dados dos clientes e pedidos, segmentando a rede e controlando acesso aos recursos

### 2. Subnets Públicas e Privadas
* **Função:** Subnets públicas para bastion host e ALB; privadas para EC2 e RDS  
* **Justificativa:** Evita exposição direta da aplicação e banco de dados, reduzindo riscos de ataque

### 3. Security Groups
* **Função:** Regras de firewall que controlam acesso à aplicação e ao banco  
* **Justificativa:** Garantem que apenas portas necessárias estejam abertas (HTTP/HTTPS, SSH restrito ao bastion host)

### 4. AWS EC2
* **Função:** Hospeda a aplicação fullstack (frontend em React/Next e backend em Node.js)  
* **Justificativa:** Permite total controle sobre ambiente de execução, ideal para otimizações de desempenho e ajustes finos  
* **Escalabilidade:** Arquitetura preparada para Auto Scaling Group, crucial para eventos de pico de tráfego

### 5. AWS RDS
* **Função:** Banco de dados relacional para persistência de vendas, usuários e pagamentos  
* **Justificativa:** Gerenciado pela AWS, garantindo alta disponibilidade e backups automáticos

### 6. AWS S3
* **Função:** Armazena logs de fluxo da VPC e hospeda assets estáticos do site  
* **Justificativa:** Baixo custo e alta durabilidade, permitindo auditoria e monitoramento de tráfego

### 7. Bastion Host
* **Função:** Ponto único e seguro para acesso SSH às instâncias privadas  
* **Justificativa:** Protege os servidores de exposição pública, atendendo requisitos de segurança

### 8. Application Load Balancer (ALB)
* **Função:** Distribuir tráfego entre múltiplas instâncias EC2 (planejado para iteração futura)  
* **Justificativa:** Essencial para garantir alta disponibilidade e evitar sobrecarga de uma única máquina

### 9. CloudFront
* **Situação:** **Não utilizado nesta entrega inicial** devido a indisponibilidade no ambiente de aprendizado, mas sua inclusão é crucial para uma solução de produção.
* **Justificativa:** Embora a arquitetura atual suporte a aplicação, o CloudFront seria fundamental para **reduzir a latência** global, servindo conteúdo estático do S3 a partir de edge locations mais próximas aos usuários, e para **melhorar a segurança** com proteção contra ataques DDoS e WAF (Web Application Firewall). A arquitetura atual já está preparada para sua futura integração.

### 10. Adendo: Como Integrar o CloudFront
Para adicionar o CloudFront em uma iteração futura, o plano de deploy precisaria ser atualizado com as seguintes etapas:
* **Criação de Distribuição:** No Terraform, criar um recurso `aws_cloudfront_distribution` que aponta para o bucket S3 do front-end como sua origem.
* **Configuração de Origem:** A distribuição deve ter uma origem configurada para o bucket S3 que hospeda os arquivos estáticos do front-end.
* **Restrição de Acesso:** Habilitar um `Origin Access Identity (OAI)` para restringir o acesso direto ao bucket S3, garantindo que o conteúdo seja acessível apenas via CloudFront.
* **Configuração de Rotas:** Adicionar um `behavior` para redirecionar requisições do CloudFront para a URL do seu ALB para a parte dinâmica (backend) da aplicação. Isso garantirá que o tráfego estático seja servido via CloudFront e o tráfego dinâmico via ALB/EC2.
* **Atualização do Plano de Deploy:** Após a criação do recurso, executar `terraform plan` e `terraform apply` para provisionar a distribuição. O DNS da aplicação passaria a apontar para o `DomainName` do CloudFront em vez do ALB.

---

## Plano de Deploy Detalhado

### 1. Preparação do Ambiente
Criar arquivo de credenciais temporárias
Abra um editor de texto no Ubuntu (por exemplo, nano):

```bash
nano ~/.aws/credentials
```

No editor, cole o conteúdo que você copiou do AWS Details do Lab, que normalmente tem este formato:

```bash
[default]
aws_access_key_id = <Access Key>
aws_secret_access_key = <Secret Key>
aws_session_token = <Session Token>
region = us-east-1
```

Atenção: Esse token expira em algumas horas, então você precisará atualizar o arquivo com novas credenciais do Lab quando isso acontecer.

- Salvar e sair do nano
- Pressione CTRL+S para salvar, Enter para confirmar e CTRL+X para sair.

Testar se as credenciais funcionam

```bash
aws sts get-caller-identity
```

Se tudo estiver certo, você verá uma resposta similar a esta:

``` 
{
    "UserId": "AKIAxxxx...",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/YourUser"
}
```

Garanta que os arquivos do Terraform (main.tf, módulos s3, vpc, security_groups, rds, alb) e variáveis (allowed_ips, db_username, db_password) estejam corretos.

### 2\. Criação de Par de chaves

Acesse o console da AWS e vá para EC2 --> Key Pairs
Aqui, crie três chaves:
  * Uma chave de acesso para o EC2 do projeto
  * Uma chave de acesso para o EC2 Bastion Host
  * Uma chave de acesso para o EC2 K6

⚠️ Atenção: Os nomes das chaves podem ser quaisquer, porém deverão ser lembrados para os passos futuros

### 3\. Provisionamento da Infraestrutura

Acesse o arquivo ```/apps/fullstack/infra/variables.tf```
Aqui, mude os nomes das chaves pelas criadas no passo anterior.

Depois, abra o terminal e insira:

```bash
cd /apps/fullstack/infra
terraform init
terraform plan -out=tfplan
terraform apply tfplan
```

O Terraform criará:

  * VPC
    * Rede principal com subnets públicas e privadas.
    * 4 subnets (2 públicas e 2 privadas).
    * Internet Gateway e NAT Gateway para tráfego externo.
    * Flow Logs enviados para S3 (vpc-logs-bucket).
  * Security Groups
    * Bastion Host SG (SSH permitido apenas de IPs específicos).
    * Frontend SG (HTTP/HTTPS público, SSH via Bastion).
    * Backend SG (SSH via Bastion, comunicação com RDS).
    * RDS SG (acesso somente pelo backend).
    * ALB SG (HTTP público).
    * K6 SG (para testes de carga).
  * S3 Buckets
    * Bucket para frontend (frontend-s3-bucket).
    * Bucket para logs da VPC (vpc-logs-bucket).
  * Bastion Host
    * EC2 em subnet pública com IP público.
    * Acesso via SSH usando key pair.
  * ALB (Application Load Balancer)
    * Distribui tráfego HTTP para o front-end.
    * Target group configurado com health checks.
    * Listener HTTP (porta 80).
  * ASG (Auto Scaling Group)
    * Grupo de EC2s para frontend e backend.
    * Conectado ao ALB (para o frontend).
    * Configurado para escalabilidade horizontal.
    * Localizada em subnet privada, acessível via Bastion.
  * Instância EC2 do K6
    * Para testes de carga.
    * Localizada em subnet privada, acessível via Bastion.

### 4\. Acessando a EC2 via Bastion Host

```bash
ssh -A -i chave-bastion-host.pem ubuntu@IP_PUBLICO_DO_BASTION
# Da Bastion para EC2 privada:
ssh -i chave-e2-projeto.pem ubuntu@IP_PRIVADO_DA_EC2
```

### 5\. Deploy do Front-end via Nginx + S3 + Back-end

1. **Gerar Chave SSH do Github**

```bash
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -q -N ""
```

2. **Exibir chave SSH no terminal**

```bash
cat ~/.ssh/id_ed25519.pub
```

A saída será algo como:

```bash
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMm... seu-usuario@host
```

3. **Adicionar a chave ao GitHub**

Em um navegador (no seu computador, não na EC2), vá em
GitHub → Settings → SSH and GPG keys → New SSH key.

* Em Title, dê um nome descritivo, por exemplo: ec2-projeto-pulse-stage.
* Em Key type, deixe como Authentication Key.
* Cole a chave pública copiada no campo Key.
* Clique em Add SSH key.

Teste a conexão, digitando no terminal da EC2:
```bash
ssh -T git@github.com
```

Você deve ver um output similiar à
```bash
Hi seu-usuario! You've successfully authenticated, but GitHub does not provide shell access.
```

4. **Clonar o repositório do projeto**

No terminal da EC2, insira:
```bash
git clone git@github.com:Inteli-College/2025-2A-T11-CC07-G03.git
```

5.  **Build do front-end**

```bash
npm --prefix 2025-2A-T11-CC07-G03/apps/fullstack/frontend install
npm --prefix 2025-2A-T11-CC07-G03/apps/fullstack/frontend run build
```

6.  **Sincronizar arquivos para S3**

```bash
aws s3 sync ./out s3://frontend-s3-bucket-CC07-G03-2025 --delete
```

7. **Build do Back-end**

Primeiro, você vai precisar criar um RDS para armazenar os usuários e eventos.

No console da AWS, vá para Aurora and RDS. Depois, clique em "Create database".

Abaixo, estão listadas as configurações para a criação do RDS. Siga com atenção pois elas são crusciais.

⚠️ Atenção: Guarde as credencias pois elas serão usadas posteriormente e desmarque as opções apontadas, ou haverá um bloqueio na criação da instância RDS.

* Choose a database creation method: Standart create
* Engine options
  * PostreSQL
* Templates: Dev/Test
* Availability and durability: Multi-AZ DB instance deployment (2 instances)
* Settings
  * DB cluster identifier: project-db
  * Credential settings
    * Master username: configure um nome de usuário ⚠️
    * Credential management
      * Self managed
      * Master password: configure uma senha ⚠️
* Instance configuration
  * DB instance class
    * Burstable classes (includes t classes)
    * db.t3.small
  * Storage
    * Storage type: gp2 ou gp3
    * Allocated storage: 20gb
* Connectivity
  * Virtual private cloud (VPC): vpc-projeto
  * DB subnet group: subnet-group-rds-projeto
  * Existing VPC security groups: backend-sg
* Monitoring 
  * Performance Insights: desmarque a opção ⚠️
  * Additional monitoring settings
    * Enhanced Monitoring: desmarque a opção ⚠️
* Additional configuration
  * Backup
    * Enable automated backups: desmarque a opção ⚠️
    * Enable encryption: desmarque a opção ⚠️

Realizados todos os passos acima, clique em "Create database".

Vá para o painel de *Databases* e selecione a instância criada. Nela e na aba "*Connectivity & security*", você deverá anotar o *Endpoint* do banco, que será algo como:

```
<nome-do-banco>.<identificador-aleatório>.<região>.rds.amazonaws.com
```

De volta para o terminal da EC2, execute:

```bash
cd 2025-2A-T11-CC07-G03/apps/fullstack/backend/
```

Abaixo, há um arquivo exemplificando como se deve preencher o .env de cada  microsserviço

```bash
# Copie este arquivo para "./services/auth/.env" e "./services/event/.env" - ajuste conforme necessário

# === AUTH SERVICES ===
# Database Configuration
DB_HOST=end_point_rds
DB_USER=user_db
DB_PASSWORD=password_db
# Atenção, abaixo você deve preencher como "Users" para o serviço de Auth e como "Events" para o serviço de Eventos.
DB_NAME=DEPENDE_DO_DIRETORIO

# Service Ports
REGISTER_PORT=3001
LOGIN_PORT=3002
DELETE_PORT=3003
FORGOT_PORT=3004
EVENT_PORT=3005
```

```bash
# Copie esse arquivo para ./services/cart/.env e ajuste conforme necessário

# === CART SERVICES ===
# Cart Service Environment Variables - DynamoDB Configuration (para services/cart/.env)
AWS_REGION=us-east-1
# Para produção AWS Academy (use suas credenciais reais):
AWS_ACCESS_KEY_ID=SUA_ACESS_KEY_ID
AWS_SECRET_ACCESS_KEY=SUA_AWS_SECRET_ACCESS_KEY
AWS_SESSION_TOKEN=SUA_AWS_SESSION_TOKEN
# NÃO definir DYNAMODB_ENDPOINT para usar DynamoDB real da AWS
DYNAMODB_TABLE_NAME=cart-items

# Service Ports
LIST_CART_PORT=4001
CREATE_CART_PORT=4002
UPDATE_CART_PORT=4003
DELETE_CART_PORT=4004
```

Por fim, ainda no terminal da EC2 e no diretório `2025-2A-T11-CC07-G03/apps/fullstack/backend/`, execute:

```bash
docker-compose up -d --build
```

8.  **Verificar configuração do Nginx**

  * Arquivo típico: `/etc/nginx/sites-available/default.conf`

```nginx
location / {
    proxy_pass https://NOME_DO_BUCKET_[FRONTEND.s3.amazonaws.com/](https://FRONTEND.s3.amazonaws.com/);
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

9.  **Reiniciar e testar Nginx**

```bash
sudo systemctl restart nginx
sudo systemctl status nginx
```

  * Teste a aplicação: `http://ALB_DNS_NAME/`

### 6\. Configuração e teste das Lambdas

  * Teste pelo console AWS Lambda ou via API Gateway
  * Garanta que o front-end esteja apontando corretamente para as APIs

### 7\. Testando a aplicação integrada

  * Testar fluxo completo: visualizar ingressos, adicionar ao carrinho, validar tickets, finalizar compra
  * Confirmar persistência no DynamoDB e RDS

### 8\. Sincronizações e atualizações futuras

```bash
# Rebuild front-end
cd 2025-2A-T11-CC07-G03/apps/fullstack/frontend
npm run build
```

```bash
# Recompose do back-end
cd 2025-2A-T11-CC07-G03/apps/fullstack/backend/
docker-compose up -d --build
```

```bash
# Atualizar bucket S3 (Nginx proxy)
aws s3 sync ./out s3://frontend-s3-bucket-CC07-G03-2025 --delete
```
```bash
#TFVARS
db_username = "postgres"
db_password = "postgrespassword"
bastion_key_name = "insira_o_nome_da_sua_chave"
asg_key_name = "insira_o_nome_da_sua_chave"
k6_key_name = "insira_o_nome_da_sua_chave"
allowed_ips = ["IP_DA_SUA_MÁQUINA/32"]
rds_host="endpoint_do_seu_RDS"
rds_port = 5432
lambda_exec_role_arn = "arn:aws:iam::XXXXXXXXXXXX:role/LabRole" - #Você precisa pegar o arn da ROLE chamada LAB do seu própio lab

``````


```bash
# Alterações de infra
terraform init

#Rodar o script para subir as lambdas
scripts/build_deployments.sh

terraform plan -out=tfplan
terraform apply tfplan
```

### 9\. Observabilidade e Logs

**Nginx:**

Após se conectar à sua instância EC2, você pode usar comandos Linux para visualizar os logs:

Para visualizar o arquivo de log de acesso:

```bash
# Para visualizar o arquivo de log de acesso:
cat /var/log/nginx/access.log

#Para visualizar o arquivo de log de erro:
cat /var/log/nginx/error.log
```

Se os arquivos forem muito grandes, você pode usar o comando tail para ver as últimas linhas em tempo real:

```bash
tail -f /var/log/nginx/access.log
```


**Logs do AWS Lambda**

Os logs das suas funções Lambda são gerenciados automaticamente pelo AWS CloudWatch Logs. Você não precisa se conectar a nenhuma máquina para acessá-los. Para ver o que está acontecendo com suas funções, siga os passos no console da AWS:

- Acesse o AWS Management Console.

- Navegue até o serviço CloudWatch.

- No menu esquerdo, clique em "Log groups".

- Você verá uma lista de grupos de logs, onde cada função Lambda terá um grupo de logs com o nome /aws/lambda/<nome_da_sua_funcao>. Clique no grupo de logs da função que você deseja inspecionar.

- Dentro do grupo de logs, você verá fluxos de logs (log streams) que correspondem a cada invocação da sua função.

**Logs do K6**

Os logs do K6 são gerados no terminal local onde você executa os testes de carga. Para visualizá-los, basta observar a saída padrão (stdout) após a execução do script. Para testes mais complexos, o K6 permite a exportação de logs e métricas para diferentes formatos, como JSON, ou para plataformas de observabilidade, como o CloudWatch ou Prometheus.

Para ver as métricas e logs em tempo real após executar o teste, use o seguinte comando:

```bash
k6 run --out json=result.json <nome_do_seu_script>.js
```

> Essa abordagem garante que o sistema esteja **distribuído, escalável e resiliente**, com monitoramento centralizado para identificar rapidamente problemas de performance ou infra.

-----

## Análise de Impacto nos ODS da ONU

### Evidências em Vídeo

  * **[Vídeo 1](https://www.youtube.com/watch?v=PjsxmEFDPvY&rco=1)**
    - Demonstração da VPC, subnets, bastion host.
    - EC2 rodando aplicação e configurado para escalabilidade.
    - RDS ativo com tabelas criadas.
    - Logs visíveis no bucket S3.
    - Mostra como a arquitetura está pronta para lidar com picos de usuários.


  * **Vídeo 2 (2 a 4 minutos)**

      * Demonstração do site funcionando.
      * Teste de compra de ingresso (fluxo ponta a ponta).
      * Logs gerados confirmando comunicação front → back → banco.

-----

## Conclusão

A infraestrutura provisionada é adequada para o cenário de vendas de ingressos, garantindo **disponibilidade e desempenho mesmo em cenários de alta carga**. O projeto está pronto para evoluir com Auto Scaling Group e CloudFront para atender um público ainda maior, mantendo segurança e confiabilidade.

---

## Análise de impacto do projeto na perspectivas dos ODS da ONU

O projeto de plataforma de venda de ingressos em nuvem apresenta impactos positivos e negativos em diversos Objetivos de Desenvolvimento Sustentável (ODS). A seguir serão descritas as ODS e as subseções que podem ser afetadas por decisões de arquitetura e operação, como por exemplo, escolha de regiões AWS, tipos de instância (EC2), uso de banco gerenciado (RDS), deploy automatizado e práticas de eficiência. Para cada item são indicados os riscos, os benefícios, recomendações práticas e métricas sugeridas, com o objetivo de apoiar decisões de arquitetura e governança que alinhem o projeto às metas de desenvolvimento sustentável.

---

### ODS 7 - Energia acessível e limpa

A utilização de recursos computacionais na nuvem (EC2, RDS, etc.) impacta diretamente o consumo de energia e a intensidade de carbono associada aos serviços. Ambientes superprovisionados ou sem políticas de desligamento aumentam horas-CPU, kWh consumidos e custos operacionais, contrariando objetivos de eficiência energética e acesso a energia acessível.

* **Relação com 7.1 (Acesso a energia a preços acessíveis)**
  Custos operacionais maiores (horas-CPU → kWh → custo) podem levar a preços mais altos do serviço ou limitar redundância em regiões críticas, reduzindo a confiabilidade e a acessibilidade da solução.

* **Relação com 7.2 (Participação de energias renováveis)**
  A escolha de regiões AWS com maior participação de energia renovável reduz a intensidade de carbono do consumo, alinhando a operação à transição energética global.

* **Relação com 7.3 (Eficiência energética)**
  Manter recursos ociosos reduz a eficiência (mais kWh por requisição). Otimização de software, uso de autoscaling e dimensionamento correto de instâncias melhoram a eficiência por transação.

* **Relação com 7.a e 7.b (Cooperação e transferência de tecnologia)**
  Documentação de boas práticas (autoscaling, desligamento automático) facilita a adoção de soluções eficientes por parceiros, inclusive em regiões com infraestrutura energética limitada.

**Recomendações:** empregar autoscaling com limites definidos, dimensionar instâncias, programar desligamento de ambientes de desenvolvimento fora do horário e priorizar regiões com compromissos de energia renovável quando a latência e os custos permitirem. Também é recomendado estimar o consumo energético de cada serviço e ativar conexões seguras para RDS em produção.

**Métricas que podem ser utilizadas:** horas-CPU por tipo de instância (mensal), estimativa de kWh por mês (considerando o fator regional de energia), percentual de recursos ociosos e percentual de instâncias alocadas em regiões com maior participação de energia renovável.

---

### ODS 8 - Trabalho decente e crescimento econômico

A operação da plataforma tem potencial para promover crescimento econômico inclusivo ao facilitar a venda de ingressos e a formalização de pequenos organizadores. Porém, decisões de precificação, custos operacionais e barreiras de acesso podem também criar efeitos adversos que comprometem metas de emprego e qualidade do trabalho.

* **Relação com 8.2 (Acesso a mercados e redução de barreiras tecnológicas)**
  A plataforma pode aumentar produtividade e acesso a mercados para micro e pequenas empresas (PME) ao reduzir barreiras de entrada tecnológicas e administrativas.

* **Relação com 8.3 (Empreendedorismo e inovação)**
  Políticas de apoio e integração com meios de pagamento locais estimulam empreendedorismo e inovação nos setores culturais e de eventos.

* **Relação com 8.4 (Trabalho decente e crescimento econômico)**
  Custos operacionais elevados ou tarifas inadequadas podem reduzir a competitividade de pequenos produtores.

* **Relação com 8.9 (Turismo sustentável)**
  A plataforma tem papel no fomento ao turismo cultural local, gerando emprego e renda quando alinhada com práticas sustentáveis.

**Recomendações:** oferecer onboarding simplificado e tarifas preferenciais para pequenos organizadores; integrar meios de pagamento locais; documentar orientações fiscais e de boas práticas operacionais; monitorar distribuição de receita entre organizadores.

**Métricas que podem ser utilizadas:** número de organizadores onboarded por período, receita média por organizador, percentual de vendas por micro/PME, custo operacional por transação.

---

### ODS 9 - Indústria, inovação e infraestrutura

A adoção de deploy automatizado, infraestrutura como código (Terraform) e serviços gerenciados (RDS) favorece a construção de infraestrutura repetível e resiliente, apoiando inovação. Em contrapartida, sem otimizações de frontend e backend, a aplicação pode exigir largura de banda e recursos que limitam o acesso em redes pouco desenvolvidas.

* **Relação com 9.a (Infraestrutura sustentável)**
  Fornecimento de templates de infraestrutura e padrões facilita o desenvolvimento de infraestrutura sustentável e resiliente em contextos com menos recursos.

* **Relação com 9.b (Inovação e pesquisa)**
  A disponibilização de código, documentação técnica e boas práticas de deploy apoia a pesquisa, desenvolvimento e inovação locais.

* **Relação com 9.c (Acesso à informação e comunicação)**
  Otimizações de performance e redução de payloads aumentam a disponibilidade da aplicação para usuários com conectividade limitada.

**Recomendações:** publicar templates (Terraform), manter imagens leves de build, documentar deploys eficientes, implementar CDN e PWA **como futuras melhorias planejadas**; oferecer treinamento para parceiros locais.

**Métricas que podem ser utilizadas:** tempo médio de provisionamento de ambientes, número de deploys replicados em parceiros, tamanho médio de payload por requisição, tempo de carregamento em 3G.

---

### ODS 12 – Produção e Consumo Responsáveis

A substituição de processos físicos (ingressos impressos, envelopes, logística) por ingressos digitais e validação eletrônica reduz insumos e resíduos. Contudo, a operação em nuvem gera externalidades ambientais (consumo energético e resíduos eletrônicos) que exigem governança e reporte para cumprir metas de produção e consumo sustentáveis.

* **Relação com 12.1 (Padrões sustentáveis de produção/consumo)**
  A digitalização de ingressos contribui para a implementação de padrões de produção/consumo mais sustentáveis ao reduzir insumos físicos.

* **Relação com 12.2 (Gestão sustentável de recursos)**
  Práticas de eficiência (otimização de infraestrutura e código) promovem uso eficiente dos recursos naturais indiretos (energia e hardware).

**Recomendações:** priorizar ingressos digitais e QR codes, gerar relatórios de impacto (ingressos físicos evitados, estimativa de CO₂ evitado), implementar políticas de lifecycle para hardware e instâncias e integrar métricas de sustentabilidade em dashboards operacionais.

**Métricas que podem ser utilizadas:** número de ingressos digitais versus físicos, estimativa de CO₂ evitado por evento, kWh por transação e percentual de reciclagem/reuso de hardware quando aplicável.

---

## Conclusão

A implementação adequada deste projeto pode contribuir significativamente para as metas dos ODS 7, 8, 9 e 12, desde que se adotem práticas de governança, eficiência energética e inclusão social. A aplicação das recomendações e a medição contínua dos KPIs permitirá validar impactos positivos e corrigir desvios operacionais rapidamente.
