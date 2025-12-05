# Documentação do Compilador - Linguagem TOYA

## 1. Introdução

Este documento apresenta a documentação completa do compilador da linguagem TOYA, abrangendo todas as fases do processo de compilação: análise léxica, análise sintática, análise semântica e geração de código. A documentação inclui a análise dos testes realizados para validar tanto casos de sucesso quanto casos de erro, garantindo que o compilador consegue identificar corretamente programas válidos e reportar erros de forma clara e precisa.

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

### 3.3 Analisador Semântico

**Input**: Árvore Sintática Abstrata (AST) gerada pelo Analisador Sintático

**Processo**:

O Analisador Semântico (`src/compilador/analisador-semantico/AnalisadorSemantico.py`) representa a terceira fase do compilador TOYA, responsável por validar a corretude semântica do programa. Enquanto o analisador sintático garante que o código segue as regras de sintaxe da linguagem, o analisador semântico verifica se o código faz sentido do ponto de vista lógico e de tipos.

**Estruturas de Dados**:

A **Tabela de Símbolos** é implementada através da classe `NoTabela` (definida em `ClassesAuxiliares.py`), que armazena informações essenciais sobre cada identificador:
- **nome**: Nome do identificador
- **tipo**: Tipo da variável (`numero`, `texto`, `logico`, `dedo`)
- **valor**: Valor atual armazenado

A tabela funciona como um dicionário Python onde a chave é o nome do identificador e o valor é um objeto `NoTabela` contendo seus metadados.

**Validações Realizadas**:

1. **Declarações Duplicadas**
   - Verifica se uma variável já existe na tabela de símbolos antes de registrá-la
   - Lança exceção semântica informando a linha da duplicação
   - TOYA utiliza tipagem estática: variáveis não podem ser redeclaradas no mesmo escopo

2. **Variáveis Não Declaradas**
   - Consulta a tabela de símbolos sempre que um identificador é utilizado
   - Garante que todas as referências são a variáveis previamente declaradas
   - Evita erros em tempo de execução por referências a variáveis inexistentes

3. **Compatibilidade de Tipos**
   - Operações aritméticas: ambos operandos devem ser do tipo `numero`
   - Operações lógicas: ambos operandos devem ser do tipo `logico`
   - Operadores de igualdade (`==`, `!=`): permitem comparação entre tipos iguais
   - Operadores relacionais (`<`, `>`, `<=`, `>=`): exigem operandos numéricos

4. **Divisão por Zero**
   - Detecta divisões por zero em tempo de compilação
   - Verifica operações de divisão (`/`), divisão inteira (`//`) e módulo (`%`)
   - Reporta erro semântico quando o divisor é um literal com valor zero

5. **Estruturas de Controle**
   - Condições de `se` e `repita enquanto`: devem resultar em tipo `logico`
   - Expressão de `repita` (repetição fixa): deve ser do tipo `numero`
   - Valores literais em loops: devem ser maiores que zero

6. **Funções Nativas**
   - Valida quantidade de argumentos (mínimo e máximo aceitos)
   - Verifica tipos esperados para cada parâmetro
   - Algumas funções (ex: `mostrar`) aceitam qualquer tipo
   - Outras funções (ex: `esperar`) exigem tipos específicos

**Output**: Tabela de Símbolos validada e exceções `SemanticException` em caso de erros

**Exemplo de Erros Semânticos**:
```
Erro Semântico na linha 5: Variável "contador" já foi declarada anteriormente
Erro Semântico na linha 12: Variável "resultado" não foi declarada
Erro Semântico na linha 8: Operação '+' requer operandos do tipo 'numero', encontrado 'texto'
Erro Semântico na linha 15: Divisão por zero detectada
```

---

### 3.4 Gerador de Código

**Input**: Árvore Sintática Abstrata (AST) validada e Tabela de Símbolos

**Processo**:

O Gerador de Código (`src/compilador/gerador-codigo/GeradorCodigo.py`) representa a fase final do compilador TOYA, responsável por transformar a árvore sintática validada em código JavaScript executável através de transpilação.

**Abordagem de Geração**:

O gerador utiliza o **padrão visitor**, percorrendo a AST de forma recursiva e gerando código JavaScript correspondente a cada construção da linguagem TOYA. Características principais:

- Controle preciso de indentação para código legível
- Contador interno para nomes únicos de variáveis temporárias
- Implementação de **código de três endereços (TAC)** para expressões complexas

**Código de Três Endereços (TAC)**:

Expressões compostas são decompostas em múltiplas instruções simples:

```
// Expressão TOYA: resultado = a + b * c

// Código JavaScript gerado (TAC):
let _toya_t0 = b * c;
let _toya_t1 = a + _toya_t0;
let resultado = _toya_t1;
```

As variáveis temporárias utilizam o prefixo `_toya_t` seguido de número sequencial para evitar conflitos.

**Inicialização de Variáveis**:

