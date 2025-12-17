# Testes do Compilador TOYA

Este diretório contém todos os arquivos de teste para validação do compilador TOYA, incluindo testes léxicos, sintáticos, semânticos e de geração de código.

---

## Estrutura de Diretórios

```
testes/
├── README.md                          # Esta documentação
├── processar_exemplos.py              # Script principal de testes
├── exemplo*.to                        # Arquivos de teste TOYA
├── pseudocodigos/                     # Testes iniciais (Python/TOYA)
├── transpiled/                        # Código JavaScript gerado
└── logs_execucao/                     # Logs de execução dos testes
    ├── tokens.txt                     # Tokens gerados (léxico)
    ├── arvore_sintatica.txt           # AST (sintático)
    ├── notabela.txt                   # Tabela de símbolos (semântico)
    └── erros.txt                      # Erros encontrados
```

---

## Como Rodar os Testes

### Execução Básica

**1. Processar todos os exemplos:**
```bash
cd testes
python processar_exemplos.py
```

**2. Processar arquivo específico:**
```bash
python processar_exemplos.py exemplo1_menor_tres.to
```

**3. Processar múltiplos arquivos:**
```bash
python processar_exemplos.py exemplo1_menor_tres.to exemplo2_pa.to
```

### O que o Script Faz

O `processar_exemplos.py` executa **4 fases** para cada arquivo `.to`:

#### **Fase 1: Análise Léxica**
- Tokeniza o código TOYA
- Identifica palavras-chave, operadores, literais e identificadores
- **Gera:** `logs_execucao/tokens.txt`
- **Erros possíveis:** String não fechada, caractere inválido, número mal formatado

#### **Fase 2: Análise Sintática**
- Constrói a AST (Abstract Syntax Tree)
- Valida estrutura gramatical (parênteses, chaves, ordem de tokens)
- **Gera:** `logs_execucao/arvore_sintatica.txt`
- **Erros possíveis:** Falta de parênteses, chaves desbalanceadas, estrutura inválida

#### **Fase 3: Análise Semântica**
- Valida tipos de dados e declarações
- Verifica escopo de variáveis
- **Gera:** `logs_execucao/notabela.txt` (tabela de símbolos)
- **Erros possíveis:** Tipo incompatível, variável não declarada, redeclaração

#### **Fase 4: Geração de Código**
- Transpila código TOYA válido para JavaScript ES6+
- **Gera:** `transpiled/exemplo_nome.js`
- Apenas executado se todas as fases anteriores forem bem-sucedidas

### Saída Esperada

**Exemplo de execução com sucesso:**
```
==========================================================
Processando: exemplo1_menor_tres.to
==========================================================

[✓] Análise Léxica: 45 tokens gerados
[✓] Análise Sintática: AST construída
[✓] Análise Semântica: 3 símbolos na tabela
[✓] Geração de Código: transpiled/exemplo1_menor_tres.js

STATUS: SUCESSO
```

**Exemplo de execução com erro:**
```
==========================================================
Processando: exemplo1_menor_tres_erro.to
==========================================================

[✓] Análise Léxica: 42 tokens gerados
[✗] Análise Sintática: ERRO
    Erro: Esperado FECHA_CHAVES, recebido SE na linha 12

STATUS: ERRO SINTÁTICO
```

---

## Categorias de Testes

### Testes de Sucesso (Casos Válidos)

| Arquivo | Descrição | Características Testadas |
|---------|-----------|-------------------------|
| `exemplo1_menor_tres.to` | Encontra o menor de 3 números | Condicionais, comparações, variáveis |
| `exemplo2_pa.to` | Calcula PA (Progressão Aritmética) | Loops `repita`, operações aritméticas |
| `exemplo3_contem_digito.to` | Verifica se string contém dígito | Loops `repita enquanto`, lógica booleana |
| `exemplo4_entrada_while.to` | Entrada com validação | `entrada()`, loops condicionais |
| `exemplo7_divisao_por_um.to` | Divisão válida | Operações aritméticas |
| `exemplo15_operador_nao.to` | Operador lógico `nao` | Negação lógica |
| `exemplo16_exemplo_sessao.to` | Sessão terapêutica completa | Funções nativas (luva, exercícios) |

