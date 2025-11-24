# MVP Inicial da Aplicação
 
## Rotas
- API:
  - GET `/api/events/` - Lista todos os eventos disponíveis
  - GET `/api/cart/` - Lista todos os itens no carrinho
  - POST `/api/cart/add-mock` - Adiciona item customizado ao carrinho (requer body sem dados este ingresso adicionado é apenas mockado no id do evento sempre 1)
  - POST `/api/cart/add` - Adiciona evento ao carrinho com dados mockados (requer apenas `event_id`)
  - DELETE `/api/cart/<id>` - Remove item do carrinho pelo ID
  - GET `/health` - Endpoint de health check
  - POST `/api/seed` - Executa seed do banco de dados manualmente

### Detalhes das Rotas

#### POST `/api/cart/add`
Adiciona um evento ao carrinho com dados automaticamente gerados:
- **Body obrigatório**: `{"event_id": <id_do_evento>}`
- **Dados gerados automaticamente**:
  - `qtd`: 1 (fixo)
  - `local`: "Pista" (fixo)
  - `lote`: "1" (fixo)
  - `meia`: true/false (50% de chance cada)
  - `value`: valor aleatório entre [200, 250, 300, 350, 400, 450, 500]

#### DELETE `/api/cart/<id>`
Remove um item específico do carrinho:
- **Parâmetro**: `id` do item no carrinho
- **Retorna**: confirmação da remoção ou erro se item não encontrado

## Estrutura
```
project/
├── app/
│   ├── __init__.py
│   ├── routes.py
│   ├── models.py
│   ├── data.py
│   └── migrations/
│       └── seed.py
├── wsgi.py
├── requirements.txt
├── .env.example
├── .gitignore
├── nginx.conf
├── start.sh
├── Dockerfile
└── docker-compose.yml
```

## Requisitos
- Python 3.12+
- Docker e Docker Compose
- PostgreSQL (banco de dados)

## Configuração

### Variáveis de Ambiente
Copie o arquivo `.env.example` para `.env` e ajuste as configurações conforme necessário:

```bash
cp .env.example .env
```

Configurações disponíveis:
- `DB_HOST`: Host do banco PostgreSQL (padrão: `postgres` para desenvolvimento local)
- `DB_USER`: Usuário do banco de dados (padrão: `postgres`)
- `DB_PASSWORD`: Senha do banco de dados (padrão: `G03CC07T11`)
- `DB_NAME`: Nome do banco de dados (padrão: `postgres`)
- `DB_PORT`: Porta do banco de dados (padrão: `5432`)

**Nota**: Para desenvolvimento local, as configurações padrão já estão configuradas para funcionar com o `docker-compose.dev.yml`. Para produção, configure o arquivo `.env` com as credenciais do RDS da AWS.

### Banco de Dados
A aplicação utiliza PostgreSQL e inclui:
- **Desenvolvimento**: PostgreSQL containerizado via `docker-compose.dev.yml`
- **Produção**: PostgreSQL RDS na AWS
- **Modelos**: `Event` (eventos) e `Cart` (carrinho)
- **Migrações**: Script de seed em `app/migrations/seed.py` para popular dados iniciais
- **ORM**: SQLAlchemy para mapeamento objeto-relacional

---

## Execução no Codespaces / Desenvolvimento
Execute o script de inicialização para desenvolvimento (com PostgreSQL local):
```bash
./start.sh
```

## Execução local (Docker)

### Ambiente de Desenvolvimento (Docker)
Para desenvolvimento local com PostgreSQL containerizado:
```bash
# Com script
./start.sh

# Ou diretamente
docker compose -f docker-compose.dev.yml up -d --build
```
- Aplicação: http://localhost:8000
- PostgreSQL: localhost:5432

### Ambiente de Produção
Para ambiente de produção com Nginx:
1. Build e subida dos serviços:
   ```bash
   docker compose up -d --build
   ```
2. Acesse:
   - Aplicação via Nginx: http://localhost
   - Gunicorn direto (exposto): http://localhost:8000

## Execução local (Python)
1. Crie ambiente virtual e instale dependências:
   - macOS/Linux:
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     pip install -r requirements.txt
     ```

2. Configure o arquivo `.env` com as credenciais do banco PostgreSQL

3. Execute o seed do banco de dados (primeira execução):
   ```bash
   python -m app.migrations.seed
   ```

4. Rodar com Gunicorn:
   ```bash
   gunicorn --bind 0.0.0.0:8000 wsgi:app
   ```

---

## Deploy na AWS EC2

1. Instalar Docker e Docker Compose plugin:
   ```bash
   sudo apt update && sudo apt install -y ca-certificates curl gnupg
   sudo install -m 0755 -d /etc/apt/keyrings
   curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
   echo \
     "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
     $(. /etc/os-release && echo $VERSION_CODENAME) stable" | \
     sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
   sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   ```
2. Copie o projeto e suba os serviços:
   ```bash
   cd /var/www/basica
   sudo docker compose up -d --build
   ```
3. Acesse o IP público (porta 80). Logs:
   ```bash
   sudo docker compose logs -f
   ```