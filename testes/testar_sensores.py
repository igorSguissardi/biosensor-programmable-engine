"""
Script para testar arquivos de sensores da linguagem TOYA
"""

import sys
import os

# Adiciona o diretório src ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

# Importa o processador do executar_testes.py
sys.path.insert(0, os.path.dirname(__file__))
from executar_testes import processar_arquivo

def main():
    """Testa os arquivos de sensores"""
    base_dir = os.path.dirname(os.path.abspath(__file__))
    sensores_dir = os.path.join(base_dir, 'sensores')

    # Lista de arquivos de sensores
    sensores = [
        'copo.to',
        'dedal.to',
        'luva.to',
        'botao.to'
    ]

    print("="*80)
    print("TESTANDO ARQUIVOS DE SENSORES - LINGUAGEM TOYA")
    print("="*80)
    print()

    resultados = {'sucesso': 0, 'erro': 0}

    for arquivo_nome in sensores:
        caminho = os.path.join(sensores_dir, arquivo_nome)

        if not os.path.exists(caminho):
            print(f"✗ Arquivo não encontrado: {arquivo_nome}")
            resultados['erro'] += 1
            continue

        print(f"Testando: {arquivo_nome}")

        # Processa o arquivo
        tokens, ast, tabela, erro = processar_arquivo(caminho)

        if erro:
            print(f"  ✗ {erro}")
            resultados['erro'] += 1
        else:
            print(f"  ✓ Compilado com sucesso!")
            print(f"    - Tokens: {len(tokens) if tokens else 0}")
            print(f"    - Símbolos na tabela: {len(tabela) if tabela else 0}")
            resultados['sucesso'] += 1

        print()

    # Resumo
    print("="*80)
    print("RESUMO DOS TESTES DE SENSORES")
    print("="*80)
    print(f"  ✓ Compilados com sucesso: {resultados['sucesso']}")
    print(f"  ✗ Erros encontrados: {resultados['erro']}")
    print(f"  Total de arquivos: {resultados['sucesso'] + resultados['erro']}")
    print("="*80)

if __name__ == "__main__":
    main()
