#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Analisador Léxico - API Server${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

if [ ! -f "main.py" ]; then
    echo -e "${RED}Erro: Execute este script no diretório src/compilador/api${NC}"
    exit 1
fi

if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Criando ambiente virtual...${NC}"
    python3 -m venv venv
fi

echo -e "${YELLOW}Ativando ambiente virtual...${NC}"
source venv/bin/activate

echo -e "${YELLOW}Instalando dependências...${NC}"
pip install -q --upgrade pip --break-system-packages
pip install -q -r requirements.txt --break-system-packages

echo ""
echo -e "${GREEN}✓ Ambiente configurado com sucesso!${NC}"
echo ""
echo -e "${GREEN}Iniciando servidor...${NC}"
echo -e "${YELLOW}API disponível em: http://localhost:8000${NC}"
echo -e "${YELLOW}Documentação em: http://localhost:8000/docs${NC}"
echo ""

uvicorn main:app --host 0.0.0.0 --port 8000 --reload
