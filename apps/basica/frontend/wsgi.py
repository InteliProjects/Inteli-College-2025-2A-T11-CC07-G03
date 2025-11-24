"""
WSGI entry point para a aplicação Flask Frontend.

Este módulo serve como ponto de entrada WSGI para a aplicação Flask frontend
em produção, responsável por servir páginas HTML e fazer proxy para o backend.
Compatível com servidores WSGI como Gunicorn, uWSGI e mod_wsgi.

Attributes:
    app (Flask): Instância da aplicação Flask frontend criada via factory pattern.

Environment Variables:
    ENVIRONMENT: Define se está em 'dev' ou 'prod' para configurar URL do backend
    
Dependencies:
    app: Módulo de inicialização que implementa o factory pattern
"""

from app import create_app

app = create_app()

if __name__ == "__main__":
    """
    Executa a aplicação frontend em modo de desenvolvimento quando chamado diretamente.
    
    Inicia o servidor de desenvolvimento Flask na porta 3000 com debug habilitado.
    """
    app.run(host="0.0.0.0", port=3000, debug=True)
