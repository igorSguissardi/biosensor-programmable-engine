FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && apt-get install -y build-essential libpq-dev curl && rm -rf /var/lib/apt/lists/*

# Copiar requirements.txt da pasta api
COPY api/requirements.txt .

RUN pip install --upgrade pip && \
    pip install -r requirements.txt

# Copiar o analisador léxico
COPY analisador-lexico/ ./analisador-lexico/

# Copiar o analisador sintático
COPY analisador-sintatico/ ./analisador-sintatico/

# Copiar o analisador semântico
COPY analisador-semantico/ ./analisador-semantico/

COPY gerador-codigo/ ./gerador-codigo/


# Copiar a API
COPY api/ ./api/

# Mudar para o diretório da API
WORKDIR /app/api

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]