### Testes de Erro (Casos Inválidos)

#### Erros Léxicos
| Arquivo | Erro Esperado |
|---------|---------------|
| `pseudocodigos/04_string_nao_fechada_errado.to` | String sem fechamento de aspas |
| `pseudocodigos/05_numero_mal_formatado_errado.to` | Número com formato inválido |
| `pseudocodigos/06_caractere_invalido_errado.to` | Caractere não reconhecido |

#### Erros Sintáticos
| Arquivo | Erro Esperado |
|---------|---------------|
| `exemplo1_menor_tres_erro.to` | Falta fechar chaves do `se` |
| `exemplo2_pa_erro.to` | Estrutura de repetição malformada |
| `exemplo3_contem_digito_erro.to` | Parênteses desbalanceados |

#### Erros Semânticos
| Arquivo | Erro Esperado |
|---------|---------------|
| `exemplo5_erro_semantico_tipo.to` | Atribuição de tipo incompatível |
| `exemplo6_erro_semantico_variaveis.to` | Uso de variável não declarada |
| `exemplo8_erro_declaracao_duplicada.to` | Redeclaração de variável |
| `exemplo9_erro_variavel_nao_inicializada.to` | Variável usada antes de inicialização |
| `exemplo10_erro_tipos_incompativeis_aritmetica.to` | Operação aritmética com tipos incompatíveis |
| `exemplo11_erro_tipos_incompativeis_logica.to` | Operação lógica com tipos errados |
| `exemplo12_erro_atribuicao_tipo_incompativel.to` | Atribuição de tipo incompatível |
| `exemplo13_erro_comparacao_tipos_diferentes.to` | Comparação entre tipos diferentes |
| `exemplo14_erro_divisao_zero_expressao.to` | Divisão por zero (literal) |
| `exemplo15_erro_repita_menor_zero.to` | `repita` com valor ≤ 0 |

---

## Análise de Logs

### `logs_execucao/tokens.txt`
Contém a lista de tokens gerados pelo analisador léxico.

**Exemplo:**
```
Token(tipo='INICIA_SESSAO', valor='INICIA_SESSAO', linha=1, coluna=1)
Token(tipo='T_STRING_LITERAL', valor='Exemplo 1', linha=1, coluna=16)
Token(tipo='ABRE_CHAVES', valor='{', linha=1, coluna=28)
Token(tipo='TIPO_NUMERO', valor='numero', linha=2, coluna=5)
...
```

### `logs_execucao/arvore_sintatica.txt`
Representa a AST em formato hierárquico.

**Exemplo:**
```
Sessao(
  nome='Exemplo 1',
  corpo=[
    DeclaracaoVariavel(tipo='numero', nome='a', valor=10),
    DeclaracaoVariavel(tipo='numero', nome='b', valor=5),
    Se(
      condicao=Comparacao(op='<', esq='b', dir='menor'),
      corpo=[Atribuicao(nome='menor', valor='b')]
    )
  ]
)
```

### `logs_execucao/notabela.txt`
Tabela de símbolos com variáveis declaradas e seus tipos.

**Exemplo:**
```
Símbolo: a       | Tipo: numero  | Linha: 2
Símbolo: b       | Tipo: numero  | Linha: 3
Símbolo: menor   | Tipo: numero  | Linha: 5
```

### `logs_execucao/erros.txt`
Erros encontrados durante as análises.

**Exemplo:**
```
[ERRO SEMÂNTICO] Linha 7: O identificador "idade" foi declarado anteriormente na linha 4
```
---

## Estatísticas de Testes

**Total de arquivos de teste:** ~26 arquivos `.to`

**Distribuição:**
- Casos válidos (transpilam): 7 arquivos
- Erros léxicos: 3 arquivos
- Erros sintáticos: 3 arquivos
- Erros semânticos: 11 arquivos