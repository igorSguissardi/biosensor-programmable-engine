# Documentação dos Analisadores Léxico e Sintático - Linguagem TOYA

## 1. Introdução

Este documento apresenta a análise dos testes realizados para os analisadores léxico e sintático da linguagem TOYA. Os testes foram desenvolvidos para validar tanto casos de sucesso quanto casos de erro, garantindo que o compilador consegue identificar corretamente programas válidos e reportar erros de forma clara e precisa.

---

## 2. Metodologia de Testes

### 2.1 Estrutura dos Testes

Foram desenvolvidos **8 casos de teste** divididos em duas categorias:

- **4 programas corretos**: Validam o funcionamento completo dos analisadores
- **4 programas com erros**: Testam a capacidade de detecção e reporte de erros sintáticos

### 2.2 Script de Processamento

O script `testes/processar_exemplos.py` automatiza a execução dos testes e gera três arquivos de log consolidados:

1. **testes/logs_execucao/tokens.txt**: Lista todos os tokens gerados para cada exemplo
2. **testes/logs_execucao/arvore_sintatica.txt**: Exibe as árvores sintáticas abstratas (AST) dos programas corretos
3. **testes/logs_execucao/erros.txt**: Registra os erros encontrados nos programas com falhas

---

## 3. Processo de Análise

### 3.1 Analisador Léxico

**Input**: Arquivo de código-fonte em linguagem TOYA (`.to`)

**Processo**:

O Analisador Léxico (`src/compilador/analisador-lexico/AnalisadorLexico.py`) é responsável pela primeira fase da compilação, transformando o código-fonte em uma sequência de tokens.

**Funções Principais**:

1. **`__init__(codigoFonte, nomeArquivo)`**

   - Inicializa o analisador com o código-fonte
   - Remove comentários antes da tokenização

2. **`removeComentarios()`**

   - Remove comentários de linha (`// ...`) e de bloco (`/* ... */`)
   - Preserva quebras de linha para manter numeração correta

3. **`getTokens()`**

   - Método principal que percorre o código caractere por caractere
   - Identifica e classifica tokens conforme a tabela de símbolos
   - Processa:
     - Palavras-chave (estrutura, controle, tipos)
     - Literais (strings, números, lógicos, dedos)
     - Operadores (aritméticos, relacionais, lógicos)
     - Delimitadores (chaves, parênteses, vírgulas)
     - Identificadores
   - Gera exceções `LexicalException` para erros léxicos

4. **`_get_erro_msg_detalhada(char, posicao)`**
   - Gera mensagens de erro descritivas para caracteres inválidos

**Output**: Lista de objetos `Token`, cada um contendo:

- **tipo**: Classificação do token (ex: `TIPO_NUMERO`, `T_IDENTIFICADOR`, `OP_SUM`)
- **valor**: Lexema original do código (ex: `"numero"`, `"contador"`, `"+"`)
- **linha**: Número da linha onde o token foi encontrado

**Exemplo de Saída**:

```
Token(tipo="INICIA_SESSAO", valor="INICIA_SESSAO", linha=1)
Token(tipo="T_STRING_LITERAL", valor='"Exemplo 1"', linha=1)
Token(tipo="ABRE_CHAVES", valor="{", linha=1)
Token(tipo="TIPO_NUMERO", valor="numero", linha=2)
Token(tipo="T_IDENTIFICADOR", valor="a", linha=2)
Token(tipo="RECEBA", valor="=", linha=2)
Token(tipo="T_INT_LITERAL", valor="10", linha=2)
...
```

---

### 3.2 Analisador Sintático

**Input**: Lista de tokens gerada pelo Analisador Léxico

**Processo**:

O Analisador Sintático (`src/compilador/analisador-sintatico/AnalisadorSintatico.py`) valida a estrutura gramatical do programa e constrói a Árvore Sintática Abstrata (AST).

**Funções Principais**:

1. **`__init__(listaTokens)`**

   - Inicializa o parser com a lista de tokens
   - Posiciona no primeiro token

2. **`proximoToken()`**

   - Avança para o próximo token da lista
   - Atualiza `tokenCorrente`

3. **`comparar(tipoEsperado)`**

   - Verifica se o token atual corresponde ao tipo esperado
   - Lança `SyntaxException` em caso de incompatibilidade
   - Retorna o token validado

4. **`lancarErro(tipoEsperado)`**

   - Gera mensagens de erro sintático detalhadas
   - Inclui linha e tipo esperado vs encontrado

