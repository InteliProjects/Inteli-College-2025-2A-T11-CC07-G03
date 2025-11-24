"""
Módulo de inicialização da aplicação Flask.

Este módulo contém a factory function para criação da aplicação Flask,
configurando blueprints e extensões necessárias.

Functions:
    create_app: Factory function que cria e configura uma instância da aplicação Flask.
"""

from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from dotenv import load_dotenv
import os

# Carregar variáveis do arquivo .env
load_dotenv()

db = SQLAlchemy()

def create_app():
    """
    Factory function para criar e configurar a aplicação Flask.
    
    Cria uma nova instância da aplicação Flask, registra blueprints
    e configura extensões necessárias para o funcionamento da aplicação.
    
    Returns:
        Flask: Instância configurada da aplicação Flask.
        
    Example:
        >>> app = create_app()
        >>> app.run()
    """
    app = Flask(__name__)
    
        # Database configuration for PostgreSQL (defaults to local development)
    db_host = os.getenv('DB_HOST', 'postgres')
    db_user = os.getenv('DB_USER', 'postgres')
    db_password = os.getenv('DB_PASSWORD', 'G03CC07T11')
    db_name = os.getenv('DB_NAME', 'postgres')
    db_port = os.getenv('DB_PORT', '5432')
    
    app.config['SQLALCHEMY_DATABASE_URI'] = f'postgresql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Initialize extensions
    db.init_app(app)
    CORS(app)

    from .routes import bp as main_bp
    app.register_blueprint(main_bp)

    return app