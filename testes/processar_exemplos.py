"""
Script para processar todos os exemplos de teste e gerar logs consolidados.
Gera três arquivos:
- tokens.txt: Todos os tokens de todos os exemplos
- arvore_sintatica.txt: Todas as árvores sintáticas
- erros.txt: Todos os erros encontrados
"""

import sys
import os
from datetime import datetime

# Adiciona o diretório src ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

# Importa os analisadores usando a mesma estratégia do parser.py
def processar_arquivo(caminho_arquivo):
    """Processa um arquivo e retorna tokens, AST e possíveis erros."""
    original_path = sys.path.copy()
    
    # Fase Léxica
    lexico_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'compilador', 'analisador-lexico')
    sys.path = [lexico_dir] + [p for p in sys.path if 'analisador-sintatico' not in p]
    
    try:
        from AnalisadorLexico import AnalisadorLexico
        
        with open(caminho_arquivo, 'r', encoding='utf-8') as f:
            codigo = f.read()
        
        # Análise Léxica
        try:
            lexer = AnalisadorLexico(codigo, nomeArquivo=caminho_arquivo)
            tokens = lexer.getTokens()
        except Exception as lex_error:
            sys.path = original_path
            return None, None, f"ERRO LÉXICO: {lex_error}"
        
        # Remove ClassesAuxiliares do léxico do cache
        if 'ClassesAuxiliares' in sys.modules:
            del sys.modules['ClassesAuxiliares']
        
        # Fase Sintática
        sys.path = original_path
        sintatico_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'compilador', 'analisador-sintatico')
        if sintatico_dir not in sys.path:
            sys.path.insert(0, sintatico_dir)
        
        from AnalisadorSintatico import AnalisadorSintatico
        
        # Análise Sintática
        try:
            parser = AnalisadorSintatico(tokens)
            ast = parser.programa()
            return tokens, ast, None
        except Exception as syn_error:
            return tokens, None, f"ERRO SINTÁTICO: {syn_error}"
            
    except Exception as e:
        sys.path = original_path
        return None, None, f"ERRO: {e}"


def main():
    # Diretórios
    base_dir = os.path.dirname(os.path.abspath(__file__))
    logs_dir = os.path.join(base_dir, 'logs_execucao')
    os.makedirs(logs_dir, exist_ok=True)
    
    # Arquivos de teste
    exemplos = [
        ('exemplo1_menor_tres.to', 'Exemplo 1: Menor de Três Números (CORRETO)'),
        ('exemplo2_pa.to', 'Exemplo 2: Soma de PA (CORRETO)'),
        ('exemplo3_contem_digito.to', 'Exemplo 3: Contém Dígito (CORRETO)'),
        ('exemplo1_menor_tres_erro.to', 'Exemplo 1: Menor de Três Números (ERRO - falta fechar chaves)'),
        ('exemplo2_pa_erro.to', 'Exemplo 2: Soma de PA (ERRO - operador faltante)'),
        ('exemplo3_contem_digito_erro.to', 'Exemplo 3: Contém Dígito (ERRO - parêntese não fechado)'),
        ('exemplo4_operadores_comparacao.to', 'Exemplo 4: Operadores de Comparação >= e <= (CORRETO)'),
        ('exemplo5_operadores_comparacao_erro.to', 'Exemplo 5: Operadores de Comparação (ERRO - operadores malformados)'),
    ]
    
    # Abre os arquivos de log
    tokens_file = open(os.path.join(logs_dir, 'tokens.txt'), 'w', encoding='utf-8')
    ast_file = open(os.path.join(logs_dir, 'arvore_sintatica.txt'), 'w', encoding='utf-8')
    erros_file = open(os.path.join(logs_dir, 'erros.txt'), 'w', encoding='utf-8')
    
    try:
        # Cabeçalhos
        header = f"""{'='*100}
                ANÁLISE SINTÁTICA - LINGUAGEM TOYA
                Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
                Total de exemplos: {len(exemplos)}
                {'='*100}
                """
        
        tokens_file.write(header + "\n\nTOKENS GERADOS POR EXEMPLO\n" + "="*100 + "\n\n")
        ast_file.write(header + "\n\nÁRVORES SINTÁTICAS GERADAS\n" + "="*100 + "\n\n")
        erros_file.write(header + "\n\nERROS ENCONTRADOS\n" + "="*100 + "\n\n")
        
        # Processa cada exemplo
        for arquivo, descricao in exemplos:
            caminho = os.path.join(base_dir, arquivo)
            
            print(f"\n{'='*100}")
            print(f"Processando: {descricao}")
            print(f"Arquivo: {arquivo}")
            print(f"{'='*100}")
            
            # Lê o código fonte
            with open(caminho, 'r', encoding='utf-8') as f:
                codigo = f.read()
            
            # Processa o arquivo
            tokens, ast, erro = processar_arquivo(caminho)
            
            # Tokens
            if tokens:
                secao = f"\n{'='*100}\n{descricao}\nArquivo: {arquivo}\n{'='*100}\n"
                tokens_file.write(secao)
                
                for i, token in enumerate(tokens, 1):
                    linha = f"Token {i:3d}: {token}"
                    tokens_file.write(linha + "\n")
                
                tokens_file.write("\n")
                print(f"✓ {len(tokens)} tokens gerados")
            
            # AST
            if ast:
                secao = f"\n{'='*100}\n{descricao}\nArquivo: {arquivo}\n{'='*100}\n"
                ast_file.write(secao)
                
                ast_str = ast.toString() if hasattr(ast, 'toString') else repr(ast)
                ast_file.write(ast_str + "\n\n")
                print(f"✓ AST gerada com sucesso")
            
            # Erros
            if erro:
                secao = f"\n{'='*100}\n{descricao}\nArquivo: {arquivo}\n{'='*100}\n"
                erros_file.write(secao)
                erros_file.write(f"{erro}\n\n")
                print(f"✗ Erro: {erro}")
        
        # Rodapé
        rodape = f"\n{'='*100}\nProcessamento concluído em {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n{'='*100}\n"
        tokens_file.write(rodape)
        ast_file.write(rodape)
        erros_file.write(rodape)
        
        print(f"\n{'='*100}")
        print("✓ Processamento concluído com sucesso!")
        print(f"{'='*100}")
        print(f"\nArquivos gerados em: {logs_dir}")
        print(f"  - tokens.txt: Todos os tokens gerados")
        print(f"  - arvore_sintatica.txt: Todas as árvores sintáticas")
        print(f"  - erros.txt: Todos os erros encontrados")
        
    finally:
        tokens_file.close()
        ast_file.close()
        erros_file.close()


if __name__ == "__main__":
    main()
