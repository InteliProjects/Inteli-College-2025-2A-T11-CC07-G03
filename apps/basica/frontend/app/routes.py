"""
Módulo de rotas da aplicação Flask Frontend.

Este módulo define todas as rotas da aplicação frontend, servindo páginas HTML
e implementando um proxy para comunicação com a API do backend. Responsável
por renderizar templates e intermediar chamadas entre frontend e backend.

Attributes:
    bp (Blueprint): Blueprint principal da aplicação contendo todas as rotas.
    BACKEND_URL (str): URL base do backend configurada via variável de ambiente.
    ENVIRONMENT (str): Ambiente de execução (dev/prod) que determina URL do backend.
    logger (Logger): Logger configurado para debug das requisições.

Routes:
    GET /: Página inicial (redireciona para eventos)
    GET /events: Página de listagem de eventos  
    GET /cart: Página do carrinho de compras
    GET /api/events/: Proxy para API de eventos do backend
    GET /api/cart/: Proxy para API do carrinho do backend
    POST /api/cart/add: Proxy para adicionar evento ao carrinho
    DELETE /api/cart/<id>: Proxy para remover item do carrinho

Dependencies:
    Flask: Framework web para renderização de templates
    requests: Cliente HTTP para comunicação com backend
    logging: Sistema de logging para debug
    os: Acesso a variáveis de ambiente
"""

from flask import Blueprint, render_template, redirect, url_for, request, jsonify
import requests
import logging
import os

# Configurar logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

bp = Blueprint('main', __name__)

# URL do backend - host.docker.internal em desenvolvimento, IP privado em produção
ENVIRONMENT = os.environ.get('ENVIRONMENT', 'prod')

if ENVIRONMENT == 'dev':
    BACKEND_URL = "http://host.docker.internal:8000"
else:
    BACKEND_URL = "http://172.31.42.187"

@bp.route('/', methods=['GET'])
def events_page_index():
    """
    Página inicial da aplicação.
    
    Rota raiz que redireciona automaticamente para a página de eventos,
    fornecendo um ponto de entrada padrão para a aplicação.
    
    Returns:
        Response: Redirecionamento HTTP 302 para a rota '/events'
        
    Example:
        GET / -> Redirect to /events
    """
    return redirect(url_for('main.events_page'))

@bp.route('/events', methods=['GET'])
def events_page():
    """
    Renderiza a página de listagem de eventos.
    
    Serve o template HTML da página de eventos que consome a API
    via JavaScript para exibir a lista de eventos disponíveis.
    
    Returns:
        str: HTML renderizado do template 'events.html'
        
    Template:
        events.html: Template contendo layout e JavaScript para carregar eventos
        
    Example:
        GET /events -> HTML page with events listing
    """
    return render_template('events.html')

@bp.route('/cart', methods=['GET'])
def cart_page():
    """
    Renderiza a página do carrinho de compras.
    
    Serve o template HTML da página do carrinho que consome a API
    via JavaScript para exibir e gerenciar itens do carrinho.
    
    Returns:
        str: HTML renderizado do template 'cart.html'
        
    Template:
        cart.html: Template contendo layout e JavaScript para gerenciar carrinho
        
    Example:
        GET /cart -> HTML page with shopping cart
    """
    return render_template('cart.html')

@bp.route('/api/events/', methods=['GET'])
def proxy_events():
    """
    Proxy para a API de eventos do backend.
    
    Endpoint que atua como intermediário entre o frontend e a API do backend,
    fazendo requisição para obter lista de eventos e retornando os dados.
    Implementa tratamento de erros e timeout para requisições.
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Dados dos eventos ou mensagem de erro
            - Status Code (int): Status HTTP correspondente (200, 500)
            
    Response Format (Sucesso):
        [
            {
                "id": int,
                "name": str,
                "image": str,
                "date": str,
                "localization": str
            },
            ...
        ]
        
    Response Format (Erro):
        {
            "error": str
        }
        
    Raises:
        500: Se houver erro de conexão com backend ou erro interno
        
    Example:
        GET /api/events/ -> Proxy to backend GET /api/events/
    """
    try:
        logger.debug(f"Fazendo requisição para: {BACKEND_URL}/api/events/")
        response = requests.get(f"{BACKEND_URL}/api/events/", timeout=10)
        logger.debug(f"Resposta do backend: status={response.status_code}")
        
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException as e:
        logger.error(f"Erro ao conectar com backend: {e}")
        return jsonify({"error": "Erro ao conectar com o backend"}), 500
    except Exception as e:
        logger.error(f"Erro inesperado: {e}")
        return jsonify({"error": "Erro interno do servidor"}), 500

