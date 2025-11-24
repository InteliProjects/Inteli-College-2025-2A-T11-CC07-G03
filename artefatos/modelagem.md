# Modelagem do Sistema

## 1) Diagrama de Casos de Uso e descrições

<p align="center"><b>Figura 1</b> - Diagrama de Casos de Uso</p>
<p align="center"><img src="assets/uml/diagrama-uso.png" alt="Diagrama de Casos de Uso"></p>
<p align="center">Material produzido pelos autores (2025).</p>

### Caso de Uso 1 – Login

* **Escopo**: Microserviço Auth
* **Nível**: Usuário
* **Atores**: User
* **Interessados e interesses**:

  * **User**: deseja autenticar-se para acessar as funcionalidades do sistema.
  * **Sistema**: validar credenciais de forma segura.
* **Pré-condições**: o usuário possui cadastro válido.
* **Pós-condições**: sessão do usuário autenticada e token JWT gerado.
* **Fluxo Básico**:

  1. User informa e-mail e senha.
  2. Sistema valida credenciais.
  3. Sistema retorna token de autenticação.
* **Fluxos alternativos**:

  * 2a. Credenciais inválidas → Sistema retorna erro de login.
* **Requisitos especiais**: criptografia e armazenamento seguro de senhas.
* **Lista de variantes**: autenticação pode ser por e-mail/senha ou login social (futuro).
* **Frequência de ocorrência**: alta, toda vez que o usuário entra no sistema ou tenta realizar uma compra enquanto está desconectado.
* **Problemas em aberto**: autenticação multifator (MFA) não definida.

### Caso de Uso 2 – Gerenciar Conta (CRUD)

* **Escopo**: Microserviço Auth
* **Nível**: Usuário
* **Atores**: User
* **Interessados e interesses**:

  * **User**: criar, editar e excluir seus dados de conta.
  * **Sistema**: manter dados consistentes e seguros.
* **Pré-condições**: usuário autenticado.
* **Pós-condições**: dados da conta são atualizados.
* **Fluxo Básico**:

  1. User acessa a área de perfil.
  2. Escolhe criar, atualizar ou excluir informações.
  3. Sistema processa e confirma alterações.
* **Fluxos alternativos**:

  * 2a. Tentativa de exclusão com ingressos ativos → operação bloqueada.
* **Requisitos especiais**: validação de dados obrigatórios.
* **Lista de variantes**: API exposta também para integrações futuras.
* **Frequência de ocorrência**: baixa a média.
* **Problemas em aberto**: política de retenção de dados de usuários excluídos.

### Caso de Uso 3 – Listar Eventos

* **Escopo**: Microserviço Eventos
* **Nível**: Usuário
* **Atores**: User
* **Interessados e interesses**:

  * **User**: deseja consultar eventos disponíveis.
  * **Sistema**: exibir apenas eventos ativos e válidos.
* **Pré-condições**: sistema tem eventos cadastrados.
* **Pós-condições**: eventos listados ao usuário.
* **Fluxo Básico**:

  1. User acessa a página principal, onde estão os eventos.
  2. Sistema retorna lista de eventos ativos.
* **Fluxos alternativos**:

  * 2a. Nenhum evento cadastrado → sistema exibe mensagem de indisponibilidade.
* **Requisitos especiais**: suporte a filtros (data, local).
* **Lista de variantes**: listagem paginada.
* **Frequência de ocorrência**: alta.
* **Problemas em aberto**: cache e performance de consulta.

### Caso de Uso 4 – Gerenciar Carrinho (CRUD)

* **Escopo**: Microserviço Carrinho
* **Nível**: Usuário
* **Atores**: User
* **Interessados e interesses**:

  * **User**: deseja adicionar, remover e atualizar itens no carrinho.
  * **Sistema**: garantir consistência e reserva temporária de ingressos.
* **Pré-condições**: usuário autenticado.
* **Pós-condições**: carrinho atualizado.
* **Fluxo Básico**:

  1. Sistema reserva ingressos temporariamente.
  2. User adiciona ingressos ao carrinho.
  3. User remove ou altera quantidade de ingressos.
  4. Sistema confirma atualização.
* **Fluxos alternativos**:

  * 2a. Ingresso indisponível → erro exibido.
* **Requisitos especiais**: limite de tempo de reserva.
* **Lista de variantes**: carrinho pode ser persistido entre sessões.
* **Frequência de ocorrência**: alta.
* **Problemas em aberto**: Quantidade máxima de ingressos por carrinho.

## Caso de Uso 5 – Ver Ingressos Disponíveis

* **Escopo**: Microserviço Ingressos
* **Nível**: Usuário
* **Atores**: User
* **Interessados e interesses**:

  * **User**: deseja visualizar ingressos por evento.
  * **Sistema**: mostrar disponibilidade em tempo real.
