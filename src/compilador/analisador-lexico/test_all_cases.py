"""
Script para testar todos os arquivos .to na pasta /testes
"""

import os
from pathlib import Path
from AnalisadorLexico import AnalisadorLexico
from ClassesAuxiliares import LexicalException, tokens_para_texto


def testar_todos_arquivos():
    raiz_repo = Path(__file__).resolve().parents[3]
    pasta_testes = raiz_repo / "testes"
    pasta_pseudocodigos = pasta_testes / "pseudocodigos"
    pasta_logs = pasta_testes / "logs_execucao"
    pasta_logs.mkdir(parents=True, exist_ok=True)

    arquivos = sorted(pasta_pseudocodigos.glob("*.to"))
    
    if not arquivos:
        print("Nenhum arquivo .to encontrado na pasta /testes")
        return
    
    for arquivo in arquivos:
        nome_arquivo = arquivo.name
        log_path = pasta_logs / f"{arquivo.stem}.log"
        
        try:
            codigo = arquivo.read_text(encoding="utf-8")
            analisador = AnalisadorLexico(codigo, nomeArquivo=nome_arquivo)
            tokens = analisador.getTokens()
            tokens_texto = tokens_para_texto(tokens)
            
            conteudo_log = [
                f"{nome_arquivo}",
                "-" * 80,
                tokens_texto,
                "=" * 80,
                ""
            ]
            log_path.write_text("\n".join(conteudo_log), encoding="utf-8")
            
            print(f"\n{nome_arquivo}:")
            print("-" * 80)
            print(tokens_texto)
            print("=" * 80)
        
        except LexicalException as e:
            mensagem = f"❌ ERRO LÉXICO: {e}"
            log_path.write_text(
                "\n".join([nome_arquivo, "-" * 80, mensagem, "=" * 80, ""]),
                encoding="utf-8"
            )
            
            print(f"\n{nome_arquivo}:")
            print("-" * 80)
            print(mensagem)
            print("=" * 80)
        
        except Exception as e:
            mensagem = f"❌ ERRO INESPERADO: {e}"
            log_path.write_text(
                "\n".join([nome_arquivo, "-" * 80, mensagem, "=" * 80, ""]),
                encoding="utf-8"
            )
            
            print(f"\n{nome_arquivo}:")
            print("-" * 80)
            print(mensagem)
            print("=" * 80)


if __name__ == "__main__":
    testar_todos_arquivos()