@bp.route('/api/cart/', methods=['GET'])
def proxy_cart_get():
    """
    Proxy para obter itens do carrinho do backend.
    
    Endpoint que atua como intermediário para buscar todos os itens
    do carrinho, fazendo requisição para o backend e retornando os dados.
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Lista de itens do carrinho ou mensagem de erro
            - Status Code (int): Status HTTP correspondente (200, 500)
            
    Response Format (Sucesso):
        [
            {
                "id": int,
                "event_id": int,
                "event_name": str,
                "local": str,
                "value": float,
                "qtd": int,
                ...
            },
            ...
        ]
        
    Response Format (Erro):
        {
            "error": str
        }
        
    Raises:
        500: Se houver erro de conexão com backend
        
    Example:
        GET /api/cart/ -> Proxy to backend GET /api/cart/
    """
    try:
        response = requests.get(f"{BACKEND_URL}/api/cart/", timeout=10)
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException as e:
        logger.error(f"Erro ao conectar com backend: {e}")
        return jsonify({"error": "Erro ao conectar com o backend"}), 500

@bp.route('/api/cart/add', methods=['POST'])
def proxy_cart_add():
    """
    Proxy para adicionar item ao carrinho no backend.
    
    Endpoint que recebe dados JSON do frontend e os repassa para o backend
    para adicionar um evento ao carrinho. Mantém a mesma interface da API backend.
    
    Args:
        JSON Body: Dados do item a ser adicionado:
            - event_id (int): ID do evento (obrigatório)
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Resposta do backend ou mensagem de erro
            - Status Code (int): Status HTTP correspondente (201, 400, 404, 500)
            
    Response Format (Sucesso):
        {
            "message": str,
            "status": str,
            "item": dict
        }
        
    Response Format (Erro):
        {
            "error": str
        }
        
    Raises:
        500: Se houver erro de conexão com backend
        
    Example:
        POST /api/cart/add
        Body: {"event_id": 1}
        -> Proxy to backend POST /api/cart/add
    """
    try:
        data = request.get_json()
        response = requests.post(f"{BACKEND_URL}/api/cart/add", json=data, timeout=10)
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException as e:
        logger.error(f"Erro ao conectar com backend: {e}")
        return jsonify({"error": "Erro ao conectar com o backend"}), 500

@bp.route('/api/cart/<int:item_id>', methods=['DELETE'])
def proxy_cart_delete(item_id):
    """
    Proxy para remover item do carrinho no backend.
    
    Endpoint que recebe o ID do item via URL e repassa a requisição
    de exclusão para o backend, mantendo a mesma interface da API.
    
    Args:
        item_id (int): ID do item do carrinho a ser removido (via URL path)
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Resposta do backend ou mensagem de erro
            - Status Code (int): Status HTTP correspondente (200, 404, 500)
            
    Response Format (Sucesso):
        {
            "message": str,
            "status": str
        }
        
    Response Format (Erro):
        {
            "error": str
        }
        
    Raises:
        500: Se houver erro de conexão com backend
        
    Example:
        DELETE /api/cart/1 -> Proxy to backend DELETE /api/cart/1
    """
    try:
        response = requests.delete(f"{BACKEND_URL}/api/cart/{item_id}", timeout=10)
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException as e:
        logger.error(f"Erro ao conectar com backend: {e}")
        return jsonify({"error": "Erro ao conectar com o backend"}), 500