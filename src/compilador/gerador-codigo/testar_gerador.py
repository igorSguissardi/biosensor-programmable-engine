#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script de teste para o Gerador de Código TOYA
"""

import sys
import os
import importlib.util
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LEXICO_DIR = os.path.join(BASE_DIR, '..', 'analisador-lexico')
SINTATICO_DIR = os.path.join(BASE_DIR, '..', 'analisador-sintatico')
SEMANTICO_DIR = os.path.join(BASE_DIR, '..', 'analisador-semantico')
LOGS_DIR = os.path.join(BASE_DIR, '..', '..', '..', 'testes', 'logs_execucao')

def carregar_modulo(nome, caminho):
    spec = importlib.util.spec_from_file_location(nome, caminho)
    modulo = importlib.util.module_from_spec(spec)
    sys.modules[nome] = modulo  # Register before executing
    spec.loader.exec_module(modulo)
    return modulo

# Load auxiliary modules and register them
mod_lexico_aux = carregar_modulo(
    "ClassesAuxiliaresLexico",
    os.path.join(LEXICO_DIR, "ClassesAuxiliares.py")
)

mod_sintatico_aux = carregar_modulo(
    "ClassesAuxiliaresSintatico",
    os.path.join(SINTATICO_DIR, "ClassesAuxiliares.py")
)

mod_semantico_aux = carregar_modulo(
    "ClassesAuxiliaresSemantico",
    os.path.join(SEMANTICO_DIR, "ClassesAuxiliares.py")
)

# Register as "ClassesAuxiliares" in the context of each directory
# This allows each analyzer to import from the correct ClassesAuxiliares
sys.modules['ClassesAuxiliares'] = mod_lexico_aux

# Load analyzers
AnalisadorLexico = carregar_modulo(
    "AnalisadorLexico",
    os.path.join(LEXICO_DIR, "AnalisadorLexico.py")
).AnalisadorLexico

# Switch to sintatico auxiliary classes
sys.modules['ClassesAuxiliares'] = mod_sintatico_aux

AnalisadorSintatico = carregar_modulo(
    "AnalisadorSintatico",
    os.path.join(SINTATICO_DIR, "AnalisadorSintatico.py")
).AnalisadorSintatico

# Switch to semantico auxiliary classes
sys.modules['ClassesAuxiliares'] = mod_semantico_aux

AnalisadorSemantico = carregar_modulo(
    "AnalisadorSemantico",
    os.path.join(SEMANTICO_DIR, "AnalisadorSemantico.py")
).AnalisadorSemantico

# Extract classes we need
LexicalException = mod_lexico_aux.LexicalException
Token = mod_lexico_aux.Token

SyntaxException = mod_sintatico_aux.SyntaxException
NoInterno = mod_sintatico_aux.NoInterno
NoFolha = mod_sintatico_aux.NoFolha

SemanticException = mod_semantico_aux.SemanticException
NoTabela = mod_semantico_aux.NoTabela

from GeradorCodigo import GeradorCodigo


def compilar_arquivo(caminho_arquivo):
    """
    Compila um arquivo TOYA e gera o código JavaScript
    """
    print(f"\n{'='*80}")
    print(f"Compilando: {caminho_arquivo}")
    print(f"{'='*80}\n")
    
    try:
        # 1. Lê o arquivo
        with open(caminho_arquivo, 'r', encoding='utf-8') as f:
            codigo = f.read()
        
        # 2. Análise Léxica
        print("\n🔍 Executando análise léxica...")
        lexico = AnalisadorLexico(codigo, caminho_arquivo)
        tokens = lexico.getTokens()
        print(f"✅ {len(tokens)} tokens gerados")

        # Log Tokens
        os.makedirs(LOGS_DIR, exist_ok=True)
        with open(os.path.join(LOGS_DIR, 'tokens.txt'), 'a', encoding='utf-8') as f:
            f.write('='*100 + '\n')
            f.write(f'TOKENS GERADOS PELO ANALISADOR LÉXICO - {os.path.basename(caminho_arquivo)}\n')
            f.write(f'Data/Hora: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}\n')
            f.write('='*100 + '\n\n')
            for i, token in enumerate(tokens):
                f.write(f'Token {i+1:>3}: {token}\n')
            f.write('\n' + '='*100 + '\n')
            f.write(f'Total de tokens: {len(tokens)}\n')
            f.write('='*100 + '\n\n')
        
        # 3. Análise Sintática
        print("\n🔍 Executando análise sintática...")
        sintatico = AnalisadorSintatico(tokens)
        arvore = sintatico.programa()
        print("✅ Árvore sintática criada")

        # Log AST
        with open(os.path.join(LOGS_DIR, 'arvore_sintatica.txt'), 'a', encoding='utf-8') as f:
            f.write('='*100 + '\n')
            f.write(f'ÁRVORE SINTÁTICA ABSTRATA (AST) - {os.path.basename(caminho_arquivo)}\n')
            f.write(f'Data/Hora: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}\n')
            f.write('='*100 + '\n\n')
            f.write(arvore.toString())
            f.write('\n\n' + '='*100 + '\n')
            f.write('FIM DA ÁRVORE SINTÁTICA\n')
            f.write('='*100 + '\n\n')
        
        # 4. Análise Semântica
        print("\n🔍 Executando análise semântica...")
        semantico = AnalisadorSemantico(arvore)
        semantico.analisar()
        print("✅ Análise semântica concluída")

        # Log Symbol Table
        with open(os.path.join(LOGS_DIR, 'notabela.txt'), 'a', encoding='utf-8') as f:
            f.write('='*100 + '\n')
            f.write(f'TABELA DE SÍMBOLOS - {os.path.basename(caminho_arquivo)}\n')
            f.write(f'Data/Hora: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}\n')
            f.write('='*100 + '\n\n')
            f.write(f'Total de símbolos: {len(semantico.tabela)}\n\n')
            f.write(f'{"Identificador":<20} {"Tipo":<15} {"Valor":<30}\n')
            f.write('-'*100 + '\n')
            for id_nome, no_tabela in sorted(semantico.tabela.items()):
                valor_str = str(no_tabela.valor)
                if len(valor_str) > 30:
                    valor_str = valor_str[:27] + "..."
                f.write(f'{id_nome:<20} {no_tabela.tipo:<15} {valor_str:<30}\n')
            f.write('\n' + '='*100 + '\n\n')
        
        # 5. Geração de Código
        print("\n🔍 Gerando código JavaScript...")
        gerador = GeradorCodigo(arvore)
        codigo_js = gerador.gerar()
        print("✅ Código JavaScript gerado")
        
        
        # 7. Salva o arquivo JavaScript em uma pasta transpiled no mesmo diretório do arquivo de entrada
        dir_entrada = os.path.dirname(caminho_arquivo)
        nome_arquivo = os.path.splitext(os.path.basename(caminho_arquivo))[0]
        dir_saida = os.path.join(dir_entrada, 'transpiled')
        os.makedirs(dir_saida, exist_ok=True)
        caminho_saida = os.path.join(dir_saida, f"{nome_arquivo}.js")
        with open(caminho_saida, 'w', encoding='utf-8') as f:
            f.write(codigo_js)
        
        print(f"\n✅ Arquivo salvo em: {caminho_saida}")
        
        return True
        
    except Exception as e:
        print(f"\n❌ ERRO: {str(e)}")
        
        # Log Error
        os.makedirs(LOGS_DIR, exist_ok=True)
        with open(os.path.join(LOGS_DIR, 'erros.txt'), 'a', encoding='utf-8') as f:
            f.write('='*100 + '\n')
            f.write(f'ERRO DE COMPILAÇÃO - {os.path.basename(caminho_arquivo)}\n')
            f.write(f'Data/Hora: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}\n')
            f.write('='*100 + '\n\n')
            f.write(f'{str(e)}\n\n')
            f.write('='*100 + '\n\n')
            
        return False


def main():
    """
    Função principal
    """
    # Diretório de testes
    dir_testes = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'testes')
    
    # Listar arquivos de teste no diretório
    arquivos_teste = [f for f in os.listdir(dir_testes) if f.endswith('.to')]
    
    # Limpar logs antigos
    os.makedirs(LOGS_DIR, exist_ok=True)
    for log_file in ['tokens.txt', 'arvore_sintatica.txt', 'notabela.txt', 'erros.txt']:
        open(os.path.join(LOGS_DIR, log_file), 'w').close()
    
    sucessos = 0
    falhas = 0
    
    for arquivo in arquivos_teste:
        caminho = os.path.join(dir_testes, arquivo)
        
        if os.path.exists(caminho):
            error_expected = arquivo.__contains__("erro")
            try:
                sucesso = compilar_arquivo(caminho)
                if sucesso and not error_expected:
                    print(f"\n✅ Teste passou conforme esperado: {arquivo}")
                    sucessos += 1
                elif not sucesso and error_expected:
                    print(f"\n✅ Teste de erro passou conforme esperado: {arquivo}")
                    sucessos += 1
                else:
                    print(f"\n❌ Teste falhou: {arquivo}")
                    falhas += 1
            except Exception as e:
                print(f"\n❌ Exceção durante o teste: {arquivo} - {str(e)}")
                falhas += 1
        else:
            print(f"\n⚠️  Arquivo não encontrado: {caminho}")
    
    print("\n" + "="*80)
    print("RESUMO DA COMPILAÇÃO")
    print("="*80)
    print(f"✅ Sucessos: {sucessos}")
    print(f"❌ Falhas: {falhas}")
    print(f"📊 Total: {sucessos + falhas}")
    print("="*80)


if __name__ == "__main__":
    main()
