"""
Módulo de rotas da aplicação Flask Backend.

Este módulo define as rotas principais da API REST do backend, incluindo endpoints
para gerenciamento de eventos e carrinho de compras. Todas as rotas seguem
convenções RESTful e retornam dados em formato JSON.

Attributes:
    bp (Blueprint): Blueprint principal da aplicação contendo todas as rotas.

Routes:
    GET /api/events/: Lista todos os eventos disponíveis
    GET /api/cart/: Lista todos os itens no carrinho
    POST /api/cart/add-mock: Adiciona item ao carrinho com dados específicos
    POST /api/cart/add: Adiciona evento ao carrinho com dados mockados
    DELETE /api/cart/<id>: Remove item específico do carrinho
    GET /health: Health check do serviço
    POST /api/seed: Executa seed do banco de dados

Dependencies:
    Flask: Framework web principal
    SQLAlchemy: ORM para acesso ao banco de dados
    random: Geração de dados aleatórios para mock
"""

from flask import Blueprint, jsonify, request
from .models import Event, Cart
from . import db
import random

bp = Blueprint('main', __name__)

@bp.route('/api/events/', methods=['GET'])
def api_events():
    """
    Lista todos os eventos disponíveis.
    
    Endpoint GET que retorna todos os eventos cadastrados no banco de dados
    em formato JSON. Utiliza o método to_dict() do modelo Event para serialização.
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Lista de eventos serializados
            - Status Code (int): 200 em caso de sucesso
            
    Response Format:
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
        
    Example:
        GET /api/events/
        Response: [{"id": 1, "name": "Rock Show", "image": "url.jpg", "date": "2025-08-20", "localization": "Arena"}]
    """
    events = Event.query.all()
    return jsonify([event.to_dict() for event in events])

@bp.route('/api/cart/', methods=['GET'])
def api_cart():
    """
    Lista todos os itens no carrinho de compras.
    
    Endpoint GET que retorna todos os itens do carrinho com informações
    detalhadas incluindo dados do evento associado.
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Lista de itens do carrinho serializados
            - Status Code (int): 200 em caso de sucesso
            
    Response Format:
        [
            {
                "id": int,
                "event_id": int,
                "event_name": str,
                "date": str,
                "localization": str,
                "local": str,
                "lote": str,
                "meia": bool,
                "value": float,
                "qtd": int,
                "image": str
            },
            ...
        ]
        
    Example:
        GET /api/cart/
        Response: [{"id": 1, "event_id": 1, "event_name": "Rock Show", "local": "Pista", "value": 250.0, "qtd": 2}]
    """
    cart_items = Cart.query.all()
    return jsonify([item.to_dict() for item in cart_items])

@bp.route('/api/cart/add-mock', methods=['POST'])
def api_cart_add():
    """
    Adiciona item ao carrinho com dados específicos fornecidos.
    
    Endpoint POST que permite adicionar um item ao carrinho especificando
    todos os dados do item. Utilizado para testes com dados controlados.
    
    Args:
        JSON Body: Dicionário contendo dados do item (opcional, usa defaults):
            - event_id (int): ID do evento (default: 1)
            - local (str): Setor do evento (default: "Cadeira Superior")
            - lote (str): Lote do ingresso (default: "1")
            - meia (bool): Meia-entrada (default: False)
            - value (float): Valor do ingresso (default: 500.00)
            - qtd (int): Quantidade (default: 1)
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Mensagem de sucesso
            - Status Code (int): 201 em caso de criação bem-sucedida
            
    Response Format:
        {
            "message": str,
            "status": str
        }
        
    Example:
        POST /api/cart/add-mock
        Body: {"event_id": 2, "local": "Pista", "value": 300.0, "qtd": 1}
        Response: {"message": "Item adicionado ao carrinho", "status": "success"}
    """
    data = request.get_json()
    
    new_item = Cart(
        event_id=data.get('event_id', 1),  # ID do evento
        local=data.get('local', 'Cadeira Superior'),
        lote=data.get('lote', '1'),
        meia=data.get('meia', False),
        value=data.get('value', 500.00),
        qtd=data.get('qtd', 1)
    )
    
    db.session.add(new_item)
    db.session.commit()
    
    return jsonify({"message": "Item adicionado ao carrinho", "status": "success"}), 201