Todas as variáveis recebem valores padrão baseados em seus tipos:
- `numero` → `0`
- `texto` → `""`
- `logico` → `false`
- `dedo` → `"polegar"`

**Estrutura das Sessões**:

Sessões TOYA são convertidas para **funções assíncronas auto-invocadas (IIFE)**:

```javascript
(async function() {
    // Sistema de eventos
    const eventTarget = new EventTarget();
    
    // Código da sessão...
    
    eventTarget.dispatchEvent(new CustomEvent('sessaoIniciada', { detail: { nome: "Nome da Sessão" }}));
    
    // Instruções...
    
    eventTarget.dispatchEvent(new CustomEvent('sessaoFinalizada'));
})();
```

**Mapeamento de Estruturas de Controle**:

| TOYA | JavaScript |
|------|------------|
| `se/senao` | `if/else` |
| `repita (n)` | `for (let i = 0; i < n; i++)` |
| `repita enquanto` | `while` |

**Mapeamento de Operadores**:

| TOYA | JavaScript |
|------|------------|
| `+`, `-`, `*`, `/` | `+`, `-`, `*`, `/` |
| `//` (divisão inteira) | `Math.floor(a / b)` |
| `%` | `%` |
| `E` | `&&` |
| `OU` | `\|\|` |
| `==`, `!=` | `===`, `!==` |

**Funções Nativas Implementadas**:

1. **`mostrar`**: Transpilada para `console.log` + emissão de evento
2. **`entrada`**: Utiliza `prompt` do navegador
3. **`esperar`**: Implementada com Promises assíncronas
4. **`conectar_luva`**: Utiliza Web Bluetooth API para conexão com dispositivos BLE
5. **`ler_forca`**: Mapeia nomes de dedos para índices de sensores (`window.sensor0` a `window.sensor4`)
6. **`criar_exercicio`**: Registra exercício em `window.exercicios`
7. **`executar_exercicio`**: Gera loop assíncrono com leitura periódica de sensores

**Output**: Código JavaScript completo e executável

**Exemplo de Código Gerado**:

