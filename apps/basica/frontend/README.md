# Frontend - Pulse Stage

## Descrição
Este é o frontend da aplicação Pulse Stage, uma aplicação Flask responsável por servir as páginas HTML e interface do usuário. O frontend consome APIs do backend para exibir eventos e gerenciar o carrinho de compras.

## Rotas Frontend
- `GET /`: Página inicial (redireciona para eventos)
- `GET /events`: Página de listagem de eventos
- `GET /cart`: Página do carrinho de compras

## APIs Proxy (Backend)
O frontend atua como proxy para as seguintes APIs do backend:
- `GET /api/events/`: Lista todos os eventos disponíveis
- `GET /api/cart/`: Obtém itens do carrinho
- `POST /api/cart/add`: Adiciona evento ao carrinho (body: `{"event_id": number}`)
- `DELETE /api/cart/<id>`: Remove item específico do carrinho

## Estrutura do Projeto
```
frontend/
├── app/
│   ├── __init__.py          # Inicialização da aplicação Flask
│   ├── routes.py            # Rotas e controladores + proxy APIs
│   └── templates/           # Templates HTML
│       ├── events.html      # Página de eventos
│       └── cart.html        # Página do carrinho
├── wsgi.py                  # Ponto de entrada WSGI
├── requirements.txt         # Dependências Python
├── nginx.conf              # Configuração nginx (produção)
├── start.sh                # Script desenvolvimento (usa docker-compose.dev.yml)
├── start.prod.sh           # Script produção (usa docker-compose.yml)
├── Dockerfile              # Configuração do container
├── docker-compose.yml      # Orquestração produção (com nginx)
└── docker-compose.dev.yml  # Orquestração desenvolvimento (sem nginx)
```

## Requisitos
- Python 3.12+
- Docker e Docker Compose
- Acesso ao backend API (configurável via variável de ambiente)

## Execução

### Desenvolvimento Local (Docker)
```bash
./start.sh
```
- **Porta**: 3000
- **URL**: http://localhost:3000


### Desenvolvimento Local (Python Nativo)
1. **Preparar ambiente**:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate  # macOS/Linux
   # ou .venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

2. **Rodar aplicação**:
   ```bash
   gunicorn --bind 0.0.0.0:3000 --reload wsgi:app

   # Ou com Flask dev server
   export FLASK_APP=wsgi.py
   export FLASK_ENV=development
   flask run --host=0.0.0.0 --port=3000
   ```