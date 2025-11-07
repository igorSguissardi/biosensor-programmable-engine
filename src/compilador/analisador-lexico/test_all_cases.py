"""
Script para testar todos os arquivos .to na pasta test-case
"""

import os
import glob
from AnalisadorLexico import AnalisadorLexico
from ClassesAuxiliares import LexicalException


def testar_todos_arquivos():
    caminho_test_case = os.path.join(os.path.dirname(__file__), '../test-case/testes')
    
    padrao = os.path.join(caminho_test_case, '*.to')
    arquivos = sorted(glob.glob(padrao))
    
    if not arquivos:
        print("Nenhum arquivo .to encontrado na pasta test-case")
        return
    
    for arquivo in arquivos:
        nome_arquivo = os.path.basename(arquivo)
        
        try:
            with open(arquivo, 'r', encoding='utf-8') as f:
                codigo = f.read()
            
            analisador = AnalisadorLexico(codigo, nomeArquivo=nome_arquivo)
            tokens = analisador.getTokens()
            
            print(f"\n{nome_arquivo}:")
            print("-" * 80)
            for token in tokens:
                print(token)
            print("=" * 80)
            
        except LexicalException as e:
            print(f"\n{nome_arquivo}:")
            print("-" * 80)
            print(f"❌ ERRO LÉXICO: {e}")
            print("=" * 80)
        except Exception as e:
            print(f"\n{nome_arquivo}:")
            print("-" * 80)
            print(f"❌ ERRO: {e}")
            print("=" * 80)


if __name__ == "__main__":
    testar_todos_arquivos()