5. **Métodos da Gramática** (implementam produções da gramática TOYA):
   - **`programa()`**: Ponto de entrada da análise
   - **`sessao()`**: Valida estrutura `INICIA_SESSAO ... FINALIZA_SESSAO`
   - **`statementList()`**: Processa lista de instruções
   - **`statement()`**: Identifica tipo de instrução (declaração, atribuição, controle)
   - **`variableDeclaration()`**: Processa declarações de variáveis
   - **`assignmentStatement()`**: Valida atribuições
   - **`ifStatement()`**: Constrói estruturas condicionais
   - **`repeatStatement()`**: Valida estruturas de repetição
   - **`expression()`**: Processa expressões aritméticas e lógicas
   - **`coreFunction()`**: Valida chamadas de funções nativas

**Output**: Árvore Sintática Abstrata (AST)

A AST é composta por dois tipos de nós:

- **`NoFolha`**: Representa tokens terminais (literais, identificadores)
- **`NoInterno`**: Representa estruturas da gramática (expressões, statements)

**Exemplo de Estrutura AST**:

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
      prox=...
    )
)
```

---

## 4. Operadores Relacionais (>= e <=)

Os operadores relacionais `>=` (maior ou igual) e `<=` (menor ou igual) foram implementados na linguagem TOYA para permitir comparações de valores com semântica equivalente à linguagem Python.

### 4.1 Implementação no Analisador Léxico

Os operadores são reconhecidos como símbolos de dois caracteres:

- **`>=`** → Token tipo `MAIOR_IGUAL`
- **`<=`** → Token tipo `MENOR_IGUAL`

Eles são processados na seção de **operadores de 2 caracteres** do método `getTokens()`, onde o analisador verifica sequências de dois caracteres contra a tabela de símbolos.

**Tabela de Símbolos (em `AnalisadorLexico.py`)**:

```python
'>=': 'MAIOR_IGUAL',
'<=': 'MENOR_IGUAL',
```

### 4.2 Implementação no Analisador Sintático

No analisador sintático, os operadores `>=` e `<=` são reconhecidos como **operadores relacionais** na gramática:

**Gramática**:

```
<relational_operator> ::= IGUAL | DIFERENTE | MAIOR | MENOR | MAIOR_IGUAL | MENOR_IGUAL
```

O método `relationalExpression()` valida expressões que utilizam operadores relacionais:

```python
def relationalExpression(self):
    left = self.unaryExpression()

    if self.tokenCorrente.tipo in ["IGUAL", "DIFERENTE", "MAIOR", "MENOR", "MAIOR_IGUAL", "MENOR_IGUAL"]:
        op_token = self.relationalOperator()
        right = self.unaryExpression()

        return NoInterno(
            op="binaryOp",
            operador=NoFolha(op=op_token.tipo, valor=op_token.valor, linha=op_token.linha),
            esquerda=left,
            direita=right
        )
    else:
        return left
```

O método `relationalOperator()` reconhece e retorna o token do operador:

```python
def relationalOperator(self):
    if self.tokenCorrente.tipo == "IGUAL":
        return self.comparar("IGUAL")
    elif self.tokenCorrente.tipo == "DIFERENTE":
        return self.comparar("DIFERENTE")
    elif self.tokenCorrente.tipo == "MAIOR_IGUAL":
        return self.comparar("MAIOR_IGUAL")
    elif self.tokenCorrente.tipo == "MENOR_IGUAL":
        return self.comparar("MENOR_IGUAL")
    elif self.tokenCorrente.tipo == "MAIOR":
        return self.comparar("MAIOR")
    else:
        return self.comparar("MENOR")
