"""
Módulo de inicialização da aplicação Flask Frontend.

Este módulo contém a factory function para criação da aplicação Flask frontend,
configurando blueprints necessários para servir as páginas HTML.

Functions:
    create_app: Factory function que cria e configura uma instância da aplicação Flask.
"""

import os
from flask import Flask
from dotenv import load_dotenv


def create_app():
    """
    Factory function para criar e configurar a aplicação Flask frontend.
    
    Cria uma nova instância da aplicação Flask, registra blueprints
    para servir as páginas HTML da aplicação.
    
    Returns:
        Flask: Instância configurada da aplicação Flask.
        
    Example:
        >>> app = create_app()
        >>> app.run()
    """
    # Carrega variáveis de ambiente do arquivo .env
    load_dotenv()
    
    app = Flask(__name__)
    
    from .routes import bp as main_bp
    app.register_blueprint(main_bp)

    return app
