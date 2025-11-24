"""
WSGI entry point para a aplicação Flask Backend.

Este módulo serve como ponto de entrada WSGI para a aplicação Flask em produção,
configurando logging e executando o seed do banco de dados na inicialização.
Compatível com servidores WSGI como Gunicorn, uWSGI e mod_wsgi.

Attributes:
    app (Flask): Instância da aplicação Flask criada via factory pattern.
    logger (Logger): Logger configurado para registrar eventos de inicialização.

Environment Variables:
    Herda todas as variáveis de ambiente utilizadas por create_app(),
    incluindo configurações de banco de dados.
"""

from app import create_app
import logging
import os

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = create_app()

# Executar seed na inicialização para garantir dados básicos
try:
    with app.app_context():
        from app.migrations.seed import seed_database
        seed_database()
        logger.info("Seed executado com sucesso na inicialização")
except Exception as e:
    logger.error(f"Erro durante o seed na inicialização: {e}")
    logger.warning("A aplicação continuará sem seed automático")

if __name__ == "__main__":
    """
    Executa a aplicação em modo de desenvolvimento quando chamado diretamente.
    
    Inicia o servidor de desenvolvimento Flask na porta 8000 com debug habilitado.
    """
    app.run(host="0.0.0.0", port=8000, debug=True)