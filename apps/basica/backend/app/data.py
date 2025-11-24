"""
Módulo de dados mock para a aplicação.

Este módulo fornece dados estáticos/mock para eventos e carrinho de compras, simulando uma fonte de dados real de um banco de dados.

Functions:
    get_events: Retorna lista de eventos disponíveis.
    get_cart: Retorna lista de itens no carrinho de compras.
"""

from typing import List, Dict


def get_events() -> List[Dict]:
    """
    Retorna uma lista hardcoded de eventos disponíveis.
    
    Simula uma consulta ao banco de dados retornando eventos
    com informações básicas como nome, imagem e data.
    
    Returns:
        List[Dict]: Lista de dicionários contendo dados dos eventos.
        Cada evento contém as chaves: 'name', 'image', 'date'.
    """
    return [
        {
            "name": "Rock Arena Spectacle",
            "image": "https://c.pxhere.com/photos/ee/a6/audience_band_celebration_concert_crowd_festival_lights_music-912966.jpg!d",
            "date": "20/08/2025"
        },
        {
            "name": "Midnight Rock Concert",
            "image": "https://c.pxhere.com/photos/b5/4c/photo-1621938.jpg!d",
            "date": "01/09/2025"
        },
            {
            "name": "Lollapalooza Chicago Skyline",
            "image": "https://upload.wikimedia.org/wikipedia/commons/6/6f/Lollapalooza_Chicago_Skyline.jpg",
            "date": "02/08/2025"
        },
        {
            "name": "Coachella Day 1",
            "image": "https://upload.wikimedia.org/wikipedia/commons/6/6d/The_crowd_on_day_1%2C_Coachella_%282009%29.jpg",
            "date": "18/04/2025"
        },
        {
            "name": "Rock in Rio Night Crowd",
            "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Show_em_Rock_in_Rio.jpg",
            "date": "04/10/2025"
        },
        {
            "name": "Tuska Open Air",
            "image": "https://upload.wikimedia.org/wikipedia/commons/7/77/Crowd_Tuska_2019.jpg",
            "date": "29/06/2025"
        },
        {
            "name": "Glastonbury Hill Crowd",
            "image": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Clouds%2C_Crowd_%26_Glastonbury.jpg",
            "date": "22/06/2025"
        },
        {
            "name": "Coldplay Amsterdam",
            "image": "https://upload.wikimedia.org/wikipedia/commons/7/71/ColdplayAMS18072023.jpg",
            "date": "18/07/2025"
        }
    ]


def get_cart() -> List[Dict]:
    """
    Retorna uma lista hardcoded de itens no carrinho de compras.
    
    Simula uma consulta ao banco de dados retornando itens
    adicionados ao carrinho com informações detalhadas.
    
    Returns:
        List[Dict]: Lista de dicionários contendo dados dos itens no carrinho.
                   Cada item contém as chaves: 'event_name', 'date', 'localization', 'local', 'lote', 'meia', 'value', 'qtd', 'image'.
    """
    return [
        {
            "event_name": "Rock in Rio Night Crowd",
            "date": "15/09/2025",
            "localization": "Allianz Parque",
            "local": "Pista",
            "lote": "2",
            "meia": True,
            "value": 380.00,
            "qtd": 1,
            "image": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Show_em_Rock_in_Rio.jpg",
        },
        {
            "event_name": "Rock Arena Spectacle",
            "date": "20/10/2025",
            "localization": "Allianz Parque",
            "local": "Pista",
            "lote": "1",
            "meia": False,
            "value": 500.00,
            "qtd": 2,
            "image": "https://c.pxhere.com/photos/ee/a6/audience_band_celebration_concert_crowd_festival_lights_music-912966.jpg!d",
        },
    ]