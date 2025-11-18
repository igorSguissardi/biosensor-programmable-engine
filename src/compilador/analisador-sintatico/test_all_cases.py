import sys
import os
from datetime import datetime
import importlib.util


def load_module(module_name, file_path):
    """Carrega um módulo Python de um caminho específico."""
    spec = importlib.util.spec_from_file_location(module_name, file_path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[module_name] = module
    spec.loader.exec_module(module)
    return module


# Configuração dos módulos
current_dir = os.path.dirname(os.path.abspath(__file__))
lexico_dir = os.path.join(current_dir, '..', 'analisador-lexico')

# Carrega módulos do léxico
sys.modules['ClassesAuxiliares'] = load_module('LexClasses', 
    os.path.join(lexico_dir, 'ClassesAuxiliares.py'))
AnalisadorLexico = load_module('AnalisadorLexico', 
    os.path.join(lexico_dir, 'AnalisadorLexico.py')).AnalisadorLexico
LexException = sys.modules['ClassesAuxiliares'].LexicalException

# Carrega módulos do sintático
sys.modules['ClassesAuxiliares'] = load_module('SyntaxClasses', 
    os.path.join(current_dir, 'ClassesAuxiliares.py'))
AnalisadorSintatico = load_module('AnalisadorSintatico', 
    os.path.join(current_dir, 'AnalisadorSintatico.py')).AnalisadorSintatico
SyntaxException = sys.modules['ClassesAuxiliares'].SyntaxException


class TestRunner:
    """Executa e valida testes do analisador sintático."""
    
    def __init__(self, test_cases_dir, output_dir):
        self.test_cases_dir = test_cases_dir
        self.output_dir = output_dir
        self.results = []
        os.makedirs(self.output_dir, exist_ok=True)
    
    def log(self, message, file=None):
        """Registra mensagem no console e opcionalmente em arquivo."""
        print(message)
        if file:
            file.write(message + "\n")
    
    def run_test(self, test_file):
        """Executa um caso de teste individual."""
        test_name = os.path.splitext(test_file)[0]
        input_path = os.path.join(self.test_cases_dir, test_file)
        log_file = os.path.join(self.output_dir, f"{test_name}_log.txt")
        
        result = {
            'test_name': test_name,
            'input_file': test_file,
            'success': False,
            'lexical_error': None,
            'syntax_error': None,
            'tokens_count': 0,
            'ast_generated': False
        }
        
        print(f"\n{'='*80}\nTestando: {test_file}\n{'='*80}")
        
        try:
            with open(input_path, 'r', encoding='utf-8') as f:
                codigo = f.read()
            
            with open(log_file, 'w', encoding='utf-8') as log:
                # Cabeçalho
                self.log(f"Teste: {test_name}", log)
                self.log(f"Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", log)
                self.log(f"Arquivo: {test_file}", log)
                self.log(f"{'-'*80}\n\nCÓDIGO FONTE:\n{codigo}\n{'-'*80}", log)
                
                # Fase 1: Análise Léxica
                self.log("\n[FASE 1] ANÁLISE LÉXICA\n" + "-"*80, log)
                try:
                    tokens = AnalisadorLexico(codigo).getTokens()
                    result['tokens_count'] = len(tokens)
                    self.log(f"✓ Análise léxica concluída com sucesso!\n✓ Total de tokens gerados: {len(tokens)}", log)
                    for i, token in enumerate(tokens, 1):
                        self.log(f"  Token {i:3d}: {token}", log)
                except LexException as e:
                    result['lexical_error'] = str(e)
                    self.log(f"\n✗ ERRO LÉXICO: {e}", log)
                    print(f"✗ Erro léxico: {e}")
                    return result
                
                # Fase 2: Análise Sintática
                self.log(f"\n{'-'*80}\n[FASE 2] ANÁLISE SINTÁTICA\n{'-'*80}", log)
                try:
                    ast = AnalisadorSintatico(tokens).programa()
                    result['success'] = result['ast_generated'] = True
                    self.log(f"✓ Análise sintática concluída com sucesso!\n\n✓ Árvore sintática gerada com sucesso!\n\nÁRVORE SINTÁTICA:\n", log)
                    self.log(ast.toString() if hasattr(ast, 'toString') else repr(ast), log)
                except SyntaxException as e:
                    result['syntax_error'] = str(e)
                    self.log(f"\n✗ ERRO SINTÁTICO: {e}", log)
                    print(f"✗ Erro sintático: {e}")
                    return result
                
                # Resumo
                self.log(f"\n{'-'*80}\nRESUMO DO TESTE\n{'-'*80}", log)
                self.log(f"Status: {'✓ SUCESSO' if result['success'] else '✗ FALHA'}", log)
                self.log(f"Tokens gerados: {result['tokens_count']}", log)
                self.log(f"AST gerada: {'Sim' if result['ast_generated'] else 'Não'}", log)
                
        except FileNotFoundError:
            result['lexical_error'] = f"Arquivo não encontrado: {input_path}"
            print(f"✗ {result['lexical_error']}")
        except Exception as e:
            result['syntax_error'] = f"Erro inesperado: {type(e).__name__}: {str(e)}"
            print(f"✗ {result['syntax_error']}")
            try:
                with open(log_file, 'a', encoding='utf-8') as log:
                    self.log(f"\n✗ ERRO INESPERADO: {result['syntax_error']}", log)
            except:
                pass
        
        return result
    
    def run_all_tests(self):
        """Executa todos os testes da pasta test-case."""
        test_files = sorted([f for f in os.listdir(self.test_cases_dir) if f.endswith('.to')])
        
        if not test_files:
            print(f"Nenhum arquivo .to encontrado em: {self.test_cases_dir}")
            return
        
        print(f"\n{'='*80}\nINICIANDO BATERIA DE TESTES DO ANALISADOR SINTÁTICO\n{'='*80}")
        print(f"Pasta de testes: {self.test_cases_dir}")
        print(f"Pasta de saída: {self.output_dir}")
        print(f"Total de testes: {len(test_files)}")
        
        for test_file in test_files:
            self.results.append(self.run_test(test_file))
        
        self.generate_report()
    
    def generate_report(self):
        """Gera relatório consolidado de todos os testes."""
        report_file = os.path.join(self.output_dir, "relatorio_testes.txt")
        successes = [r for r in self.results if r['success']]
        failures = [r for r in self.results if not r['success']]
        
        print(f"\n{'='*80}\nRELATÓRIO FINAL DE TESTES\n{'='*80}")
        
        with open(report_file, 'w', encoding='utf-8') as f:
            header = f"""RELATÓRIO DE TESTES - ANALISADOR SINTÁTICO
                    {'='*80}
                    Data/Hora: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
                    Total de testes: {len(self.results)}
                    Sucessos: {len(successes)}
                    Falhas: {len(failures)}
                    Taxa de sucesso: {len(successes)/len(self.results)*100:.1f}%
                    {'='*80}
                    """
                    
            print(header)
            f.write(header + "\n")
            
            if successes:
                section = f"\nTESTES BEM-SUCEDIDOS ({len(successes)}):\n{'-'*80}"
                print(section)
                f.write(section + "\n")
                for r in successes:
                    line = f"✓ {r['test_name']:<50} ({r['tokens_count']} tokens)"
                    print(line)
                    f.write(line + "\n")
            
            if failures:
                section = f"\nTESTES COM FALHA ({len(failures)}):\n{'-'*80}"
                print(section)
                f.write(section + "\n")
                for r in failures:
                    error = r['lexical_error'] or r['syntax_error']
                    print(f"✗ {r['test_name']:<50}")
                    f.write(f"✗ {r['test_name']:<50}\n")
                    print(f"  Erro: {error}")
                    f.write(f"  Erro: {error}\n")
            
            stats = f"""
                    {'='*80}
                    ESTATÍSTICAS:
                    {'-'*80}
                    Total de tokens processados: {sum(r['tokens_count'] for r in self.results)}
                    ASTs geradas: {len([r for r in self.results if r['ast_generated']])}
                    Erros léxicos: {len([r for r in self.results if r['lexical_error']])}
                    Erros sintáticos: {len([r for r in self.results if r['syntax_error']])}
                    {'='*80}

                    Relatório salvo em: {report_file}
                    """
                    
            print(stats)
            f.write(stats)


def main():
    """Configura e executa os testes."""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    test_cases_dir = os.path.normpath(os.path.join(current_dir, '..', 'test-case'))
    output_dir = os.path.normpath(os.path.join(current_dir, 'test-output'))
    
    if not os.path.exists(test_cases_dir):
        print(f"Erro: Pasta de testes não encontrada: {test_cases_dir}")
        sys.exit(1)
    
    TestRunner(test_cases_dir, output_dir).run_all_tests()


if __name__ == "__main__":
    main()
