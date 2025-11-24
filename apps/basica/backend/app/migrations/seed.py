"""
Script de seed para inicialização do banco de dados.

Este módulo contém a função responsável por criar as tabelas do banco de dados
e popular com dados iniciais se não existirem. Implementa retry logic para
conexão com banco de dados e logging detalhado para debug.

Functions:
    seed_database: Função principal que executa o processo de seed completo.

Dependencies:
    app: Módulo de inicialização da aplicação Flask
    logging: Sistema de logging para debug e monitoramento
    time: Funcionalidades de delay para retry logic
"""

from app import create_app, db
from app.models import Event, Cart
import time
import logging

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def seed_database():
    """
    Cria tabelas e popula com dados iniciais de eventos e carrinho.
    
    Função principal que executa o processo completo de inicialização do banco:
    1. Estabelece conexão com banco (com retry logic)
    2. Cria todas as tabelas via SQLAlchemy
    3. Popula tabela de eventos se estiver vazia
    4. Popula tabela de carrinho se estiver vazia
    
    Implementa sistema de retry para conexão com banco de dados, aguardando
    até 5 tentativas com delay de 10 segundos entre cada tentativa.
    """
    app = create_app()
    
    with app.app_context():
        # Tentar conectar ao banco com retry
        max_retries = 5
        retry_delay = 10  # segundos
        
        for attempt in range(max_retries):
            try:
                # Tentar criar tabelas
                logger.info(f"Tentativa {attempt + 1} de conectar ao banco de dados...")
                db.create_all()
                logger.info("Conexão com banco de dados bem-sucedida!")
                break
            except Exception as e:
                logger.error(f"Erro ao conectar ao banco (tentativa {attempt + 1}): {e}")
                if attempt < max_retries - 1:
                    logger.info(f"Aguardando {retry_delay} segundos antes da próxima tentativa...")
                    time.sleep(retry_delay)
                else:
                    logger.error("Não foi possível conectar ao banco após todas as tentativas")
                    logger.warning("A aplicação continuará sem seed do banco de dados")
                    return
        
        # Verificar se já existem dados
        try:
            if Event.query.count() == 0:
                logger.info("Adicionando dados iniciais de eventos...")
                events_data = [
                    {
                        "name": "Rock Arena Spectacle",
                        "image": "https://c.pxhere.com/photos/ee/a6/audience_band_celebration_concert_crowd_festival_lights_music-912966.jpg!d",
                        "date": "20/08/2025",
                        "localization": "Allianz Parque"
                    },
                    {
                        "name": "Midnight Rock Concert",
                        "image": "https://c.pxhere.com/photos/b5/4c/photo-1621938.jpg!d",
                        "date": "01/09/2025",
                        "localization": "Allianz Parque"
                    },
                    {
                        "name": "Lollapalooza Chicago Skyline",
                        "image": "https://upload.wikimedia.org/wikipedia/commons/6/6f/Lollapalooza_Chicago_Skyline.jpg",
                        "date": "02/08/2025",
                        "localization": "Grant Park"
                    },
                    {
                        "name": "Coachella Day 1",
                        "image": "https://upload.wikimedia.org/wikipedia/commons/6/6d/The_crowd_on_day_1%2C_Coachella_%282009%29.jpg",
                        "date": "18/04/2025",
                        "localization": "Empire Polo Club"
                    },
                    {
                        "name": "Rock in Rio Night Crowd",
                        "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Show_em_Rock_in_Rio.jpg",
                        "date": "04/10/2025",
                        "localization": "Cidade do Rock"
                    },
                    {
                        "name": "Tuska Open Air",
                        "image": "https://upload.wikimedia.org/wikipedia/commons/7/77/Crowd_Tuska_2019.jpg",
                        "date": "29/06/2025",
                        "localization": "Suvilahti"
                    },
                    {
                        "name": "Glastonbury Hill Crowd",
                        "image": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Clouds%2C_Crowd_%26_Glastonbury.jpg",
                        "date": "22/06/2025",
                        "localization": "Worthy Farm"
                    },
                    {
                        "name": "Coldplay Amsterdam",
                        "image": "https://upload.wikimedia.org/wikipedia/commons/7/71/ColdplayAMS18072023.jpg",
                        "date": "18/07/2025",
                        "localization": "Johan Cruijff ArenA"
                    }
                ]
                
                for event_data in events_data:
                    event = Event(**event_data)
                    db.session.add(event)
                    
                db.session.commit()  # Commit eventos primeiro para ter IDs
                logger.info("Eventos adicionados com sucesso!")
            
            if Cart.query.count() == 0:
                logger.info("Adicionando dados iniciais do carrinho...")
                # Buscar eventos criados
                rock_in_rio = Event.query.filter_by(name="Rock in Rio Night Crowd").first()
                rock_arena = Event.query.filter_by(name="Rock Arena Spectacle").first()
                
                cart_data = [
                    {
                        "event_id": rock_in_rio.id if rock_in_rio else 1,
                        "local": "Pista",
                        "lote": "2",
                        "meia": True,
                        "value": 380.00,
                        "qtd": 1,
                    },
                    {
                        "event_id": rock_arena.id if rock_arena else 1,
                        "local": "Pista",
                        "lote": "1",
                        "meia": False,
                        "value": 500.00,
                        "qtd": 2,
                    }
                ]
                
                for cart_item_data in cart_data:
                    cart_item = Cart(**cart_item_data)
                    db.session.add(cart_item)
            
                db.session.commit()
                logger.info("Itens do carrinho adicionados com sucesso!")
                
            logger.info("Database seeded successfully!")
            
        except Exception as e:
            logger.error(f"Erro durante o seed do banco de dados: {e}")
            db.session.rollback()
            raise

if __name__ == "__main__":
    seed_database()
