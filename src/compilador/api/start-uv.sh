#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Analisador Léxico - API Server (UV)${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

if [ ! -f "main.py" ]; then
    echo -e "${RED}Erro: Execute este script no diretório src/compilador/api${NC}"
    exit 1
fi

# ------------------------------------------------------------------------------
# Criar ambiente virtual com Python 3.12
# ------------------------------------------------------------------------------
if [ ! -d ".venv" ]; then
    echo -e "${YELLOW}Criando ambiente virtual com UV...${NC}"
    uv venv --python 3.12
fi

echo -e "${YELLOW}Ativando ambiente virtual...${NC}"
source .venv/bin/activate


# ------------------------------------------------------------------------------
# Instalar dependências
# ------------------------------------------------------------------------------
echo -e "${YELLOW}Instalando dependências com UV...${NC}"

if [ -f "requirements.txt" ]; then
    uv pip install -q -r requirements.txt
else
    echo -e "${YELLOW}Nenhum requirements.txt encontrado, ignorando...${NC}"
fi


# ------------------------------------------------------------------------------
# Iniciar servidor
# ------------------------------------------------------------------------------
echo ""
echo -e "${GREEN}✓ Ambiente configurado com sucesso!${NC}"
echo ""
echo -e "${GREEN}Iniciando servidor com Uvicorn...${NC}"
echo -e "${YELLOW}API disponível em: http://localhost:8000${NC}"
echo -e "${YELLOW}Documentação em: http://localhost:8000/docs${NC}"
echo ""

uv run uvicorn main:app --host 0.0.0.0 --port 8000 --reload
