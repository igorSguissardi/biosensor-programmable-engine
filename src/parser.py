"""
Módulo de Análise Sintática - Linguagem TOYA
=============================================

Este módulo é o ponto de entrada principal para o analisador sintático da linguagem TOYA.
A implementação real está localizada em compilador/analisador-sintatico/AnalisadorSintatico.py

Uso:
    from parser import AnalisadorSintatico, processar_arquivo

    # Opção 1: Usar função auxiliar
    ast = processar_arquivo("arquivo.to")

    # Opção 2: Usar classes diretamente
    from lexer import AnalisadorLexico

    codigo = '''
    INICIA_SESSAO "Exemplo" {
        mostrar "Hello, World!"
    } FINALIZA_SESSAO
    '''

    lexer = AnalisadorLexico(codigo)
    tokens = lexer.getTokens()
    parser = AnalisadorSintatico(tokens)
    ast = parser.programa()
"""

import sys
import os


# Função auxiliar para processar um arquivo .to
def processar_arquivo(caminho_arquivo):
    """
    Processa um arquivo de código-fonte TOYA e retorna a árvore sintática.

    Args:
        caminho_arquivo (str): Caminho para o arquivo .to

    Returns:
        NoInterno: Árvore sintática abstrata (AST)

    Raises:
        SyntaxException: Se houver erro sintático no código
        Exception: Se houver erro léxico no código
        FileNotFoundError: Se o arquivo não for encontrado
    """
    # Guarda o sys.path original
    original_path = sys.path.copy()
    
    # Adiciona apenas o léxico ao path primeiro (para importar AnalisadorLexico com seu ClassesAuxiliares)
    lexico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-lexico')
    sys.path = [lexico_dir] + [p for p in sys.path if 'analisador-sintatico' not in p]
    
    try:
        from AnalisadorLexico import AnalisadorLexico
        
        with open(caminho_arquivo, 'r', encoding='utf-8') as f:
            codigo = f.read()

        # Fase 1: Análise Léxica
        lexer = AnalisadorLexico(codigo, nomeArquivo=caminho_arquivo)
        tokens = lexer.getTokens()
        
        # Remove o ClassesAuxiliares do léxico do cache de módulos
        if 'ClassesAuxiliares' in sys.modules:
            del sys.modules['ClassesAuxiliares']
        
        # Restaura o sys.path e adiciona sintático
        sys.path = original_path
        sintatico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-sintatico')
        if sintatico_dir not in sys.path:
            sys.path.insert(0, sintatico_dir)
        
        from AnalisadorSintatico import AnalisadorSintatico

        # Fase 2: Análise Sintática
        parser = AnalisadorSintatico(tokens)
        ast = parser.programa()
        
        # Mantém o sintático no path para toString() funcionar
        return ast
    except Exception as e:
        # Restaura sys.path em caso de erro
        sys.path = original_path
        raise


# Exporta as classes para uso externo (importação tardia)
def __getattr__(name):
    """Lazy loading das classes do analisador sintático"""
    if name in ['AnalisadorSintatico', 'NoFolha', 'NoInterno', 'SyntaxException']:
        sintatico_dir = os.path.join(os.path.dirname(__file__), 'compilador', 'analisador-sintatico')
        if sintatico_dir not in sys.path:
            sys.path.insert(0, sintatico_dir)
        
        if name == 'AnalisadorSintatico':
            from AnalisadorSintatico import AnalisadorSintatico
            return AnalisadorSintatico
        else:
            from ClassesAuxiliares import NoFolha, NoInterno, SyntaxException
            return {'NoFolha': NoFolha, 'NoInterno': NoInterno, 'SyntaxException': SyntaxException}[name]
    
    raise AttributeError(f"module '{__name__}' has no attribute '{name}'")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python parser.py <arquivo.to>")
        sys.exit(1)

    arquivo = sys.argv[1]

    try:
        ast = processar_arquivo(arquivo)
        
        # Imprime a árvore sintática
        if hasattr(ast, 'toString'):
            print(ast.toString())
        else:
            print(repr(ast))
            
    except Exception as e:
        # Trata diferentes tipos de exceção
        exception_name = type(e).__name__
        if 'Syntax' in exception_name:
            print(f"❌ ERRO SINTÁTICO: {e}")
        elif 'Lexical' in exception_name:
            print(f"❌ ERRO LÉXICO: {e}")
        else:
            print(f"❌ ERRO: {e}")
        sys.exit(1)