@bp.route('/api/cart/add', methods=['POST'])
def api_cart_add_event():
    """
    Adiciona um evento ao carrinho com dados mockados aleatórios.
    
    Endpoint POST que adiciona um evento ao carrinho gerando automaticamente
    dados realistas como setor, lote, meia-entrada e valor. Valida se o evento existe.
    
    Args:
        JSON Body: Dicionário contendo:
            - event_id (int): ID do evento a ser adicionado (obrigatório)
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Dados do item criado ou mensagem de erro
            - Status Code (int): 201 (sucesso), 400 (dados inválidos), 404 (evento não encontrado)
            
    Response Format (Sucesso):
        {
            "message": str,
            "status": str,
            "item": {
                "id": int,
                "event_id": int,
                "event_name": str,
                "local": str,
                "lote": str,
                "meia": bool,
                "value": float,
                "qtd": int
            }
        }
        
    Response Format (Erro):
        {
            "message": str,
            "status": str
        }
        
    Raises:
        400: Se event_id não for fornecido no body
        404: Se o evento com o ID especificado não existir
        
    Example:
        POST /api/cart/add
        Body: {"event_id": 1}
        Response: {"message": "Evento adicionado ao carrinho", "status": "success", "item": {...}}
    """
    data = request.get_json()
    
    if not data or 'event_id' not in data:
        return jsonify({"message": "event_id é obrigatório", "status": "error"}), 400
    
    # Verificar se o evento existe
    event = Event.query.get(data['event_id'])
    if not event:
        return jsonify({"message": "Evento não encontrado", "status": "error"}), 404
    
    # Dados mockados
    valores_possiveis = [200, 250, 300, 350, 400, 450, 500]
    
    new_item = Cart(
        event_id=data['event_id'],
        local='Pista',
        lote='1',
        meia=random.choice([True, False]),  # 50% chance para True/False
        value=random.choice(valores_possiveis),  # Valor aleatório do array
        qtd=1
    )
    
    db.session.add(new_item)
    db.session.commit()
    
    return jsonify({
        "message": "Evento adicionado ao carrinho", 
        "status": "success",
        "item": new_item.to_dict()
    }), 201

@bp.route('/api/cart/<int:cart_id>', methods=['DELETE'])
def api_cart_remove(cart_id):
    """
    Remove um item específico do carrinho de compras.
    
    Endpoint DELETE que remove um item do carrinho baseado no ID fornecido.
    Valida se o item existe antes de tentar removê-lo.
    
    Args:
        cart_id (int): ID do item do carrinho a ser removido (via URL path)
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Mensagem de sucesso ou erro
            - Status Code (int): 200 (sucesso), 404 (item não encontrado)
            
    Response Format (Sucesso):
        {
            "message": str,
            "status": str
        }
        
    Response Format (Erro):
        {
            "message": str,
            "status": str
        }
        
    Raises:
        404: Se o item com o ID especificado não existir no carrinho
        
    Example:
        DELETE /api/cart/1
        Response: {"message": "Item removido do carrinho", "status": "success"}
    """
    cart_item = Cart.query.get(cart_id)
    
    if not cart_item:
        return jsonify({"message": "Item não encontrado no carrinho", "status": "error"}), 404
    
    db.session.delete(cart_item)
    db.session.commit()
    
    return jsonify({"message": "Item removido do carrinho", "status": "success"}), 200

@bp.route('/health', methods=['GET'])
def health_check():
    """
    Endpoint de health check para monitoramento do serviço.
    
    Retorna status básico do serviço para validar se a aplicação
    está rodando corretamente. Utilizado por load balancers e ferramentas de monitoramento.
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Status e identificação do serviço
            - Status Code (int): 200 sempre
            
    Response Format:
        {
            "status": str,
            "service": str
        }
        
    Example:
        GET /health
        Response: {"status": "healthy", "service": "backend"}
    """
    return jsonify({"status": "healthy", "service": "backend"})

@bp.route('/api/seed', methods=['POST'])
def api_seed():
    """
    Executa o processo de seed do banco de dados manualmente.
    
    Endpoint POST que permite executar o seed do banco de dados via API,
    criando dados iniciais de eventos e carrinho. Útil para desenvolvimento e testes.
    
    Returns:
        tuple: Tupla contendo:
            - Response (JSON): Mensagem de sucesso ou erro detalhado
            - Status Code (int): 200 (sucesso), 500 (erro durante execução)
            
    Response Format (Sucesso):
        {
            "message": str,
            "status": str
        }
        
    Response Format (Erro):
        {
            "message": str,
            "status": str
        }
        
    Raises:
        500: Se ocorrer erro durante a execução do seed
        
    Example:
        POST /api/seed
        Response: {"message": "Database seeded successfully", "status": "success"}
    """
    try:
        from app.migrations.seed import seed_database
        seed_database()
        return jsonify({"message": "Database seeded successfully", "status": "success"}), 200
    except Exception as e:
        return jsonify({"message": f"Erro durante o seed: {str(e)}", "status": "error"}), 500