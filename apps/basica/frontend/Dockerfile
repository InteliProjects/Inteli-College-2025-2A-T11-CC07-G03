# Dockerfile para aplicação Flask Frontend
#
# Este Dockerfile cria uma imagem otimizada para produção da aplicação Flask frontend,
# utilizando Python 3.12 slim com as melhores práticas de segurança e performance.
#
# Autor: Grupo 03 - CC07 - 2025-2A-T11
# Data: Agosto 2025

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY app /app/app
COPY wsgi.py /app/wsgi.py

RUN useradd -m appuser
USER appuser

EXPOSE 3000

CMD ["gunicorn", "--bind", "0.0.0.0:3000", "wsgi:app"]