* **Pré-condições**: evento ativo e ingressos cadastrados.
* **Pós-condições**: informações de ingressos exibidas.
* **Fluxo Básico**:

  1. User acessa um evento.
  2. Sistema retorna ingressos disponíveis e preços.
* **Fluxos alternativos**:

  * 2a. Evento esgotado → sistema exibe mensagem.
* **Requisitos especiais**: atualização em tempo real.
* **Lista de variantes**: visão por setor, assento, categoria.
* **Frequência de ocorrência**: média a alta.

### Caso de Uso 6 – Realizar Compra

* **Escopo**: Microserviço Compra
* **Nível**: Usuário
* **Atores**: User
* **Interessados e interesses**:

  * **User**: concluir a aquisição de ingressos.
  * **Sistema**: registrar compra e emitir confirmação.
* **Pré-condições**: usuário autenticado e com carrinho preenchido.
* **Pós-condições**: compra registrada e ingressos liberados.
* **Fluxo Básico**:

  1. User confirma itens do carrinho.
  2. Sistema envia dados para API de pagamento.
  3. Pagamento confirmado.
  4. Sistema gera ingressos digitais.
* **Fluxos alternativos**:

  * 3a. Pagamento recusado → compra não concluída e ingressos voltam para o sistema.
* **Requisitos especiais**: integração segura com gateway de pagamento.
* **Lista de variantes**: múltiplos métodos de pagamento.
* **Frequência de ocorrência**: média.
* **Problemas em aberto**: política de reembolso não definida.

### Caso de Uso 7 – Acessar Bastion Host

* **Escopo**: Infraestrutura
* **Nível**: Admin
* **Atores**: Admin
* **Interessados e interesses**:

  * **Admin**: acessar recursos internos da VPC com segurança.
  * **Sistema**: proteger acesso restrito.
* **Pré-condições**: Admin com chave de acesso válida.
* **Pós-condições**: sessão SSH estabelecida.
* **Fluxo Básico**:

  1. Admin abre conexão SSH no Bastion Host.
  2. Sistema autentica.
* **Fluxos alternativos**:

  * 2a. Chave inválida → acesso negado.
* **Frequência de ocorrência**: baixa.
* **Problemas em aberto**: definir política de rotação de chaves.

### Caso de Uso 8 – Executar Testes de Carga (k6)

* **Escopo**: Infraestrutura / EC2
* **Nível**: Admin
* **Atores**: Admin
* **Interessados e interesses**:

  * **Admin**: validar desempenho da aplicação.
  * **Sistema**: registrar métricas para análise.
* **Pré-condições**: Admin conectado no Bastion Host e EC2 disponível.
* **Pós-condições**: métricas de teste coletadas.
* **Fluxo Básico**:

  1. Admin acessa EC2 via Bastion.
  2. Admin executa scripts k6.
  3. Sistema coleta métricas de carga.
* **Fluxos alternativos**:

  * 2a. Script inválido → execução abortada.
* **Requisitos especiais**: capacidade de armazenar logs de teste.
* **Lista de variantes**: testes de carga ou estresse.
* **Frequência de ocorrência**: baixa.
* **Problemas em aberto**: integração automática com dashboards (Grafana).

## 2) Diagrama de Classes UML e descrição

<p align="center"><b>Figura 2</b> - Diagrama de Classes</p>
<p align="center"><img src="assets/uml/diagrama-classes.png" alt="Diagrama de Classes"></p>
<p align="center">Material produzido pelos autores (2025).</p>

- User: representa contas de acesso ao sistema; contém identificador, nome, email e status. Senha armazenada de forma segura (hash com bcrypt).

- Event: catálogo de eventos consultado para venda de ingressos; inclui atributos como id, nome, imagem, data e localização.

- Cart: associado a um Usuario; armazena diretamente uma coleção de Ingressos adicionados, representando a seleção temporária do usuário antes da compra.

- Ticket: documento digital associado ao Usuario e vinculado a um Evento; o status evolui de disponivel -> reservado → comprado (ou volta a ser disponivel, caso ele espire).

## 3) Diagrama(s) de Sequência UML e descrição

### 3.1 Fluxo implementado: Adicionar item ao carrinho

![Sequência – adicionar ao carrinho](./assets/uml/diagram-04.png)

### 3.2 Fluxo implementado: Login (Auth Node/Express)

![Sequência – login](./assets/uml/diagram-05.png)

### 3.3 Fluxo planejado: Processar compra (com confirmação via Lambda L4)

![Sequência – compra (planejado)](./assets/uml/diagram-06.png)

### 3.4 Entrar na fila (quando habilitada)

![Sequência – fila (planejado)](./assets/uml/diagram-07.png)

### 3.5 Observações
- Os fluxos acima refletem o desenho aprovado (ALB + microserviços, API Gateway + Lambdas, fila, confirmação pós‑pagamento).  