```javascript
(async function() {
    const eventTarget = new EventTarget();
    eventTarget.dispatchEvent(new CustomEvent('sessaoIniciada', { detail: { nome: "Exemplo: Menor de Três" }}));
    
    console.log("=== Encontrar o Menor de Três Números ===");
    eventTarget.dispatchEvent(new CustomEvent('mostrar', { detail: { mensagem: "=== Encontrar o Menor de Três Números ===" }}));
    
    let a = 0;
    a = 10;
    let b = 0;
    b = 5;
    let c = 0;
    c = 8;
    
    let menor = 0;
    menor = a;
    
    let _toya_t0 = b < menor;
    if (_toya_t0) {
        menor = b;
    }
    
    let _toya_t1 = c < menor;
    if (_toya_t1) {
        menor = c;
    }
    
    console.log(menor);
    eventTarget.dispatchEvent(new CustomEvent('mostrar', { detail: { mensagem: menor }}));
    
    eventTarget.dispatchEvent(new CustomEvent('sessaoFinalizada'));
})();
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

**Análise Semântica**:
- **Validação concluída com sucesso**
- Tabela de Símbolos gerada:
  - `a`: tipo `numero`, valor `10`
  - `b`: tipo `numero`, valor `5`
  - `c`: tipo `numero`, valor `8`
  - `menor`: tipo `numero`, valor inicial `a`
- Verificações realizadas:
  - Todas as variáveis declaradas antes do uso
  - Operador `<` aplicado corretamente entre valores numéricos
  - Atribuições compatíveis com os tipos declarados

**Geração de Código**:
- **Código JavaScript gerado com sucesso**
- Características do código gerado:
  - IIFE assíncrona com sistema de eventos
  - Variáveis inicializadas com valores padrão
  - Expressões condicionais decompostas em TAC
  - Chamadas `console.log` com emissão de eventos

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

**Análise Semântica**:
- **Validação concluída com sucesso**
- Tabela de Símbolos gerada:
  - `x`: tipo `numero`, valor `12345`
  - `y`: tipo `numero`, valor `3`
  - `encontrado`: tipo `logico`, valor `falso`
  - `x_abs`: tipo `numero`, valor inicial `x`
  - `digito_atual`: tipo `numero` (escopo interno do loop)
- Verificações realizadas:
  - Operadores lógicos `ou` e `E` aplicados a expressões lógicas
  - Operador `%` e `/` aplicados a valores numéricos
  - Comparações de igualdade entre tipos compatíveis
  - Condição do `repita enquanto` resulta em tipo lógico

**Geração de Código**:
- **Código JavaScript gerado com sucesso**
- Características do código gerado:
  - Loop `while` para estrutura `repita enquanto`
  - Operador `%` mantido, `/` convertido para divisão JavaScript
  - Operadores lógicos convertidos para `||` e `&&`
  - Comparações com `===` para igualdade estrita
  - Variáveis temporárias para expressões compostas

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

## 6. Fluxo de Compilação Completo

O processo completo de compilação de um programa TOYA integra todas as fases do compilador em um fluxo sequencial. Primeiro, o código-fonte é lido de um arquivo com extensão `.to` e fornecido ao analisador léxico, que produz uma lista de tokens. Esta lista é então passada ao analisador sintático, que constrói a árvore sintática abstrata (AST). A AST é validada pelo analisador semântico, que também constrói a tabela de símbolos. Finalmente, o gerador de código recebe a AST validada e a tabela de símbolos para produzir código JavaScript executável.

**Fase 1 - Análise Léxica**: O código-fonte é lido e convertido em uma sequência de tokens. Comentários são removidos e caracteres inválidos geram `LexicalException`.

**Fase 2 - Análise Sintática**: A lista de tokens é validada contra a gramática TOYA. A AST é construída verificando delimitadores, precedência de operadores e estruturas bem formadas. Erros geram `SyntaxException`.

**Fase 3 - Análise Semântica**: A AST é percorrida para validar tipos, declarações e escopo. A tabela de símbolos é construída progressivamente. Erros como variáveis não declaradas ou incompatibilidades de tipo geram `SemanticException`.

**Fase 4 - Geração de Código**: A AST validada e a tabela de símbolos são utilizadas para produzir código JavaScript completo, incluindo conexão Bluetooth, sistema de eventos e todas as funções nativas.

---

## 7. Tratamento de Erros

O compilador TOYA implementa três categorias de exceções:

### 7.1 LexicalException

Captura erros na primeira fase de compilação.

**Informações armazenadas**:
- Mensagem de erro descritiva
- Número da linha
- Número da coluna
- Nome do arquivo
- Caractere problemático

**Exemplos**:
```
Erro Léxico no arquivo "programa.to" linha 5, coluna 12: Caractere inválido '@'
Erro Léxico no arquivo "programa.to" linha 8: String não fechada
```

### 7.2 SyntaxException

Captura erros na validação gramatical.

**Informações armazenadas**:
- Mensagem de erro
- Número da linha
- Token inesperado
- Token esperado

**Exemplos**:
```
Token inesperado "FINALIZA_SESSAO" na linha 17, tipo esperado: "FECHA_CHAVES"
Token inesperado "ABRE_CHAVES" na linha 14, tipo esperado: "FECHA_PARENTESES"
```

### 7.3 SemanticException

Captura erros de significado e tipos.

**Informações armazenadas**:
- Mensagem de erro formatada
- Número da linha (quando aplicável)
- Token relacionado (quando aplicável)

**Exemplos**:
```
Erro Semântico na linha 5: Variável "contador" já foi declarada anteriormente
Erro Semântico na linha 12: Variável "resultado" não foi declarada
Erro Semântico na linha 8: Operação '+' requer operandos do tipo 'numero', encontrado 'texto'
Erro Semântico na linha 15: Divisão por zero detectada
```

---

## 8. Execução e Testes

### 8.1 Teste do Analisador Léxico

```bash
python src/compilador/analisador-lexico/test_all_cases.py
```

Processa todos os arquivos `.to` no diretório de testes e gera logs individuais.

### 8.2 Teste do Pipeline Léxico + Sintático

```bash
python testes/processar_exemplos.py
```

Gera três arquivos consolidados:
- `testes/logs_execucao/tokens.txt`
- `testes/logs_execucao/arvore_sintatica.txt`
- `testes/logs_execucao/erros.txt`

### 8.3 API HTTP

```bash
cd src/compilador/api
uvicorn main:app --reload
```

Endpoint disponível para compilação via requisições HTTP, retornando JSON com tokens, AST e informações de erro.

---

## 9. Anexos

### 9.1 Arquivos de Teste

- `testes/exemplo1_menor_tres.to` - Programa correto com condicionais
- `testes/exemplo3_contem_digito.to` - Programa correto complexo
- `testes/exemplo1_menor_tres_erro.to` - Erro de chave não fechada
- `testes/exemplo3_contem_digito_erro.to` - Erro de parêntese não fechado

### 9.2 Arquivos de Log Gerados

- `testes/logs_execucao/tokens.txt` - Todos os tokens gerados
- `testes/logs_execucao/arvore_sintatica.txt` - Árvores sintáticas abstratas (AST)
- `testes/logs_execucao/erros.txt` - Mensagens de erro

### 9.3 Estrutura do Compilador

```
src/compilador/
├── analisador-lexico/
│   ├── AnalisadorLexico.py
│   └── test_all_cases.py
├── analisador-sintatico/
│   └── AnalisadorSintatico.py
├── analisador-semantico/
│   ├── AnalisadorSemantico.py
│   └── ClassesAuxiliares.py
├── gerador-codigo/
│   └── GeradorCodigo.py
└── api/
    └── main.py
```

### 9.4 Script de Automação

- `testes/processar_exemplos.py` - Processa todos os exemplos e gera logs consolidados
