"""
Módulo de Análise Semântica - Linguagem TOYA
=============================================

Este módulo é o ponto de entrada principal para o analisador semântico da linguagem TOYA.
A implementação real está localizada em compilador/analisador-semantico/AnalisadorSemantico.py

Uso:
    from semantic import AnalisadorSemantico, processar_arquivo

    # Opção 1: Usar função auxiliar (recomendado)
    resultado = processar_arquivo("arquivo.to")
    # resultado contém: tokens, ast, tabela_simbolos

    # Opção 2: Usar classes diretamente
    from parser import processar_arquivo as parse_arquivo
    ast = parse_arquivo("arquivo.to")
    analisador = AnalisadorSemantico(ast)
    analisador.analisar()
    tabela = analisador.getTabela()
"""

import sys
import os


def processar_arquivo(caminho_arquivo):
    """
    Processa um arquivo de código-fonte TOYA e realiza a análise semântica completa.

    Args:
        caminho_arquivo (str): Caminho para o arquivo .to

    Returns:
        dict: Dicionário contendo:
            - tokens: Lista de tokens gerados pelo lexer
            - ast: Árvore sintática abstrata (AST)
            - tabela_simbolos: Tabela de símbolos da análise semântica

    Raises:
        SemanticException: Se houver erro semântico no código
        SyntaxException: Se houver erro sintático no código
        Exception: Se houver erro léxico no código
        FileNotFoundError: Se o arquivo não for encontrado
    """
    # Guarda o sys.path original
    original_path = sys.path.copy()
    
    # =========================================================================
    # Fase 1: Análise Léxica
    # =========================================================================
    lexico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-lexico')
    sys.path = [lexico_dir] + [p for p in sys.path if 'analisador-sintatico' not in p and 'analisador-semantico' not in p]
    
    try:
        from AnalisadorLexico import AnalisadorLexico
        
        with open(caminho_arquivo, 'r', encoding='utf-8') as f:
            codigo = f.read()

        lexer = AnalisadorLexico(codigo, nomeArquivo=caminho_arquivo)
        tokens = lexer.getTokens()
        
        # Remove o ClassesAuxiliares do léxico do cache de módulos
        if 'ClassesAuxiliares' in sys.modules:
            del sys.modules['ClassesAuxiliares']
        
        # =========================================================================
        # Fase 2: Análise Sintática
        # =========================================================================
        sys.path = original_path
        sintatico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-sintatico')
        if sintatico_dir not in sys.path:
            sys.path.insert(0, sintatico_dir)
        
        from AnalisadorSintatico import AnalisadorSintatico

        parser = AnalisadorSintatico(tokens)
        ast = parser.programa()
        
        # Remove o ClassesAuxiliares do sintático do cache de módulos
        if 'ClassesAuxiliares' in sys.modules:
            del sys.modules['ClassesAuxiliares']
        
        # =========================================================================
        # Fase 3: Análise Semântica
        # =========================================================================
        semantico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-semantico')
        if semantico_dir not in sys.path:
            sys.path.insert(0, semantico_dir)
        
        from AnalisadorSemantico import AnalisadorSemantico
        
        analisador = AnalisadorSemantico(ast)
        analisador.analisar()
        tabela_simbolos = analisador.getTabela()
        
        return {
            'tokens': tokens,
            'ast': ast,
            'tabela_simbolos': tabela_simbolos
        }
        
    except Exception as e:
        # Restaura sys.path em caso de erro
        sys.path = original_path
        raise


def analisar_ast(ast):
    """
    Realiza a análise semântica em uma AST já gerada.

    Args:
        ast: Árvore sintática abstrata (NoInterno)

    Returns:
        dict: Tabela de símbolos gerada pela análise

    Raises:
        SemanticException: Se houver erro semântico
    """
    original_path = sys.path.copy()
    
    try:
        semantico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-semantico')
        if semantico_dir not in sys.path:
            sys.path.insert(0, semantico_dir)
        
        from AnalisadorSemantico import AnalisadorSemantico
        
        analisador = AnalisadorSemantico(ast)
        analisador.analisar()
        return analisador.getTabela()
        
    finally:
        sys.path = original_path


# Exporta as classes para uso externo (importação tardia)
def __getattr__(name):
    """Lazy loading das classes do analisador semântico"""
    if name in ['AnalisadorSemantico', 'NoTabela', 'SemanticException']:
        semantico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-semantico')
        if semantico_dir not in sys.path:
            sys.path.insert(0, semantico_dir)
        
        if name == 'AnalisadorSemantico':
            from AnalisadorSemantico import AnalisadorSemantico
            return AnalisadorSemantico
        else:
            from ClassesAuxiliares import NoTabela, SemanticException
            return {'NoTabela': NoTabela, 'SemanticException': SemanticException}[name]
    
    raise AttributeError(f"module '{__name__}' has no attribute '{name}'")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python semantic.py <arquivo.to>")
        sys.exit(1)

    arquivo = sys.argv[1]

    try:
        resultado = processar_arquivo(arquivo)
        
        print("=" * 80)
        print("ANÁLISE SEMÂNTICA - LINGUAGEM TOYA")
        print("=" * 80)
        
        # Exibe informações sobre os tokens
        print(f"\n📝 Tokens gerados: {len(resultado['tokens'])}")
        
        # Exibe a tabela de símbolos
        print("\n📊 Tabela de Símbolos:")
        print("-" * 40)
        tabela = resultado['tabela_simbolos']
        if tabela:
            for nome, no in tabela.items():
                print(f"  {nome}: tipo={no.tipo}, valor={no.valor}")
        else:
            print("  (vazia)")
        
        # Exibe a AST
        print("\n🌳 Árvore Sintática (AST):")
        print("-" * 40)
        ast = resultado['ast']
        if hasattr(ast, 'toString'):
            print(ast.toString())
        else:
            print(repr(ast))
        
        print("\n✅ Análise semântica concluída com sucesso!")
            
    except Exception as e:
        # Trata diferentes tipos de exceção
        exception_name = type(e).__name__
        if 'Semantic' in exception_name:
            print(f"❌ ERRO SEMÂNTICO: {e}")
        elif 'Syntax' in exception_name:
            print(f"❌ ERRO SINTÁTICO: {e}")
        elif 'Lexical' in exception_name:
            print(f"❌ ERRO LÉXICO: {e}")
        else:
            print(f"❌ ERRO: {e}")
        sys.exit(1)
