"""
Modelos de banco de dados para a aplicação.

Este módulo define os modelos SQLAlchemy para as tabelas do banco de dados,
incluindo relacionamentos e métodos para serialização de dados.

Classes:
    Event: Modelo para a tabela de eventos
    Cart: Modelo para a tabela do carrinho de compras

Attributes:
    db: Instância do SQLAlchemy importada do módulo de inicialização
"""

from . import db

class Event(db.Model):
    """
    Modelo SQLAlchemy para a tabela de eventos.
    
    Esta classe representa a entidade Event no banco de dados, armazenando
    informações sobre eventos disponíveis para compra de ingressos.
    
    Attributes:
        id (int): Chave primária auto-incrementada do evento
        name (str): Nome do evento (máximo 255 caracteres)
        image (str): URL da imagem do evento (campo texto)
        date (str): Data do evento no formato string (máximo 20 caracteres)
        localization (str): Localização onde o evento será realizado (máximo 255 caracteres)
        cart_items (List[Cart]): Relacionamento com itens do carrinho que referenciam este evento
        
    Table:
        events: Nome da tabela no banco de dados
    """
    __tablename__ = 'events'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(255), nullable=False)
    image = db.Column(db.Text, nullable=False)
    date = db.Column(db.String(20), nullable=False)
    localization = db.Column(db.String(255), nullable=False)
    
    # Relacionamento com Cart
    cart_items = db.relationship('Cart', backref='event', lazy=True)
    
    def to_dict(self):
        """
        Converte o objeto Event para um dicionário.
        
        Serializa os dados do evento para um formato JSON-compatível,
        facilitando a resposta das APIs.
        
        Returns:
            dict: Dicionário contendo os dados do evento com as chaves:
                - id (int): ID do evento
                - name (str): Nome do evento
                - image (str): URL da imagem
                - date (str): Data do evento
                - localization (str): Localização do evento
                
        Example:
            >>> event = Event(name="Rock Show", image="url.jpg", date="2025-08-20", localization="Arena")
            >>> event_dict = event.to_dict()
            >>> print(event_dict)
            {'id': 1, 'name': 'Rock Show', 'image': 'url.jpg', 'date': '2025-08-20', 'localization': 'Arena'}
        """
        return {
            'id': self.id,
            'name': self.name,
            'image': self.image,
            'date': self.date,
            'localization': self.localization
        }

class Cart(db.Model):
    """
    Modelo SQLAlchemy para a tabela do carrinho de compras.
    
    Esta classe representa itens no carrinho de compras, vinculando eventos
    a informações específicas de compra como setor, lote, meia-entrada e quantidade.
    
    Attributes:
        id (int): Chave primária auto-incrementada do item do carrinho
        event_id (int): Chave estrangeira referenciando o evento (obrigatório)
        local (str): Setor/local do evento (máximo 255 caracteres)
        lote (str): Lote de ingressos (máximo 10 caracteres)
        meia (bool): Indica se é meia-entrada (padrão: False)
        value (float): Valor do ingresso
        qtd (int): Quantidade de ingressos (padrão: 1)
        event (Event): Relacionamento de volta para o evento
        
    Table:
        cart: Nome da tabela no banco de dados
        
    Relationships:
        event_id -> events.id: Relacionamento muitos-para-um com Event
    """
    __tablename__ = 'cart'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    event_id = db.Column(db.Integer, db.ForeignKey('events.id'), nullable=False)
    local = db.Column(db.String(255), nullable=False)
    lote = db.Column(db.String(10), nullable=False)
    meia = db.Column(db.Boolean, nullable=False, default=False)
    value = db.Column(db.Float, nullable=False)
    qtd = db.Column(db.Integer, nullable=False, default=1)
    
    def to_dict(self):
        """
        Converte o objeto Cart para um dicionário com dados do evento associado.
        
        Serializa os dados do item do carrinho incluindo informações do evento
        relacionado através do relacionamento SQLAlchemy, facilitando a resposta das APIs.
        
        Returns:
            dict: Dicionário contendo os dados do item do carrinho com as chaves:
                - id (int): ID do item no carrinho
                - event_id (int): ID do evento associado
                - event_name (str): Nome do evento (obtido via relacionamento)
                - date (str): Data do evento (obtido via relacionamento)
                - localization (str): Localização do evento (obtido via relacionamento)
                - local (str): Setor escolhido
                - lote (str): Lote do ingresso
                - meia (bool): Indica meia-entrada
                - value (float): Valor do ingresso
                - qtd (int): Quantidade de ingressos
                - image (str): URL da imagem do evento (obtido via relacionamento)
                
        Example:
            >>> cart_item = Cart(event_id=1, local="Pista", lote="1", value=250.0, qtd=2)
            >>> cart_dict = cart_item.to_dict()
            >>> print(cart_dict['event_name'])  # Acessa o nome via relacionamento
            'Rock Show'
        """
        return {
            'id': self.id,
            'event_id': self.event_id,
            'event_name': self.event.name,
            'date': self.event.date,
            'localization': self.event.localization,
            'local': self.local,
            'lote': self.lote,
            'meia': self.meia,
            'value': self.value,
            'qtd': self.qtd,
            'image': self.event.image
        }
