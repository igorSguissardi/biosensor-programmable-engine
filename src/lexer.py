"""
Módulo de Análise Léxica - Linguagem TOYA
==========================================

Este módulo é o ponto de entrada principal para o analisador léxico da linguagem TOYA.
A implementação real está localizada em compilador/analisador-lexico/AnalisadorLexico.py

Uso:
    from lexer import AnalisadorLexico

    codigo = '''
    int x = 10
    println(x)
    '''

    analisador = AnalisadorLexico(codigo)
    tokens = analisador.getTokens()
"""

# Importa as classes do módulo de analisador léxico
import sys
import os

# Adiciona o caminho do analisador léxico ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-lexico'))

from AnalisadorLexico import AnalisadorLexico
from ClassesAuxiliares import Token, LexicalException, tokens_para_texto

# Exporta as classes para uso externo
__all__ = ['AnalisadorLexico', 'Token', 'LexicalException', 'tokens_para_texto']


# Função auxiliar para processar um arquivo .to
def processar_arquivo(caminho_arquivo):
    """
    Processa um arquivo de código-fonte TOYA e retorna os tokens.

    Args:
        caminho_arquivo (str): Caminho para o arquivo .to

    Returns:
        list: Lista de tokens gerados

    Raises:
        LexicalException: Se houver erro léxico no código
        FileNotFoundError: Se o arquivo não for encontrado
    """
    with open(caminho_arquivo, 'r', encoding='utf-8') as f:
        codigo = f.read()

    analisador = AnalisadorLexico(codigo, nomeArquivo=caminho_arquivo)
    return analisador.getTokens()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python lexer.py <arquivo.to>")
        sys.exit(1)

    arquivo = sys.argv[1]

    try:
        tokens = processar_arquivo(arquivo)
        print(tokens_para_texto(tokens))
    except LexicalException as e:
        print(f"❌ ERRO LÉXICO: {e}")
        sys.exit(1)
    except FileNotFoundError:
        print(f"❌ ERRO: Arquivo '{arquivo}' não encontrado")
        sys.exit(1)
