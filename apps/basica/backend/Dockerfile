# Dockerfile para aplicação Flask
#
# Este Dockerfile cria uma imagem otimizada para produção da aplicação Flask,
# utilizando Python 3.12 slim com as melhores práticas de segurança e performance.
#
# Autor: Grupo 03 - CC07 - 2025-2A-T11
# Data: Agosto 2025


FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    pkg-config \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY app /app/app
COPY wsgi.py /app/wsgi.py

RUN useradd -m appuser
USER appuser

EXPOSE 8000

CMD ["gunicorn", "--bind", "0.0.0.0:8000", "wsgi:app"]