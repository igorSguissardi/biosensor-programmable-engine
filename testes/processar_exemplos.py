"""
Script para processar exemplos da linguagem TOYA através dos analisadores
léxico, sintático e semântico, gerando logs de execução e transpilando
códigos corretos para JavaScript.
"""

import sys
import os
from datetime import datetime

# Adiciona o diretório src ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))


def processar_arquivo(caminho_arquivo):
    """
    Processa um arquivo .to através dos três analisadores.
    Retorna: (tokens, ast, tabela_simbolos, erro)
    """
    original_path = sys.path.copy()
    
    # =========================================================================
    # FASE LÉXICA
    # =========================================================================
    lexico_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'compilador', 'analisador-lexico')
    sys.path = [lexico_dir] + [p for p in sys.path if 'analisador-sintatico' not in p and 'analisador-semantico' not in p]
    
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
            return None, None, None, f"ERRO LÉXICO: {lex_error}"
        
        # Remove ClassesAuxiliares do léxico do cache
        if 'ClassesAuxiliares' in sys.modules:
            del sys.modules['ClassesAuxiliares']
        
    except Exception as e:
        sys.path = original_path
        return None, None, None, f"ERRO ao carregar analisador léxico: {e}"
    
    # =========================================================================
    # FASE SINTÁTICA
    # =========================================================================
    sys.path = original_path
    sintatico_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'compilador', 'analisador-sintatico')
    if sintatico_dir not in sys.path:
        sys.path.insert(0, sintatico_dir)
    
    try:
        from AnalisadorSintatico import AnalisadorSintatico
        
        # Análise Sintática
        try:
            parser = AnalisadorSintatico(tokens)
            ast = parser.programa()
        except Exception as syn_error:
            sys.path = original_path
            return tokens, None, None, f"ERRO SINTÁTICO: {syn_error}"
        
        # Remove ClassesAuxiliares do sintático do cache
        if 'ClassesAuxiliares' in sys.modules:
            del sys.modules['ClassesAuxiliares']
            
    except Exception as e:
        sys.path = original_path
        return tokens, None, None, f"ERRO ao carregar analisador sintático: {e}"
    
    # =========================================================================
    # FASE SEMÂNTICA
    # =========================================================================
    sys.path = original_path
    semantico_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'compilador', 'analisador-semantico')
    if semantico_dir not in sys.path:
        sys.path.insert(0, semantico_dir)
    
    try:
        from AnalisadorSemantico import AnalisadorSemantico
        
        # Análise Semântica
        try:
            semantic_analyzer = AnalisadorSemantico(ast)
            semantic_analyzer.analisar()
            tabela = semantic_analyzer.getTabela()
            sys.path = original_path
            return tokens, ast, tabela, None
        except Exception as sem_error:
            # Mesmo com erro, tenta recuperar a tabela parcial
            try:
                tabela_parcial = semantic_analyzer.getTabela() if 'semantic_analyzer' in locals() else None
            except:
                tabela_parcial = None
            sys.path = original_path
            return tokens, ast, tabela_parcial, f"ERRO SEMÂNTICO: {sem_error}"
            
    except Exception as e:
        sys.path = original_path
        return tokens, ast, None, f"ERRO ao carregar analisador semântico: {e}"