```

### 4.3 Exemplos de Uso

**Exemplo 1: Comparação Básica com `>=`**

```to
INICIA_SESSAO "Teste >= " {
    numero x = 10
    numero y = 5

    se (x >= y) {
        mostrar "x é maior ou igual a y"
    }
} FINALIZA_SESSAO
```

**Exemplo 2: Comparação Básica com `<=`**

```to
INICIA_SESSAO "Teste <=" {
    numero a = 3
    numero b = 7

    se (a <= b) {
        mostrar "a é menor ou igual a b"
    }
} FINALIZA_SESSAO
```

**Exemplo 3: Uso em Loops com `<=`**

```to
INICIA_SESSAO "Contagem com <=" {
    numero contador = 1
    numero limite = 5

    repita (contador <= limite) {
        mostrar contador
        contador = contador + 1
    }
} FINALIZA_SESSAO
```

---

## 5. Casos de Teste - Programas Corretos

### 5.1 Exemplo 1: Encontrar o Menor de Três Números

**Arquivo**: `testes/exemplo1_menor_tres.to`

**Objetivo**: Testar declaração de variáveis, estruturas condicionais (`se`) e atribuições.

**Código**:

```to
INICIA_SESSAO "Exemplo 1: Encontrar o menor entre três números" {
    mostrar "=== Encontrar o Menor de Três Números ==="
    mostrar "Digite o primeiro valor:"
    numero a = 10

    mostrar "Digite o segundo valor:"
    numero b = 5

    mostrar "Digite o terceiro valor:"
    numero c = 8

    numero menor = a

    se (b < menor) {
        menor = b
    }

    se (c < menor) {
        menor = c
    }

    mostrar "O menor valor é:"
    mostrar menor
} FINALIZA_SESSAO
```

**Análise Léxica**:

- Total de tokens gerados: **56 tokens**
- Tokens principais identificados:
  - Palavras-chave de estrutura: `INICIA_SESSAO`, `FINALIZA_SESSAO`, `SE`
  - Tipos: `TIPO_NUMERO`
  - Funções nativas: `FUNC_MOSTRAR`
  - Operadores relacionais: `MENOR` (`<`)
  - Delimitadores: `ABRE_CHAVES`, `FECHA_CHAVES`, `ABRE_PARENTESES`, `FECHA_PARENTESES`
  - Literais: `T_INT_LITERAL`, `T_STRING_LITERAL`, `T_IDENTIFICADOR`
  - Operador de atribuição: `RECEBA` (`=`)

**Análise Sintática**:

- **Árvore sintática gerada com sucesso**
- Estrutura da AST:
  - Raiz: `NoInterno(op="sessao")`
  - Contém 3 declarações de variáveis com inicialização
  - 2 estruturas condicionais (`ifStatement`) aninhadas
  - 5 chamadas de função `mostrar`
  - Validação correta da precedência de operadores
  - Estrutura de blocos bem delimitada

---

### 5.2 Exemplo 2: Verificar se Número Contém Dígito

**Arquivo**: `testes/exemplo3_contem_digito.to`

**Objetivo**: Testar operadores lógicos, estruturas condicionais aninhadas, múltiplos tipos de dados e operações matemáticas complexas.

**Código**:

```to
INICIA_SESSAO "Exemplo 3: Verificar se número contém dígito" {
    mostrar "=== Verificar Dígito em Número ==="
    mostrar "Digite o número x:"
    numero x = 12345

    mostrar "Digite o dígito y (0-9):"
    numero y = 3

    se (y < 0 ou y > 9) {
        mostrar "Erro: y deve ser um dígito entre 0 e 9"
        retorna
    }

    logico encontrado = falso
    numero x_abs = x

    se (x_abs < 0) {
        x_abs = 0 - x_abs
    }

    repita (x_abs > 0) {
        numero digito_atual = x_abs % 10

        se (digito_atual == y) {
            encontrado = verdadeiro
            x_abs = 0
        } senao {
            x_abs = x_abs / 10
        }
    }

    se (x == 0 E y == 0) {
        encontrado = verdadeiro
    }

    se (encontrado == verdadeiro) {
        mostrar "O número contém o dígito"
    } senao {
        mostrar "O número NÃO contém o dígito"
    }
} FINALIZA_SESSAO
```

**Análise Léxica**:

- Total de tokens gerados: **122 tokens**
- Tokens principais:
  - Tipo lógico: `TIPO_LOGICO` com literais `verdadeiro`/`falso`
  - Operadores lógicos: `OP_SUM` (para `ou`), `OP_MULT` (para `E`)
  - Operadores relacionais: `MENOR`, `MAIOR`, `IGUAL`, `DIFERENTE`
  - Operadores aritméticos: `OP_MULT` (`%`, `/`), `OP_SUM` (`-`)
  - Estruturas de controle: `SE`, `SENAO`, `REPITA`, `RETORNA`
  - 4 declarações de variáveis de tipos diferentes

**Análise Sintática**:

- **Árvore sintática gerada com sucesso**
- Estrutura da AST:
  - Raiz: `NoInterno(op="sessao")`
  - 4 declarações de variáveis (2 `numero`, 1 `logico`)
  - 5 estruturas condicionais, incluindo:
    - Condição com operador lógico `ou`
    - `ifStatement` com `elsePart` (se/senao)
    - Condição com operador lógico `E`
  - 1 estrutura `repeatStatement` com corpo complexo
  - 1 comando `returnStatement`
  - Expressões aritméticas: módulo (`%`), divisão (`/`), subtração unária
  - Expressões lógicas compostas validadas corretamente
  - Aninhamento profundo de estruturas validado

---

### 5.3 Exemplo 4: Operadores de Comparação (>= e <=)

**Arquivo**: `testes/exemplo4_operadores_comparacao.to`

**Objetivo**: Testar os operadores relacionais `>=` (maior ou igual) e `<=` (menor ou igual) em diferentes contextos, incluindo condicionais e loops.

**Código Resumido**:

```to
INICIA_SESSAO "Exemplo 4: Operadores de Comparação (>= e <=)" {
    mostrar "=== Teste dos Operadores >= e <= ==="

    numero x = 10
    numero y = 5
    numero z = 10

    se (x >= y) {
        mostrar "x >= y é verdadeiro (10 >= 5)"
    }

    se (x >= z) {
        mostrar "x >= z é verdadeiro (10 >= 10)"
    }

    numero a = 3
    numero b = 7
    numero c = 3

    se (a <= b) {
        mostrar "a <= b é verdadeiro (3 <= 7)"
    }

    se (a <= c) {
        mostrar "a <= c é verdadeiro (3 <= 3)"
    }

    numero contador = 1
    numero limite = 5

    repita (contador <= limite) {
        mostrar contador
        contador = contador + 1
    }

    mostrar "=== Teste Concluído ==="
} FINALIZA_SESSAO
```

**Análise Léxica**:

- Total de tokens gerados: **Aproximadamente 120+ tokens**
- Tokens principais identificados:
  - Operadores relacionais: `MAIOR_IGUAL` (`>=`), `MENOR_IGUAL` (`<=`), `MAIOR` (`>`), `MENOR` (`<`)
  - Estruturas de controle: `SE`, `REPITA`
  - Função nativa: `FUNC_MOSTRAR`
  - Delimitadores: `ABRE_CHAVES`, `FECHA_CHAVES`, `ABRE_PARENTESES`, `FECHA_PARENTESES`
  - Literais: `T_INT_LITERAL`, `T_STRING_LITERAL`, `T_IDENTIFICADOR`
  - Operador de atribuição: `RECEBA` (`=`)
  - Operador aritmético: `OP_SUM` (`+`)

**Análise Sintática**:

- **Árvore sintática gerada com sucesso**
- Estrutura da AST:
  - Raiz: `NoInterno(op="sessao")`
  - 6 declarações de variáveis com inicialização
  - 4 estruturas condicionais (`ifStatement`) testando `>=` e `<=`
  - 1 estrutura `repeatStatement` com condição usando `<=`
  - Expressões relacionais validadas corretamente com `MAIOR_IGUAL` e `MENOR_IGUAL`
  - Expressões aritméticas em atribuições dentro de loops
  - Múltiplas chamadas de função `mostrar`

---

## 6. Casos de Teste - Programas com Erros

### 6.1 Exemplo 1: Erro de Chaves Não Fechada

**Arquivo**: `testes/exemplo1_menor_tres_erro.to`

**Erro Intencional**: Falta fechar a chave do primeiro bloco `se`.

**Código**:

```to
INICIA_SESSAO "Exemplo 1 com ERRO: falta fechar chaves do SE" {
    mostrar "=== Encontrar o Menor de Três Números ==="
    numero a = 10
    numero b = 5
    numero c = 8

    numero menor = a

    se (b < menor) {
        menor = b
    // ERRO: Falta FECHA_CHAVES aqui

    se (c < menor) {
        menor = c
    }

    mostrar menor
} FINALIZA_SESSAO
```

**Análise Léxica**:

- Total de tokens gerados: **47 tokens**
- Análise léxica concluída com sucesso (erro é sintático)

**Análise Sintática**:

- **Erro detectado na linha 17**
- **Mensagem de erro**:
  ```
  Token inesperado "FINALIZA_SESSAO" na linha 17, tipo esperado: "FECHA_CHAVES"
  ```

**Análise do Erro**:

- O parser esperava encontrar `}` para fechar o primeiro bloco `se`
- Encontrou `FINALIZA_SESSAO` antes do fechamento correto
- Erro reportado com precisão de linha e tipo esperado
- Demonstra capacidade de validação de estrutura de blocos

---

### 6.2 Exemplo 2: Erro de Parêntese Não Fechado

**Arquivo**: `testes/exemplo3_contem_digito_erro.to`

**Erro Intencional**: Falta fechar parêntese na condição do `repita`.

**Código**:

```to
INICIA_SESSAO "Exemplo 3 com ERRO: parêntese não fechado" {
    mostrar "=== Verificar Dígito em Número ==="
    numero x = 12345
    numero y = 3

    se (y < 0 ou y > 9) {
        mostrar "Erro: y deve estar entre 0 e 9"
        retorna
    }

    logico encontrado = falso
    numero x_abs = x

    repita (x_abs > 0 {  // ERRO: Falta FECHA_PARENTESES
        numero digito_atual = x_abs % 10

        se (digito_atual == y) {
            encontrado = verdadeiro
            x_abs = 0
        }
    }

    mostrar encontrado
} FINALIZA_SESSAO
```

**Análise Léxica**:

- Total de tokens gerados: **68 tokens**
- Análise léxica concluída com sucesso

**Análise Sintática**:

- **Erro detectado na linha 14**
- **Mensagem de erro**:
  ```
  Token inesperado "ABRE_CHAVES" na linha 14, tipo esperado: "FECHA_PARENTESES"
  ```

**Análise do Erro**:

- O parser esperava `)` para fechar a expressão condicional do `repita`
- Encontrou `{` (início do bloco) antes do fechamento da condição
- Erro reportado na linha exata do problema
- Demonstra validação rigorosa de delimitadores de expressões

---

### 6.3 Exemplo 5: Erro em Operadores Relacionais Malformados

**Arquivo**: `testes/exemplo5_operadores_comparacao_erro.to`

**Erro Intencional**: Espaços entre os símbolos dos operadores `>=` e `<=`, quebrando a estrutura do operador de dois caracteres.

**Código**:

```to
INICIA_SESSAO "Exemplo 5 com ERRO: operadores relacionais malformados" {
    mostrar "=== Teste de Erro em Operadores Relacionais ==="

    numero x = 10
    numero y = 5
    numero z = 10

    mostrar "Testando operador >= incorreto (faltando '=' )"
    se (x > = y) {  // ERRO: espaço entre > e = quebra o operador
        mostrar "x > = y"
    }

    mostrar "Testando operador <= incorreto (faltando '<')"
    se (y = < x) {  // ERRO: espaço entre = e < quebra o operador
        mostrar "y = < x"
    }

    mostrar "Teste não deveria chegar aqui"
} FINALIZA_SESSAO
```

**Análise Léxica**:

- Análise léxica **parcialmente bem-sucedida**
- Os tokens são gerados, mas os operadores malformados são interpretados como múltiplos tokens:
  - `>` (token `MAIOR`) + espaço + `=` (token `RECEBA`) em vez de `>=` (token `MAIOR_IGUAL`)
  - `=` (token `RECEBA`) + espaço + `<` (token `MENOR`) em vez de uma expressão válida

**Análise Sintática**:

- **Erro detectado na análise da expressão condicional**
- **Mensagem esperada**: Token inesperado na condição do `se`
- A sequência `x > = y` é interpretada como `x MAIOR RECEBA y`, causando erro de sintaxe
- A sequência `y = < x` é interpretada como `y RECEBA MENOR x`, causando erro de sintaxe

**Análise do Erro**:

- Demonstra a importância de não incluir espaços entre os caracteres dos operadores compostos
- O analisador léxico corretamente gera tokens individuais quando há espaço
- O analisador sintático corretamente detecta que a expressão está malformada
- Este teste valida que operadores relacionais devem ser escritos sem espaçamento: `>=`, não `> =`

---

## 7. Anexos

### 7.1 Arquivos de Teste

- `testes/exemplo1_menor_tres.to` - Programa correto com condicionais
- `testes/exemplo3_contem_digito.to` - Programa correto complexo
- `testes/exemplo1_menor_tres_erro.to` - Erro de chave não fechada
- `testes/exemplo3_contem_digito_erro.to` - Erro de parêntese não fechado

### 7.2 Arquivos de Log Gerados

- `testes/logs_execucao/tokens.txt` - Todos os tokens gerados
- `testes/logs_execucao/arvore_sintatica.txt` - Árvores sintáticas abstratas (AST)
- `testes/logs_execucao/erros.txt` - Mensagens de erro

### 7.3 Script de Automação

- `testes/processar_exemplos.py` - Processa todos os exemplos e gera logs consolidados
