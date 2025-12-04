# Documentação do Compilador TOYA

![Toya Logo](./assets/logoToya.png)

Este documento descreve a arquitetura interna do compilador da linguagem **TOYA**, incluindo os analisadores léxico e sintático implementados em Python, o fluxo de compilação, testes e instruções para estender o código.

**Vídeo do Compilador:**
[Link do Vídeo](https://drive.google.com/file/u/1/d/1PCwqavGhNv1oBoc2dCaH_sIB5_lXJrcX/view?usp=sharing)

---

## 1. Visão Geral da Arquitetura

O compilador TOYA está organizado em módulos independentes que trabalham sequencialmente para transformar código-fonte `.to` em uma estrutura executável.

### 1.1 Estrutura de Diretórios

```
src/compilador/
├── analisador-lexico/
│   ├── AnalisadorLexico.py          # Tokenizador
│   ├── ClassesAuxiliares.py         # Token, LexicalException
│   └── test_all_cases.py            # Testes do léxico
│
├── analisador-sintatico/
│   ├── AnalisadorSintatico.py       # Parser (análise sintática)
│   ├── ClassesAuxiliares.py         # NoFolha, NoInterno, SyntaxException
│   └── test_all_cases.py            # Testes do sintático
│
└── api/
    └── main.py                       # API FastAPI para compilação

testes/
├── exemplo1_menor_tres.to            # Programa correto 1
├── exemplo3_contem_digito.to         # Programa correto 2
├── exemplo1_menor_tres_erro.to       # Programa com erro sintático 1
├── exemplo3_contem_digito_erro.to    # Programa com erro sintático 2
├── 04_string_nao_fechada_errado.to   # Programa com erro léxico 1
├── 05_numero_mal_formatado_errado.to # Programa com erro léxico 2
├── 06_caractere_invalido_errado.to   # Programa com erro léxico 3
└── logs_execucao/
    ├── tokens.txt                    # Saída dos tokens
    ├── arvore_sintatica.txt          # Saída das ASTs
    └── erros.txt                     # Saída dos erros
```

### 1.2 Pipeline de Compilação

O compilador TOYA segue um pipeline clássico de 3 fases:

```
┌─────────────────┐
│  Código .to     │
│  (fonte)        │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│  FASE 1: Analisador Léxico      │
│  - Remove comentários           │
│  - Tokeniza caractere a caracter│
│  - Gera lista de Tokens         │
└────────┬────────────────────────┘
         │
         ▼
    [Token List]
         │
         ▼
┌─────────────────────────────────┐
│  FASE 2: Analisador Sintático   │
│  - Valida gramática             │
│  - Constrói AST                 │
│  - Reporta erros sintáticos     │
└────────┬────────────────────────┘
         │
         ▼
    [AST - Árvore Sintática]
         │
         ▼
┌─────────────────────────────────┐
│  FASE 3: Analisador Semântico   │
│  (A SER IMPLEMENTADO)           │
│  - Validação de tipos           │
│  - Escopo de variáveis          │
│  - Verificação de funções       │
└────────┬────────────────────────┘
         │
         ▼
    [Código Validado]
```

### 1.3 Componentes Principais

| Componente                          | Arquivo                           | Responsabilidade                                    |
| :---------------------------------- | :-------------------------------- | :-------------------------------------------------- |
| **Token**                           | `ClassesAuxiliares.py`            | Representa um token (tipo, valor, linha)            |
| **LexicalException**                | `ClassesAuxiliares.py`            | Exceção léxica com linha, coluna, arquivo           |
| **AnalisadorLexico**                | `AnalisadorLexico.py`             | Tokenização do código-fonte                         |
| **NoFolha**                         | `ClassesAuxiliares.py`            | Nó terminal da AST (literais, identificadores)      |
| **NoInterno**                       | `ClassesAuxiliares.py`            | Nó não-terminal da AST (estruturas gramaticais)     |
| **SyntaxException**                 | `ClassesAuxiliares.py`            | Exceção sintática com linha e token                 |
| **AnalisadorSintatico**             | `AnalisadorSintatico.py`          | Análise sintática e construção da AST               |
| **API FastAPI**                     | `api/main.py`                     | Interface HTTP para compilação                      |

---

## 2. Analisador Léxico

O analisador léxico (ou scanner) é responsável pela primeira fase da compilação: transformar o código-fonte em uma sequência de tokens.

### 2.1 Localização

```
src/compilador/analisador-lexico/AnalisadorLexico.py
```

### 2.2 Funcionamento Interno

O processo de análise léxica ocorre em **4 etapas principais**:

#### **Etapa 1: Remoção de Comentários**

A função `removeComentarios()` processa:

* **Comentários de linha**: `// comentário` → substituído por `\n`
* **Comentários de bloco**: `/* comentário */` → removido, preservando quebras de linha internas

Isso garante que a contagem de linhas usada nos erros permaneça correta.

**Exemplo:**
```python
def removeComentarios(self):
    codigo = self.codigoFonte
    # Remove /* ... */
    codigo = re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), codigo, flags=re.DOTALL)
    # Remove // ...
    codigo = re.sub(r'//.*', '', codigo)
    return codigo
```

#### **Etapa 2: Percurso Caractere a Caractere**

O método `getTokens()` percorre o código inteiro mantendo:

* **Posição global** do caractere
* **Número da linha** atual
* **Coluna atual** na linha
* **Início da linha** para calcular coluna real

Cada categoria de token é reconhecida em blocos distintos.

#### **Etapa 3: Reconhecimento de Tokens**

##### **a) Strings**

Aceita aspas simples ou duplas:

* `"texto"` → `T_STRING_LITERAL`
* `'texto'` → `T_STRING_LITERAL`

**Erros tratados:**
* String não fechada antes do fim do arquivo

##### **b) Números**

Suporta inteiros e decimais:

* `123` → `T_INT_LITERAL`
* `1.23` → `T_FLOAT_LITERAL`

**Erros tratados:**
* Múltiplos pontos decimais: `123.45.67`
* Float que termina em ponto: `123.`

##### **c) Identificadores e Palavras-chave**

Reconhecimento automático de:

* **Estrutura**: `INICIA_SESSAO`, `FINALIZA_SESSAO`
* **Controle de fluxo**: `se`, `senao`, `repita`, `retorna`
* **Tipos**: `numero`, `texto`, `logico`, `dedo`
* **Funções nativas**: `mostrar`, `conectar_luva`, `criar_exercicio`, etc.
* **Operadores lógicos**: `E`, `OU`
* **Literais especiais**: `verdadeiro`, `falso`, `polegar`, `indicador`, `medio`, `anelar`, `minimo`

> Se não for palavra reservada → vira `T_IDENTIFICADOR`.

##### **d) Operadores**

**Aritméticos:**
* `+`, `-` → `OP_SUM`
* `*`, `/`, `//`, `%` → `OP_MULT`

**Relacionais:**
* `==` → `IGUAL`
* `!=` → `DIFERENTE`
* `>` → `MAIOR`
* `<` → `MENOR`
* `<=` → `MENOR_IGUAL`
* `>=` → `MAIOR_IGUAL`


**Lógicos:**
* `E` → `OP_MULT` (conjunção tem alta precedência)
* `ou` → `OP_SUM` (disjunção tem baixa precedência)

**Atribuição:**
* `=` → `RECEBA`

**Delimitadores:**
* `(` → `ABRE_PARENTESES`
* `)` → `FECHA_PARENTESES`
* `{` → `ABRE_CHAVES`
* `}` → `FECHA_CHAVES`
* `,` → `VIRGULA`

##### **e) Token Final**

O último token é sempre:

```python
Token(tipo="T_EOF", valor="EOF", linha=<linha_final>)
```

#### **Etapa 4: Gestão de Erros Léxicos**

Quando encontra um símbolo inválido (ex.: `@`, `&&`, `ß`, `&`, `` ` ``), ou strings/números malformados, lança:

```python
LexicalException(
    message="Descrição do erro",
    linha=<num>,
    coluna=<num>,
    arquivo=<nome>,
    caractere=<caractere>
)
```

**Exemplo de mensagem:**
```
Arquivo '06_caractere_invalido_errado.to' - linha 7 - coluna 19 - caractere '@':
Caractere '@' não é válido na linguagem
```

### 2.3 Classe Token

```python
class Token:
    def __init__(self, tipo, valor, linha):
        self.tipo = tipo      # Ex: "TIPO_NUMERO", "T_IDENTIFICADOR", "OP_SUM"
        self.valor = valor    # Ex: "numero", "contador", "+"
        self.linha = linha    # Número da linha onde foi encontrado
```

### 2.4 Exemplo de Saída

**Código de entrada:**
```to
INICIA_SESSAO "Exemplo" {
    numero a = 10
}
```

**Tokens gerados:**
```
Token(tipo="INICIA_SESSAO", valor="INICIA_SESSAO", linha=1)
Token(tipo="T_STRING_LITERAL", valor='"Exemplo"', linha=1)
Token(tipo="ABRE_CHAVES", valor="{", linha=1)
Token(tipo="TIPO_NUMERO", valor="numero", linha=2)
Token(tipo="T_IDENTIFICADOR", valor="a", linha=2)
Token(tipo="RECEBA", valor="=", linha=2)
Token(tipo="T_INT_LITERAL", valor="10", linha=2)
Token(tipo="FECHA_CHAVES", valor="}", linha=3)
Token(tipo="T_EOF", valor="EOF", linha=3)
```

---

## 3. Analisador Sintático

O analisador sintático (ou parser) valida a estrutura gramatical do programa e constrói a Árvore Sintática Abstrata (AST).

### 3.1 Localização

```
src/compilador/analisador-sintatico/AnalisadorSintatico.py
```

### 3.2 Funcionamento Interno

O parser implementa um **analisador sintático descendente recursivo**, onde cada função corresponde a uma regra de produção da gramática TOYA.

#### **Métodos Auxiliares**

##### **a) `__init__(listaTokens)`**

Inicializa o parser com:
* Lista de tokens do analisador léxico
* Posição inicial (`-1`)
* Token corrente (`None`)

```python
def __init__(self, listaTokens):
    self.tokens = listaTokens
    self.tokenCorrente = None
    self.posicao = -1
    self.proximoToken()
```

##### **b) `proximoToken()`**

Avança para o próximo token da lista e atualiza `tokenCorrente`.

```python
def proximoToken(self):
    if self.posicao <= len(self.tokens)-2:
        self.posicao += 1
        self.tokenCorrente = self.tokens[self.posicao]
```

##### **c) `comparar(tipoEsperado)`**

Verifica se o token atual corresponde ao tipo esperado:
* **Sucesso**: avança para o próximo token e retorna o token validado
* **Falha**: lança `SyntaxException`

```python
def comparar(self, tipoEsperado):
    tokenRetorno = self.tokenCorrente
    if self.tokenCorrente.tipo == tipoEsperado.upper():
        self.proximoToken()
    else:
        self.lancarErro(tipoEsperado)
    return tokenRetorno
```

##### **d) `lancarErro(tipoEsperado)`**

Gera mensagens de erro sintático detalhadas com linha e tipo esperado vs encontrado.

```python
def lancarErro(self, tipoEsperado=None):
    if tipoEsperado:
        mensagem = f'Token inesperado "{self.tokenCorrente.tipo}" na linha {self.tokenCorrente.linha}, tipo esperado: "{tipoEsperado}"'
    else:
        mensagem = f'Token inesperado "{self.tokenCorrente.tipo}" na linha {self.tokenCorrente.linha}'

    raise SyntaxException(
        message=mensagem,
        linha=self.tokenCorrente.linha,
        token=self.tokenCorrente.valor
    )
```

#### **Métodos da Gramática**

Cada método implementa uma regra de produção da gramática TOYA:

##### **a) `programa()`**

Ponto de entrada da análise sintática.

```python
def programa(self):
    """
    <programa> ::= <sessao>
    """
    return self.sessao()
```

##### **b) `sessao()`**

Valida estrutura obrigatória `INICIA_SESSAO ... FINALIZA_SESSAO`.

```python
def sessao(self):
    """
    <sessao> ::= INICIA_SESSAO T_STRING_LITERAL ABRE_CHAVES <statement_list> FECHA_CHAVES FINALIZA_SESSAO
    """
    self.comparar("INICIA_SESSAO")
    token_nome_sessao = self.comparar("T_STRING_LITERAL")
    self.comparar("ABRE_CHAVES")
    statement_list = self.statementList()
    self.comparar("FECHA_CHAVES")
    self.comparar("FINALIZA_SESSAO")

    return NoInterno(
        op="sessao",
        nome=NoFolha(op="T_STRING_LITERAL", valor=token_nome_sessao.valor, linha=token_nome_sessao.linha),
        statementList=statement_list
    )
```

##### **c) `statementList()`**

Processa lista de instruções (pode ser vazia).

```python
def statementList(self):
    """
    <statement_list> ::= <statement> <statement_list> | ε
    """
    if self.tokenCorrente.tipo in ["FECHA_CHAVES", "FINALIZA_SESSAO", "T_EOF"]:
        return None

    statement = self.statement()
    statement_list_tail = self.statementList()

    return NoInterno(op="statementList", statement=statement, prox=statement_list_tail)
```

##### **d) `statement()`**

Identifica tipo de instrução e delega para método específico.

```python
def statement(self):
    """
    <statement> ::= <variable_declaration>
                  | <assignment_statement>
                  | <if_statement>
                  | <repeat_statement>
                  | <return_statement>
                  | <function_call_statement>
    """
    # Decisão baseada no token corrente
    if self.tokenCorrente.tipo in ["TIPO_NUMERO", "TIPO_TEXTO", "TIPO_LOGICO", "TIPO_DEDO"]:
        return self.variableDeclaration()
    elif self.tokenCorrente.tipo == "T_IDENTIFICADOR":
        return self.assignmentStatement()
    elif self.tokenCorrente.tipo == "SE":
        return self.ifStatement()
    elif self.tokenCorrente.tipo == "REPITA":
        return self.repeatStatement()
    elif self.tokenCorrente.tipo == "RETORNA":
        return self.returnStatement()
    elif self.tokenCorrente.tipo.startswith("FUNC_"):
        return self.functionCallStatement()
    else:
        self.lancarErro()
```

##### **e) `variableDeclaration()`**

Processa declarações de variáveis com tipo explícito.

```python
def variableDeclaration(self):
    """
    <variable_declaration> ::= <type> T_IDENTIFICADOR RECEBA <expression>
    """
    tipo = self.type()
    id_token = self.comparar("T_IDENTIFICADOR")
    self.comparar("RECEBA")
    expressao = self.expression()

    return NoInterno(
        op="variableDeclaration",
        tipo=tipo,
        id=NoFolha(op="T_IDENTIFICADOR", valor=id_token.valor, linha=id_token.linha),
        expressao=expressao
    )
```

##### **f) `ifStatement()`**

Constrói estruturas condicionais (`se` / `senao`).

```python
def ifStatement(self):
    """
    <if_statement> ::= SE ABRE_PARENTESES <expression> FECHA_PARENTESES
                       ABRE_CHAVES <statement_list> FECHA_CHAVES [<else_part>]
    """
    self.comparar("SE")
    self.comparar("ABRE_PARENTESES")
    condicao = self.expression()
    self.comparar("FECHA_PARENTESES")
    self.comparar("ABRE_CHAVES")
    corpo = self.statementList()
    self.comparar("FECHA_CHAVES")

    else_part = None
    if self.tokenCorrente.tipo == "SENAO":
        else_part = self.elsePart()

    return NoInterno(
        op="ifStatement",
        condicao=condicao,
        corpo=corpo,
        elsePart=else_part
    )
```

##### **g) `repeatStatement()`**

Valida estruturas de repetição.

```python
def repeatStatement(self):
    """
    <repeat_statement> ::= REPITA ABRE_PARENTESES <expression> FECHA_PARENTESES
                           ABRE_CHAVES <statement_list> FECHA_CHAVES
    """
    self.comparar("REPITA")
    self.comparar("ABRE_PARENTESES")
    condicao = self.expression()
    self.comparar("FECHA_PARENTESES")
    self.comparar("ABRE_CHAVES")
    corpo = self.statementList()
    self.comparar("FECHA_CHAVES")

    return NoInterno(
        op="repeatStatement",
        condicao=condicao,
        corpo=corpo
    )
```

##### **h) `expression()`**

Processa expressões aritméticas, relacionais e lógicas respeitando precedência de operadores.

```python
def expression(self):
    """
    <expression> ::= <sum_expression>

    Precedência (da menor para maior):
    1. Relacionais: ==, !=, >, <
    2. Soma/Subtração/OU: +, -, ou
    3. Multiplicação/Divisão/E: *, /, //, %, E
    4. Unário: -x, +x
    5. Primário: literais, identificadores, chamadas de função, (expressão)
    """
    return self.sumExpression()
```

##### **i) `coreFunction()`**

Valida chamadas de funções nativas (`mostrar`, `esperar`, etc.).

```python
def coreFunction(self):
    """
    <core_function> ::= FUNC_MOSTRAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                      | FUNC_ESPERAR ABRE_PARENTESES <expression> FECHA_PARENTESES
    """
    func_token = self.tokenCorrente
    if func_token.tipo in ["FUNC_MOSTRAR", "FUNC_ESPERAR"]:
        self.proximoToken()
        self.comparar("ABRE_PARENTESES")
        arg = self.expression()
        self.comparar("FECHA_PARENTESES")

        return NoInterno(
            op="coreFunction",
            funcao=NoFolha(op=func_token.tipo, valor=func_token.valor, linha=func_token.linha),
            argumentos=arg
        )
```

### 3.3 Estrutura da AST

A AST é composta por dois tipos de nós:

#### **NoFolha** (Nó Terminal)

Representa tokens terminais (literais, identificadores).

```python
class NoFolha:
    def __init__(self, op, valor, linha):
        self.op = op          # Tipo do token (ex: "T_INT_LITERAL")
        self.valor = valor    # Valor (ex: "10")
        self.linha = linha    # Linha de origem
```

#### **NoInterno** (Nó Não-Terminal)

Representa estruturas da gramática (expressões, statements).

```python
class NoInterno:
    def __init__(self, op, **kwargs):
        self.op = op          # Tipo da operação (ex: "sessao", "ifStatement")
        # Atributos dinâmicos baseados na estrutura
        for key, value in kwargs.items():
            setattr(self, key, value)
```

#### **Exemplo de AST**

**Código:**
```to
INICIA_SESSAO "Exemplo" {
    numero a = 10
    se (a > 5) {
        mostrar "Maior que 5"
    }
}
```

**AST gerada:**
```
NoInterno(op="sessao",
  nome=NoFolha(op="T_STRING_LITERAL", valor='"Exemplo"', linha=1),
  statementList=
    NoInterno(op="statementList",
      statement=
        NoInterno(op="variableDeclaration",
          tipo=NoFolha(op="TIPO_NUMERO", ...),
          id=NoFolha(op="T_IDENTIFICADOR", valor="a", ...),
          expressao=NoFolha(op="T_INT_LITERAL", valor="10", ...)
        ),
      prox=
        NoInterno(op="statementList",
          statement=
            NoInterno(op="ifStatement",
              condicao=
                NoInterno(op="relationalExpression",
                  esquerda=NoFolha(op="T_IDENTIFICADOR", valor="a", ...),
                  operador=NoFolha(op="MAIOR", valor=">", ...),
                  direita=NoFolha(op="T_INT_LITERAL", valor="5", ...)
                ),
              corpo=
                NoInterno(op="statementList",
                  statement=
                    NoInterno(op="coreFunction",
                      funcao=NoFolha(op="FUNC_MOSTRAR", ...),
                      argumentos=NoFolha(op="T_STRING_LITERAL", valor='"Maior que 5"', ...)
                    ),
                  prox=None
                ),
              elsePart=None
            ),
          prox=None
        )
    )
)
```

---

## 4. Fluxo de Compilação

### 4.1 Uso Básico

```python
from analisador_lexico.AnalisadorLexico import AnalisadorLexico
from analisador_sintatico.AnalisadorSintatico import AnalisadorSintatico

# 1. Ler código-fonte
with open("programa.to", "r") as f:
    codigo = f.read()

# 2. Análise Léxica
try:
    lexico = AnalisadorLexico(codigo, "programa.to")
    tokens = lexico.getTokens()
except LexicalException as e:
    print(f"Erro léxico: {e}")
    exit(1)

# 3. Análise Sintática
try:
    sintatico = AnalisadorSintatico(tokens)
    ast = sintatico.programa()
except SyntaxException as e:
    print(f"Erro sintático: {e}")
    exit(1)

# 4. AST pronta para fase semântica (a ser implementada)
print("Compilação bem-sucedida!")
```

### 4.2 Tratamento de Erros

#### **Erros Léxicos**

```python
class LexicalException(Exception):
    def __init__(self, message, linha, coluna, arquivo, caractere):
        self.message = message
        self.linha = linha
        self.coluna = coluna
        self.arquivo = arquivo
        self.caractere = caractere
        super().__init__(self.message)
```

**Exemplo de erro:**
```
Arquivo 'teste.to' - linha 5 - coluna 12 - caractere '@':
Caractere '@' não é válido na linguagem
```

#### **Erros Sintáticos**

```python
class SyntaxException(Exception):
    def __init__(self, message, linha, token):
        self.message = message
        self.linha = linha
        self.token = token
        super().__init__(self.message)
```

**Exemplo de erro:**
```
Token inesperado "ABRE_CHAVES" na linha 14, tipo esperado: "FECHA_PARENTESES"
```

---

## 5. Execução e Testes

### 5.1 Execução Local (CLI)

#### **Testar apenas o Analisador Léxico:**

```bash
cd src/compilador/analisador-lexico
python3 test_all_cases.py
```

O script:
* Processa **todos os `.to`** em `/testes`
* Gera logs em `/testes/logs/*.log`
* Imprime saída no terminal

#### **Testar Léxico + Sintático:**

```bash
cd testes
python3 processar_exemplos.py
```

Gera três arquivos consolidados:
1. `logs_execucao/tokens.txt` - Todos os tokens
2. `logs_execucao/arvore_sintatica.txt` - ASTs dos programas corretos
3. `logs_execucao/erros.txt` - Erros encontrados

### 5.2 Execução via API FastAPI

```bash
cd src/compilador/api
uvicorn main:app --reload
```

**Endpoint: POST /analyze**

Recebe código `.to` e retorna:
* **Sucesso**: lista de tokens + AST
* **Erro**: estrutura JSON com detalhes do erro

**Exemplo de requisição:**
```json
POST http://localhost:8000/analyze
Content-Type: application/json

{
  "code": "INICIA_SESSAO \"Teste\" {\n  numero x = 10\n} FINALIZA_SESSAO"
}
```

**Exemplo de resposta (sucesso):**
```json
{
  "status": "success",
  "tokens": [...],
  "ast": {...}
}
```

**Exemplo de resposta (erro):**
```json
{
  "status": "error",
  "error_type": "SyntaxException",
  "message": "Token inesperado 'ABRE_CHAVES' na linha 2, tipo esperado: 'FECHA_PARENTESES'",
  "linha": 2,
  "token": "{"
}
```

### 5.3 Casos de Teste Oficiais

A pasta `/testes` contém programas TOYA para validação:

#### **Programas Corretos**

| Arquivo                         | Objetivo                                                                 |
| :------------------------------ | :----------------------------------------------------------------------- |
| `exemplo1_menor_tres.to`        | Testa declarações, condicionais (`se`) e atribuições                     |
| `exemplo3_contem_digito.to`     | Testa operadores lógicos, estruturas aninhadas, tipos múltiplos          |
| `01_sessao_simples_correto.to`  | Sessão mínima com `mostrar`                                              |
| `02_exercicio_ex1_correto.to`   | Exercício com vírgulas (testa `VIRGULA`)                                 |
| `03_modo_livre_correto.to`      | Exercício manual com operador `E`                                        |

#### **Programas com Erros**

| Arquivo                              | Tipo de Erro         | Descrição                                       |
| :----------------------------------- | :------------------- | :---------------------------------------------- |
| `exemplo1_menor_tres_erro.to`        | Sintático            | Falta fechar chave do bloco `se`                |
| `exemplo3_contem_digito_erro.to`     | Sintático            | Falta fechar parêntese em `repita`              |
| `04_string_nao_fechada_errado.to`    | Léxico               | String sem aspas de fechamento                  |
| `05_numero_mal_formatado_errado.to`  | Léxico               | Float com múltiplos pontos (`123.45.67`)        |
| `06_caractere_invalido_errado.to`    | Léxico               | Caractere proibido `@`                          |

Esses casos cobrem:
* Sessões simples
* Criação e execução de exercícios
* Leitura de força
* Operadores lógicos e relacionais
* Vírgulas em funções variádicas
* Strings malformadas
* Números inválidos
* Caracteres proibidos
* Erros de delimitadores (`{`, `}`, `(`, `)`)

---

## 6. Como Estender o Compilador

Esta seção explica como adicionar novas funcionalidades ao compilador TOYA.

### 6.1 Adicionar Novo Token

#### **Passo 1: Atualizar `documentacao-linguagem.md`**

Adicione o novo lexema e token correspondente na Seção 3 (Tabela de Tokens).

**Exemplo:** Adicionar operador `>=` (maior ou igual)

| Categoria    | Lexema | Token Correspondente |
| :----------- | :----- | :------------------- |
| *Relacional* | `>=`   | `MAIOR_IGUAL`        |

#### **Passo 2: Modificar `AnalisadorLexico.py`**

Adicione lógica de reconhecimento no método `getTokens()`:

```python
# No bloco de operadores relacionais
elif char == '>':
    if posicao + 1 < len(codigo) and codigo[posicao + 1] == '=':
        tokens.append(Token("MAIOR_IGUAL", ">=", linha))
        posicao += 2  # Pula 2 caracteres
    else:
        tokens.append(Token("MAIOR", ">", linha))
        posicao += 1
```

#### **Passo 3: Atualizar Gramática (se necessário)**

Se o novo token requer nova regra gramatical, atualize `documentacao-linguagem.md` Seção 6:

```
<relational_operator> ::= IGUAL
                        | DIFERENTE
                        | MAIOR
                        | MAIOR_IGUAL    # NOVO
                        | MENOR
                        | MENOR_IGUAL    # NOVO
```

#### **Passo 4: Modificar `AnalisadorSintatico.py`**

Adicione o token nos métodos relevantes:

```python
def relationalOperator(self):
    if self.tokenCorrente.tipo in ["IGUAL", "DIFERENTE", "MAIOR", "MAIOR_IGUAL", "MENOR", "MENOR_IGUAL"]:
        op = self.tokenCorrente
        self.proximoToken()
        return NoFolha(op=op.tipo, valor=op.valor, linha=op.linha)
    else:
        self.lancarErro("operador relacional")
```

### 6.2 Adicionar Nova Estrutura de Controle

**Exemplo:** Adicionar estrutura `enquanto` (while)

#### **Passo 1: Definir palavra-chave**

**`documentacao-linguagem.md` - Seção 3.1:**

| Categoria               | Lexema    | Token Correspondente |
| :---------------------- | :-------- | :------------------- |
| *Estrutura de controle* | `enquanto` | `ENQUANTO`           |

#### **Passo 2: Adicionar ao léxico**

**`AnalisadorLexico.py`:**

```python
# No dicionário de palavras-chave
palavras_chave = {
    "INICIA_SESSAO": "INICIA_SESSAO",
    "FINALIZA_SESSAO": "FINALIZA_SESSAO",
    "se": "SE",
    "senao": "SENAO",
    "repita": "REPITA",
    "enquanto": "ENQUANTO",  # NOVO
    "retorna": "RETORNA",
    # ...
}
```

#### **Passo 3: Atualizar gramática**

**`documentacao-linguagem.md` - Seção 6:**

```
<statement> ::= <variable_declaration>
              | <assignment_statement>
              | <if_statement>
              | <repeat_statement>
              | <while_statement>        # NOVO
              | <return_statement>
              | <function_call_statement>

<while_statement> ::= ENQUANTO ABRE_PARENTESES <expression> FECHA_PARENTESES
                      ABRE_CHAVES <statement_list> FECHA_CHAVES
```

#### **Passo 4: Implementar no parser**

**`AnalisadorSintatico.py`:**

```python
def statement(self):
    # Adicionar na decisão
    if self.tokenCorrente.tipo == "ENQUANTO":
        return self.whileStatement()
    # ... resto do código

def whileStatement(self):
    """
    <while_statement> ::= ENQUANTO ABRE_PARENTESES <expression> FECHA_PARENTESES
                          ABRE_CHAVES <statement_list> FECHA_CHAVES
    """
    self.comparar("ENQUANTO")
    self.comparar("ABRE_PARENTESES")
    condicao = self.expression()
    self.comparar("FECHA_PARENTESES")
    self.comparar("ABRE_CHAVES")
    corpo = self.statementList()
    self.comparar("FECHA_CHAVES")

    return NoInterno(
        op="whileStatement",
        condicao=condicao,
        corpo=corpo
    )
```

### 6.3 Adicionar Nova Função Nativa

**Exemplo:** Adicionar função `parar_luva()`

#### **Passo 1: Documentar função**

**`documentacao-linguagem.md` - Seção 4.2:**

| Função       | Assinatura                  | Descrição                           |
| :----------- | :-------------------------- | :---------------------------------- |
| `parar_luva` | `parar_luva()` <br> *Retorno:* — | Desconecta a luva da sessão atual. |

#### **Passo 2: Adicionar token**

**`documentacao-linguagem.md` - Seção 3.3:**

| Categoria       | Lexema       | Token Correspondente |
| :-------------- | :----------- | :------------------- |
| *Sessão / Luva* | `parar_luva` | `FUNC_PARAR_LUVA`    |

#### **Passo 3: Adicionar ao léxico**

**`AnalisadorLexico.py`:**

```python
palavras_chave = {
    # ...
    "parar_luva": "FUNC_PARAR_LUVA",  # NOVO
    # ...
}
```

#### **Passo 4: Atualizar gramática**

**`documentacao-linguagem.md` - Seção 6:**

```
<session_function> ::= FUNC_CONECTAR_LUVA ABRE_PARENTESES FECHA_PARENTESES
                     | FUNC_ADICIONAR_LUVA ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                     | FUNC_CALIBRAR_LUVA ABRE_PARENTESES FECHA_PARENTESES
                     | FUNC_PARAR_LUVA ABRE_PARENTESES FECHA_PARENTESES    # NOVO
```

#### **Passo 5: Implementar no parser**

**`AnalisadorSintatico.py`:**

```python
def sessionFunction(self):
    func_token = self.tokenCorrente
    if func_token.tipo == "FUNC_CONECTAR_LUVA":
        # ... código existente
    elif func_token.tipo == "FUNC_PARAR_LUVA":  # NOVO
        self.proximoToken()
        self.comparar("ABRE_PARENTESES")
        self.comparar("FECHA_PARENTESES")
        return NoInterno(
            op="sessionFunction",
            funcao=NoFolha(op=func_token.tipo, valor=func_token.valor, linha=func_token.linha),
            argumentos=None
        )
```

### 6.4 Adicionar Validação Semântica (Futuro)

Quando o analisador semântico for implementado, ele deve:

1. **Verificar tipos**
   - Garantir que operações aritméticas usam `numero`
   - Validar que condicionais usam `logico`

2. **Validar escopo de variáveis**
   - Verificar se variável foi declarada antes do uso
   - Detectar redeclarações no mesmo escopo

3. **Validar chamadas de função**
   - Verificar número e tipo de argumentos
   - Validar retorno de funções

**Estrutura sugerida:**

```python
class AnalisadorSemantico:
    def __init__(self, ast):
        self.ast = ast
        self.tabela_simbolos = {}  # {nome_var: tipo}
        self.erros = []

    def analisar(self):
        self.visitarSessao(self.ast)
        if self.erros:
            raise SemanticException(self.erros)

    def visitarVariableDeclaration(self, node):
        nome = node.id.valor
        tipo = node.tipo.valor

        # Verificar redeclaração
        if nome in self.tabela_simbolos:
            self.erros.append(f"Variável '{nome}' já foi declarada")

        # Adicionar à tabela de símbolos
        self.tabela_simbolos[nome] = tipo

        # Validar tipo da expressão de inicialização
        tipo_expr = self.inferirTipo(node.expressao)
        if tipo_expr != tipo:
            self.erros.append(f"Tipo incompatível na declaração de '{nome}'")
```

---

## 7. Referências

* **Documentação da Linguagem:** `artefatos/documentacao-linguagem.md`
* **Código-fonte do Léxico:** `src/compilador/analisador-lexico/AnalisadorLexico.py`
* **Código-fonte do Sintático:** `src/compilador/analisador-sintatico/AnalisadorSintatico.py`
* **Testes:** `testes/` e `testes/logs_execucao/`
* **Vídeo demonstrativo:** [Link do Vídeo](https://drive.google.com/file/u/1/d/1PCwqavGhNv1oBoc2dCaH_sIB5_lXJrcX/view?usp=sharing)

---