def salvar_tokens(tokens, arquivo_nome, arquivo_saida):
    """Salva os tokens em um arquivo de log."""
    with open(arquivo_saida, 'a', encoding='utf-8') as f:
        f.write("="*100 + "\n")
        f.write(f"TOKENS GERADOS PELO ANALISADOR LÉXICO - {arquivo_nome}\n")
        f.write(f"Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("="*100 + "\n\n")
        
        for i, token in enumerate(tokens, 1):
            f.write(f"Token {i:3d}: {token}\n")
        
        f.write(f"\n{'='*100}\n")
        f.write(f"Total de tokens: {len(tokens)}\n")
        f.write("="*100 + "\n\n")


def salvar_arvore(ast, arquivo_nome, arquivo_saida):
    """Salva a árvore sintática em um arquivo de log."""
    
    with open(arquivo_saida, 'a', encoding='utf-8') as f:
        f.write("="*100 + "\n")
        f.write(f"ÁRVORE SINTÁTICA ABSTRATA (AST) - {arquivo_nome}\n")
        f.write(f"Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("="*100 + "\n\n")
        
        # Usa o método toString() da classe NoInterno para formatar a árvore
        if hasattr(ast, 'toString'):
            arvore_formatada = ast.toString()
        else:
            arvore_formatada = str(ast)
        
        f.write(arvore_formatada)
        
        f.write(f"\n\n{'='*100}\n")
        f.write("FIM DA ÁRVORE SINTÁTICA\n")
        f.write("="*100 + "\n\n")


def salvar_tabela_simbolos(tabela, arquivo_nome, arquivo_saida):
    """Salva a tabela de símbolos no arquivo notabela.txt."""
    with open(arquivo_saida, 'a', encoding='utf-8') as f:
        f.write("="*100 + "\n")
        f.write(f"TABELA DE SÍMBOLOS - {arquivo_nome}\n")
        f.write(f"Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("="*100 + "\n\n")
        
        if not tabela:
            f.write("  (Tabela vazia)\n")
        else:
            f.write(f"Total de símbolos: {len(tabela)}\n\n")
            
            # Cabeçalho da tabela
            f.write(f"{'Identificador':<20} {'Tipo':<15} {'Valor':<30}\n")
            f.write("-"*100 + "\n")
            
            # Símbolos ordenados alfabeticamente
            for nome in sorted(tabela.keys()):
                no = tabela[nome]
                tipo = no.tipo if hasattr(no, 'tipo') else 'N/A'
                valor = str(no.valor) if hasattr(no, 'valor') else 'N/A'
                
                # Trunca valores muito longos
                if len(valor) > 30:
                    valor = valor[:27] + "..."
                
                f.write(f"{nome:<20} {tipo:<15} {valor:<30}\n")
        
        f.write("\n" + "="*100 + "\n\n")


def salvar_erros(erro, arquivo_nome, arquivo_saida):
    """Salva erros de compilação no arquivo erros.txt."""
    with open(arquivo_saida, 'a', encoding='utf-8') as f:
        f.write("="*100 + "\n")
        f.write(f"ERRO DE COMPILAÇÃO - {arquivo_nome}\n")
        f.write(f"Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write("="*100 + "\n\n")
        f.write(f"{erro}\n")
        f.write("\n" + "="*100 + "\n\n")


def transpilar_codigo(ast, arquivo_nome, pasta_transpiled):
    """
    Transpila a AST para JavaScript e salva na pasta transpiled.
    Retorna True se bem-sucedido, False caso contrário.
    """
    gerador_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'compilador', 'gerador-codigo')
    original_path = sys.path.copy()
    
    if gerador_dir not in sys.path:
        sys.path.insert(0, gerador_dir)
    
    try:
        from GeradorCodigo import GeradorCodigo
        
        # Gera código JavaScript
        gerador = GeradorCodigo(ast)
        codigo_js = gerador.gerar()
        
        # Define o nome do arquivo de saída
        nome_base = os.path.splitext(arquivo_nome)[0]
        arquivo_js = os.path.join(pasta_transpiled, f"{nome_base}.js")
        
        # Salva o código JavaScript
        with open(arquivo_js, 'w', encoding='utf-8') as f:
            f.write(codigo_js)
        
        sys.path = original_path
        return True
        
    except Exception as e:
        sys.path = original_path
        print(f"    ⚠ Erro ao transpilar: {e}")
        return False


def main():
    """Processa todos os exemplos e gera logs de execução."""
    base_dir = os.path.dirname(os.path.abspath(__file__))
    logs_dir = os.path.join(base_dir, 'logs_execucao')
    transpiled_dir = os.path.join(base_dir, 'transpiled')
    
    # Cria diretórios se não existirem
    os.makedirs(logs_dir, exist_ok=True)
    os.makedirs(transpiled_dir, exist_ok=True)
    
    # Arquivos de saída
    arquivo_tokens = os.path.join(logs_dir, 'tokens.txt')
    arquivo_arvore = os.path.join(logs_dir, 'arvore_sintatica.txt')
    arquivo_tabela = os.path.join(logs_dir, 'notabela.txt')
    arquivo_erros = os.path.join(logs_dir, 'erros.txt')
    
    # Limpa arquivos anteriores
    for arquivo in [arquivo_tokens, arquivo_arvore, arquivo_tabela, arquivo_erros]:
        if os.path.exists(arquivo):
            os.remove(arquivo)
    
    # Lista de exemplos para processar (corretos e com erros)
    exemplos = [
        # Exemplos corretos
        'exemplo1_menor_tres.to',
        'exemplo2_pa.to',
        'exemplo3_contem_digito.to',
        'exemplo4_entrada_while.to',
        'exemplo7_divisao_por_um.to',
        'exemplo15_operador_nao.to',
        'exemplo16_exemplo_sessao.to',
        
        # Erros sintáticos
        'exemplo1_menor_tres_erro.to',
        'exemplo2_pa_erro.to',
        'exemplo3_contem_digito_erro.to',
        
        # Erros semânticos - Requisito (a): Declarações
        'exemplo6_erro_semantico_variaveis.to',  # Variável não declarada
        'exemplo8_erro_declaracao_duplicada.to',  # Declaração duplicada
        
        # Erros semânticos - Requisito (b): Variáveis não inicializadas
        'exemplo9_erro_variavel_nao_inicializada.to',  # Uso de variável não inicializada
        
        # Erros semânticos - Requisito (c): Tipos e coerência
        'exemplo5_erro_semantico_tipo.to',               # Tipos incompatíveis (múltiplos erros)
        'exemplo10_erro_tipos_incompativeis_aritmetica.to',  # Operação aritmética com tipos incompatíveis
        'exemplo11_erro_tipos_incompativeis_logica.to',      # Operação lógica com tipos incompatíveis
        'exemplo12_erro_atribuicao_tipo_incompativel.to',    # Atribuição de tipo incompatível
        'exemplo13_erro_comparacao_tipos_diferentes.to',     # Comparação de tipos diferentes
        
        # Erros semânticos - Requisito (d): Divisão por zero
        'exemplo14_erro_divisao_zero_expressao.to',    # Divisão por zero em expressão
        'exemplo15_erro_repita_menor_zero.to',         # Repita com valor menor que zero
    ]
    
    print("="*100)
    print("PROCESSAMENTO DE EXEMPLOS - LINGUAGEM TOYA")
    print(f"Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*100)
    print()
    
    resultados = {'sucesso': 0, 'erro': 0, 'transpilados': 0}
    
    # Processa cada exemplo
    for arquivo_nome in exemplos:
        caminho = os.path.join(base_dir, arquivo_nome)
        
        if not os.path.exists(caminho):
            print(f"✗ Arquivo não encontrado: {arquivo_nome}")
            resultados['erro'] += 1
            continue
        
        print(f"Processando: {arquivo_nome}")
        
        # Processa o arquivo
        tokens, ast, tabela, erro = processar_arquivo(caminho)
        
        if erro:
            print(f"  ✗ {erro}")
            salvar_erros(erro, arquivo_nome, arquivo_erros)
            resultados['erro'] += 1
        else:
            print(f"  ✓ Análise concluída com sucesso!")
            print(f"    - Tokens: {len(tokens) if tokens else 0}")
            print(f"    - Símbolos na tabela: {len(tabela) if tabela else 0}")
            
            # Salva os resultados
            if tokens:
                salvar_tokens(tokens, arquivo_nome, arquivo_tokens)
            if ast:
                salvar_arvore(ast, arquivo_nome, arquivo_arvore)
            if tabela:
                salvar_tabela_simbolos(tabela, arquivo_nome, arquivo_tabela)
            
            # Transpila para JavaScript
            if ast:
                if transpilar_codigo(ast, arquivo_nome, transpiled_dir):
                    print(f"    ✓ Transpilado para JavaScript")
                    resultados['transpilados'] += 1
            
            resultados['sucesso'] += 1
        
        print()
    
    # Resumo final
    print("="*100)
    print("RESUMO DO PROCESSAMENTO")
    print("="*100)
    print(f"  ✓ Processados com sucesso: {resultados['sucesso']}")
    print(f"  ✓ Transpilados para JavaScript: {resultados['transpilados']}")
    print(f"  ✗ Erros encontrados: {resultados['erro']}")
    print(f"  Total de arquivos: {resultados['sucesso'] + resultados['erro']}")
    print()
    print(f"Logs salvos em: {logs_dir}")
    print(f"  - Tokens: tokens.txt")
    print(f"  - Árvore Sintática: arvore_sintatica.txt")
    print(f"  - Tabelas de Símbolos: notabela.txt")
    if resultados['erro'] > 0:
        print(f"  - Erros: erros.txt")
    if resultados['transpilados'] > 0:
        print()
        print(f"Arquivos JavaScript salvos em: {transpiled_dir}")
    print("="*100)


if __name__ == "__main__":
    main()
