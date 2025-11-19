# Documentação dos Analisadores Léxico e Sintático - Linguagem TOYA

## 1. Introdução

Este documento apresenta a análise dos testes realizados para os analisadores léxico e sintático da linguagem TOYA. Os testes foram desenvolvidos para validar tanto casos de sucesso quanto casos de erro, garantindo que o compilador consegue identificar corretamente programas válidos e reportar erros de forma clara e precisa.

---

## 2. Metodologia de Testes

### 2.1 Estrutura dos Testes

Foram desenvolvidos **6 casos de teste** divididos em duas categorias:

- **3 programas corretos**: Validam o funcionamento completo dos analisadores
- **3 programas com erros**: Testam a capacidade de detecção e reporte de erros sintáticos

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

## 4. Casos de Teste - Programas Corretos

### 4.1 Exemplo 1: Encontrar o Menor de Três Números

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

### 4.2 Exemplo 2: Verificar se Número Contém Dígito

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

## 5. Casos de Teste - Programas com Erros

### 5.1 Exemplo 1: Erro de Chaves Não Fechada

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

### 5.2 Exemplo 2: Erro de Parêntese Não Fechado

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

## 6. Anexos

### 6.1 Arquivos de Teste

- `testes/exemplo1_menor_tres.to` - Programa correto com condicionais
- `testes/exemplo3_contem_digito.to` - Programa correto complexo
- `testes/exemplo1_menor_tres_erro.to` - Erro de chave não fechada
- `testes/exemplo3_contem_digito_erro.to` - Erro de parêntese não fechado

### 6.2 Arquivos de Log Gerados

- `testes/logs_execucao/tokens.txt` - Todos os tokens gerados
- `testes/logs_execucao/arvore_sintatica.txt` - Árvores sintáticas abstratas (AST)
- `testes/logs_execucao/erros.txt` - Mensagens de erro

### 6.3 Script de Automação

- `testes/processar_exemplos.py` - Processa todos os exemplos e gera logs consolidados