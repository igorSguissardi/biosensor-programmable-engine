# Documentação do Compilador - Linguagem TOYA

## 1. Introdução

Este documento apresenta a documentação completa do compilador da linguagem TOYA, abrangendo todas as fases do processo de compilação: análise léxica, análise sintática, análise semântica e geração de código.

## 2. Arquitetura do Compilador

### 2.1 Visão Geral da Arquitetura

O compilador TOYA implementa uma arquitetura multi-fase clássica, onde cada estágio processa a saída do anterior e produz uma representação intermediária mais refinada do programa. A arquitetura é composta por quatro fases principais que trabalham em sequência:

**Pipeline de Compilação**:

```
┌───────────────────┐
│   Código Fonte    │
│   (arquiv.to)     │
└─────────┬─────────┘
          │
          ▼
┌─────────────────────────────┐
│   Analisador Léxico         │
│ - Remove comentários        │
│ - Tokenização               │
│ - Validação léxica          │
└─────────┬───────────────────┘
          │
          ▼ Lista de Tokens
          │
┌─────────────────────────────┐
│  Analisador Sintático       │
│ - Parsing descendente       │
│ - Constrói AST              │
│ - Validação gramatical      │
└─────────┬───────────────────┘
          │
          ▼ AST (NoInterno/NoFolha)
          │
┌─────────────────────────────┐
│  Analisador Semântico       │
│ - Tabela de símbolos        │
│ - Verificação de tipos      │
│ - Análise de escopo         │
└─────────┬───────────────────┘
          │
          ▼ AST Validado
          │
┌─────────────────────────────┐
│   Gerador de Código         │
│ - Transpilação para JS      │
│ - Otimizações básicas       │
│ - Code emission             │
└─────────┬───────────────────┘
          │
          ▼
┌───────────────────┐
│ Código JavaScript │
│   (executável)    │
└───────────────────┘
```

### 2.2 Estrutura de Dados e Saídas

#### 2.2.1 Tokens (Analisador Léxico)

**Classe**: `Token`

```python
class Token:
    def __init__(self, tipo, valor, linha):
        self.tipo = tipo      # Tipo do token (ex: "TIPO_NUMERO", "T_IDENTIFICADOR")
        self.valor = valor    # Lexema original (ex: "numero", "x", "+")
        self.linha = linha    # Número da linha no código fonte
```

**Exemplo**:
```python
[
    Token(tipo="TIPO_NUMERO", valor="numero", linha=1),
    Token(tipo="T_IDENTIFICADOR", valor="x", linha=1),
    Token(tipo="RECEBA", valor="=", linha=1),
    Token(tipo="T_INT_LITERAL", valor="10", linha=1)
]
```

#### 2.2.2 AST - Árvore Sintática Abstrata (Analisador Sintático)

**Classes**: `NoInterno` e `NoFolha`

A AST é construída usando duas estruturas fundamentais:

**NoFolha**: Representa tokens terminais
```python
class NoFolha:
    def __init__(self, op, valor, linha):
        self.op = op          # Tipo do token (ex: "T_IDENTIFICADOR")
        self.valor = valor    # Valor do token (ex: "x")
        self.linha = linha    # Linha no código fonte
```

**NoInterno**: Representa nós de operação com filhos
```python
class NoInterno:
    def __init__(self, op, **kwargs):
        self.op = op          # Operação (ex: "sessao", "ifStatement", "binaryOp")
        self.d = kwargs       # Dicionário de filhos nomeados
```

**Exemplo de AST** (declaração de variável):
```python
NoInterno(
    op="variableDeclaration",
    tipo=NoFolha(op="TIPO_NUMERO", valor="numero", linha=1),
    identificador=NoFolha(op="T_IDENTIFICADOR", valor="x", linha=1),
    expressao=NoFolha(op="T_INT_LITERAL", valor="10", linha=1)
)
```

#### 2.2.3 Tabela de Símbolos (Analisador Semântico)

**Classe**: `NoTabela`

```python
class NoTabela:
    def __init__(self, nome, tipo, valor=None, inicializada=False):
        self.nome = nome              # Nome da variável/função
        self.tipo = tipo              # Tipo (numero, texto, logico, dedo)
        self.valor = valor            # Valor inicial (opcional)
        self.inicializada = False     # Flag de inicialização
```

**Estrutura**:
```python
# Dicionário: nome_variavel -> NoTabela
tabela = {
    "x": NoTabela(nome="x", tipo="numero", inicializada=True),
    "nome": NoTabela(nome="nome", tipo="texto", inicializada=False),
    "ativo": NoTabela(nome="ativo", tipo="logico", inicializada=True)
}
```

#### 2.2.4 Código JavaScript (Gerador de Código)

**Formato Final**: String contendo código JavaScript executável

**Características**:
- Transpilação completa de TOYA para JavaScript ES6+
- Suporte a `async/await` para operações assíncronas
- Sistema de eventos integrado com `EventTarget`
- Funções wrapper para interação com IDE/sistema

**Exemplo de Saída**:
```javascript
// Sessão TOYA: "Exemplo 1"
(async () => {
  // Sistema de Eventos TOYA
  const toyaEventEmitter = new EventTarget();
  const sessionId = 'toya_session_"Exemplo 1"_' + Date.now();
  window[sessionId] = toyaEventEmitter;
  
  // Helper para emitir eventos
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
    console.log(`[TOYA Event] ${type}:`, detail);
  };
  
  emitEvent('session:start', { name: '"Exemplo 1"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Código TOYA transpilado
  let x = 10;
  let y = 20;
  let soma = x + y;
  (console.log(soma), emitEvent('output:show', { value: soma }));
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Exemplo 1"' });
})();
```

### 2.3 Fluxo de Execução

**API RESTful** (`src/compilador/api/main.py`):

O compilador é exposto através de uma API FastAPI com os seguintes endpoints:

1. **POST /compile**
   - **Input**: Arquivo `.to` (multipart/form-data)
   - **Output**: JSON contendo:
     - `success`: Booleano indicando sucesso da compilação
     - `filename`: Nome do arquivo compilado
     - `lexical_analysis`: Objeto com análise léxica
       - `total_tokens`: Número total de tokens identificados
       - `tokens`: Array de objetos Token com `tipo`, `valor` e `linha`
     - `syntactic_analysis`: Objeto com análise sintática
       - `ast`: Árvore sintática em formato JSON aninhado
         - Nós internos: `tipo: "NoInterno"`, `op`, `filhos`
         - Nós folha: `tipo: "NoFolha"`, `op`, `valor`, `linha`
     - `semantic_analysis`: Objeto com análise semântica
       - `tabela_simbolos`: Dicionário com entradas para cada identificador
         - Chave: nome do identificador
         - Valor: objeto com `valor`, `tipo` e `d` (dicionário auxiliar)
     - `codigo_gerado`: String com código JavaScript (disponível via endpoint específico)

2. **POST /analyze**
   - **Input**: Arquivo `.to` (multipart/form-data)
   - **Output**: JSON contendo:
     - `success`: Booleano indicando sucesso da análise léxica
     - `filename`: Nome do arquivo analisado
     - `total_tokens`: Número total de tokens identificados
     - `tokens`: Array de objetos Token com `tipo`, `valor` e `linha`

3. **POST /parse**
   - **Input**: Arquivo `.to` (multipart/form-data)
   - **Output**: JSON contendo:
     - `success`: Booleano indicando sucesso da análise sintática
     - `filename`: Nome do arquivo analisado
     - `ast`: Árvore sintática em formato JSON aninhado
       - Nós internos: `tipo: "NoInterno"`, `op`, `filhos`
       - Nós folha: `tipo: "NoFolha"`, `op`, `valor`, `linha`

4. **POST /semantic**
   - **Input**: Arquivo `.to` (multipart/form-data)
   - **Output**: JSON contendo:
     - `success`: Booleano indicando sucesso da análise semântica
     - `filename`: Nome do arquivo analisado
     - `message`: Mensagem informativa sobre o resultado da análise
     - `tabela_simbolos`: Dicionário com entradas para cada identificador
       - Chave: nome do identificador
       - Valor: objeto com `nome`, `tipo` e `valor`

5. **POST /generate**
   - **Input**: Arquivo `.to` (multipart/form-data)
   - **Output**: Arquivo JavaScript (`.js`) para download
     - **Content-Type**: `application/javascript`
     - **Content-Disposition**: `attachment; filename=<arquivo>.js`
     - Contém código JavaScript completo e executável
     - Sistema de eventos integrado para comunicação com IDE
     - Suporte a operações assíncronas (Bluetooth, delays)

**Fluxo Completo de Execução**:

```python
# Endpoint: POST /compile
try:
    # 1. Leitura do arquivo
    conteudo = await file.read()
    codigo_fonte = conteudo.decode('utf-8')
    
    # 2. Análise Léxica
    analisador_lexico = AnalisadorLexico(codigo_fonte, file.filename)
    tokens = analisador_lexico.getTokens()
    # Output: Lista de objetos Token
    
    # 3. Análise Sintática
    analisador_sintatico = AnalisadorSintatico(tokens)
    ast = analisador_sintatico.programa()
    # Output: Árvore Sintática Abstrata (NoInterno/NoFolha)
    
    # 4. Análise Semântica
    analisador_semantico = AnalisadorSemantico(ast)
    analisador_semantico.analisar()
    # Output: Tabela de símbolos validada
    
    # 5. Retorno JSON consolidado
    return {
        "success": True,
        "filename": file.filename,
        "lexical_analysis": {"tokens": tokens_para_json(tokens)},
        "syntactic_analysis": {"ast": ast_para_json(ast)},
        "semantic_analysis": {"tabela_simbolos": tabela_para_json()}
    }
    
except LexicalException as e:
    # Erro na tokenização
    return HTTPException(400, detail={"error": "Erro Léxico", ...})
    
except SyntaxException as e:
    # Erro na análise sintática
    return HTTPException(400, detail={"error": "Erro Sintático", ...})
    
except SemanticException as e:
    # Erro na análise semântica
    return HTTPException(400, detail={"error": "Erro Semântico", ...})
```

**Fluxo Alternativo (Geração de Código)**:

```python
gerador = GeradorCodigo(ast)
codigo_js = gerador.gerar()

return Response(
    content=codigo_js,
    media_type="application/javascript",
    headers={"Content-Disposition": f"attachment; filename={filename}.js"}
)
```

### 2.4 Tratamento de Erros

Cada fase possui suas exceções customizadas:

- **`LexicalException`**: Erros na tokenização (caracteres inválidos, strings não fechadas)
- **`SyntaxException`**: Erros gramaticais (tokens inesperados, estrutura incorreta)
- **`SemanticException`**: Erros de semântica (tipos incompatíveis, variáveis não declaradas)

Todas as exceções incluem:
- Mensagem descritiva do erro
- Número da linha onde ocorreu
- Contexto adicional (token ou lexema problemático)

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

**Exemplo de Tokenização**:
```to
numero x = 10
```
Gera os tokens:
```
Token(tipo="TIPO_NUMERO", valor="numero", linha=1)
Token(tipo="T_IDENTIFICADOR", valor="x", linha=1)
Token(tipo="RECEBA", valor="=", linha=1)
Token(tipo="T_INT_LITERAL", valor="10", linha=1)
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
   - Verifica operações de divisão (`/`) e módulo (`%`)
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

---

### 2.4 Gerador de Código

**Input**: Árvore Sintática Abstrata (AST) validada e Tabela de Símbolos

**Processo**:

O Gerador de Código (`src/compilador/gerador-codigo/GeradorCodigo.py`) representa a fase final do compilador TOYA, responsável por transformar a árvore sintática validada em código JavaScript executável através de transpilação.

**Abordagem de Geração**:

O gerador utiliza o **padrão visitor**, percorrendo a AST de forma recursiva e gerando código JavaScript correspondente a cada construção da linguagem TOYA. Características principais:

- Controle preciso de indentação para código legível
- Contador interno para nomes únicos de variáveis temporárias
- Implementação de **código de três endereços (TAC)** para expressões complexas

**Código de Três Endereços (TAC)**:

Expressões compostas são decompostas em múltiplas instruções simples. As variáveis temporárias utilizam o prefixo `_toya_t` seguido de número sequencial para evitar conflitos.

Exemplo:
```to
// TOYA
resultado = a + b * c
```
```javascript
// JavaScript gerado
let _toya_t0 = b * c;
let _toya_t1 = a + _toya_t0;
resultado = _toya_t1;
```

**Inicialização de Variáveis**:

Todas as variáveis recebem valores padrão baseados em seus tipos:
- `numero` → `0`
- `texto` → `""`
- `logico` → `false`
- `dedo` → `"polegar"`

**Estrutura das Sessões**:

Sessões TOYA são convertidas para **funções assíncronas auto-invocadas (IIFE)** com sistema de eventos para comunicação com a aplicação.

---

### 3.4 Gerador de Código

**Input**: AST validada pelo Analisador Semântico

**Processo**:

O Gerador de Código (`src/compilador/gerador-codigo/GeradorCodigo.py`) é responsável pela fase final do compilador, convertendo a AST em código JavaScript executável. Este processo é conhecido como **transpilação**, pois converte código de uma linguagem de alto nível (TOYA) para outra linguagem de alto nível (JavaScript).

**Características da Transpilação**:

1. **Inicialização de Variáveis**

Todas as variáveis recebem valores padrão baseados em seus tipos:
- `numero` → `0`
- `texto` → `""`
- `logico` → `false`
- `dedo` → `"polegar"`

2. **Estrutura das Sessões**

Sessões TOYA são convertidas para **funções assíncronas auto-invocadas (IIFE)** com sistema de eventos para comunicação com a aplicação:

```javascript
(async () => {
  // Sistema de Eventos TOYA
  const toyaEventEmitter = new EventTarget();
  const sessionId = 'toya_session_<nome>_' + Date.now();
  
  // Helper para emitir eventos
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
  };
  
  // Código transpilado aqui
  
  emitEvent('session:end', { name: '<nome>' });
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

---

## 3. Fluxo de Compilação Completo

O processo completo de compilação de um programa TOYA integra todas as fases do compilador em um fluxo sequencial. Primeiro, o código-fonte é lido de um arquivo com extensão `.to` e fornecido ao analisador léxico, que produz uma lista de tokens. Esta lista é então passada ao analisador sintático, que constrói a árvore sintática abstrata (AST). A AST é validada pelo analisador semântico, que também constrói a tabela de símbolos. Finalmente, o gerador de código recebe a AST validada e a tabela de símbolos para produzir código JavaScript executável.

**Fase 1 - Análise Léxica**: O código-fonte é lido e convertido em uma sequência de tokens. Comentários são removidos e caracteres inválidos geram `LexicalException`.

**Fase 2 - Análise Sintática**: A lista de tokens é validada contra a gramática TOYA. A AST é construída verificando delimitadores, precedência de operadores e estruturas bem formadas. Erros geram `SyntaxException`.

**Fase 3 - Análise Semântica**: A AST é percorrida para validar tipos, declarações e escopo. A tabela de símbolos é construída progressivamente. Erros como variáveis não declaradas ou incompatibilidades de tipo geram `SemanticException`.

**Fase 4 - Geração de Código**: A AST validada e a tabela de símbolos são utilizadas para produzir código JavaScript completo, incluindo conexão Bluetooth, sistema de eventos e todas as funções nativas.

---

## 4. Tratamento de Erros

O compilador TOYA implementa três categorias de exceções:

### 4.1 LexicalException

Captura erros na primeira fase de compilação.

**Informações armazenadas**:
- Mensagem de erro descritiva
- Número da linha
- Número da coluna
- Nome do arquivo
- Caractere problemático

**Exemplo**:
```
Erro Léxico no arquivo "programa.to" linha 5, coluna 12: Caractere inválido '@'
```

### 4.2 SyntaxException

Captura erros na validação gramatical.

**Informações armazenadas**:
- Mensagem de erro
- Número da linha
- Token inesperado
- Token esperado

**Exemplo**:
```
Token inesperado "FINALIZA_SESSAO" na linha 17, tipo esperado: "FECHA_CHAVES"
```

### 4.3 SemanticException

Captura erros de significado e tipos.

**Informações armazenadas**:
- Mensagem de erro formatada
- Número da linha (quando aplicável)
- Token relacionado (quando aplicável)

**Exemplos**:
```
Erro Semântico na linha 5: Variável "contador" já foi declarada anteriormente
Erro Semântico na linha 8: Operador "+" requer operandos do tipo "numero", mas recebeu "numero" e "texto"
```

---

## 5. Testes do Compilador

Esta seção apresenta os testes realizados para validar o funcionamento do compilador TOYA em todas as suas fases.

### 5.1 Testes Positivos

Testes que validam programas sintaticamente e semanticamente corretos.

#### Exemplo 1: Encontrar o Menor de Três Números

**Arquivo**: `testes/exemplo1_menor_tres.to`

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

**Resultado**: ✅ Compilação bem-sucedida (56 tokens, AST válida, 4 símbolos na tabela)

---

#### Exemplo 2: Soma de Progressão Aritmética

**Arquivo**: `testes/exemplo2_pa.to`

```to
INICIA_SESSAO "Exemplo 2: Soma de Progressão Aritmética" {
    mostrar "=== Cálculo da Soma de PA ==="

    numero a1 = 2
    numero r = 3
    numero n = 5

    numero soma = 0
    numero termo_atual = a1
    numero contador = 0

    repita (5) {
        soma = soma + termo_atual
        termo_atual = termo_atual + r
        contador = contador + 1
    }

    mostrar "A soma da PA é:"
    mostrar soma
} FINALIZA_SESSAO
```

**Resultado**: ✅ Compilação bem-sucedida (63 tokens, 6 símbolos na tabela)

---

#### Exemplo 3: Sessão Completa com Luva

**Arquivo**: `testes/exemplo16_exemplo_sessao.to`

```to
INICIA_SESSAO "Carlos" {
    // 1. Conexao e preparacao da luva
    logico conectado = conectar_luva()

    se (conectado == falso) {
        mostrar "Erro: nao foi possivel conectar a luva."
        retorna
    }

    numero luva_direita = adicionar_luva("luva_direita", "direita")
    mostrar "Luva conectada. Iniciando calibracao..."
    calibrar_luva()

    // 2. Criacao do exercicio
    numero ex1 = criar_exercicio("Pinca palmar", 1, 2)
    configurar_exercicio_forca(ex1, 3000, 4)
    configurar_exercicio_tempo(ex1, 5000)
    configurar_forca_alvo(ex1, 1, 2500, 3500)
    configurar_forca_alvo(ex1, 2, 2500, 3500)

    // 3. Execucao do exercicio
    mostrar "Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)"
    executar_exercicio(ex1)
    mostrar "EX1 concluido."

    mostrar("Sessao finalizada para o paciente Carlos.")
} FINALIZA_SESSAO
```

**Resultado**: ✅ Compilação bem-sucedida (149 tokens, validação de funções nativas)

---

### 5.2 Testes Negativos

Testes que validam a detecção correta de erros em cada fase do compilador.

#### 5.2.1 Erros Sintáticos

| Arquivo | Erro Esperado | Resultado |
|---------|---------------|-----------|
| `exemplo1_menor_tres_erro.to` | Chave não fechada | ✅ `Token inesperado "FINALIZA_SESSAO", esperado: "FECHA_CHAVES"` |
| `exemplo2_pa_erro.to` | Operador faltante | ✅ `Token inesperado "T_IDENTIFICADOR", esperado: "RECEBA"` |
| `exemplo3_contem_digito_erro.to` | Parêntese não fechado | ✅ `Token inesperado "T_IDENTIFICADOR", esperado: "T_INT_LITERAL"` |

**Exemplo de teste sintático** (`exemplo1_menor_tres_erro.to`):
```to
INICIA_SESSAO "Exemplo 1 com ERRO: falta fechar chaves do SE" {
    numero menor = a

    se (b < menor) {
        menor = b
    // ERRO: falta fechar a chave do primeiro SE

    se (c < menor) {
        menor = c
    }

    mostrar menor
} FINALIZA_SESSAO
```

---

#### 5.2.2 Erros Semânticos - Declarações

| Arquivo | Tipo de Erro | Resultado |
|---------|--------------|-----------|
| `exemplo6_erro_semantico_variaveis.to` | Variável não declarada | ✅ `"valor_nao_declarado" não foi declarado` |
| `exemplo8_erro_declaracao_duplicada.to` | Declaração duplicada | ✅ `"idade" foi declarado anteriormente` |
| `exemplo9_erro_variavel_nao_inicializada.to` | Variável não inicializada | ✅ `"resultado" não foi declarado` |

**Exemplo** (`exemplo8_erro_declaracao_duplicada.to`):
```to
INICIA_SESSAO "Teste: Declaracao Duplicada" {
    numero idade = 25
    texto nome = "Carlos"

    numero idade = 30  // ERRO: 'idade' já foi declarada

    mostrar("Fim do teste")
} FINALIZA_SESSAO
```

---

#### 5.2.3 Erros Semânticos - Tipos

| Arquivo | Tipo de Erro | Resultado |
|---------|--------------|-----------|
| `exemplo5_erro_semantico_tipo.to` | Soma numero + texto | ✅ `Operador "+" requer "numero", recebeu "texto"` |
| `exemplo10_erro_tipos_incompativeis_aritmetica.to` | Multiplicação numero * texto | ✅ `Operador "*" requer "numero", recebeu "texto"` |
| `exemplo11_erro_tipos_incompativeis_logica.to` | Operador OU com tipos inválidos | ✅ `Operador "OU" requer "logico", recebeu "numero"` |
| `exemplo12_erro_atribuicao_tipo_incompativel.to` | Atribuição de tipo incompatível | ✅ `"idade" não pode receber expressão do tipo "logico"` |
| `exemplo13_erro_comparacao_tipos_diferentes.to` | Comparação numero == texto | ✅ `Operador "==" requer tipos iguais` |

**Exemplo** (`exemplo5_erro_semantico_tipo.to`):
```to
INICIA_SESSAO "Exemplo 5: Erro de Tipo" {
    numero idade = 25
    texto nome = "Maria"

    numero resultado = idade + nome  // ERRO: tipos incompatíveis

    se (nome > idade) {  // ERRO: comparação inválida
        mostrar("Erro")
    }
} FINALIZA_SESSAO
```

---

#### 5.2.4 Erros Semânticos - Divisão por Zero

| Arquivo | Tipo de Erro | Resultado |
|---------|--------------|-----------|
| `exemplo7_erro_divisao_por_zero.to` | Divisão literal por zero | ✅ `Divisão por zero na linha 4` |
| `exemplo14_erro_divisao_zero_expressao.to` | Divisão em expressão | ✅ `Divisão por zero na linha 7` |

**Exemplo** (`exemplo14_erro_divisao_zero_expressao.to`):
```to
INICIA_SESSAO "Teste: Divisao por Zero" {
    numero x = 100
    numero y = 20

    numero resultado = (x + y) / 0  // ERRO: divisão por zero
} FINALIZA_SESSAO
```

---

### 5.3 Logs de Execução

Os testes geram logs detalhados em `testes/logs_execucao/`:

| Arquivo | Descrição |
|---------|-----------|
| `tokens.txt` | Lista completa de tokens gerados pelo analisador léxico |
| `arvore_sintatica.txt` | AST em formato hierárquico |
| `notabela.txt` | Tabela de símbolos com tipos e valores |
| `erros.txt` | Registro de erros de compilação |

#### Script de Processamento

O arquivo `testes/processar_exemplos.py` automatiza a execução dos testes:

```bash
cd testes
python processar_exemplos.py
```

**Saída esperada**:
```
====================================================================================================
PROCESSAMENTO DE EXEMPLOS - LINGUAGEM TOYA
====================================================================================================

Processando: exemplo1_menor_tres.to
  ✓ Análise concluída com sucesso!
    - Tokens: 56
    - Símbolos na tabela: 4

Processando: exemplo8_erro_declaracao_duplicada.to
  ✗ ERRO SEMÂNTICO: linha 7 - token 'idade': O identificador "idade" foi declarado anteriormente

====================================================================================================
RESUMO DO PROCESSAMENTO
====================================================================================================
  ✓ Processados com sucesso: 6
  ✗ Erros encontrados: 12
  Total de arquivos: 18

Logs salvos em: testes/logs_execucao/
```

---

### 5.4 Arquivo tokens.txt

Exemplo de saída do analisador léxico para `exemplo1_menor_tres.to`:

```
====================================================================================================
TOKENS GERADOS PELO ANALISADOR LÉXICO - exemplo1_menor_tres.to
Data/Hora: 2025-12-05 11:37:20
====================================================================================================

Token   1: (INICIA_SESSAO INICIA_SESSAO 1)
Token   2: (T_STRING_LITERAL "Exemplo 1: Encontrar o menor entre três números" 1)
Token   3: (ABRE_CHAVES { 1)
Token   4: (FUNC_MOSTRAR mostrar 2)
Token   5: (T_STRING_LITERAL "=== Encontrar o Menor de Três Números ===" 2)
Token   6: (FUNC_MOSTRAR mostrar 3)
Token   7: (T_STRING_LITERAL "Digite o primeiro valor:" 3)
Token   8: (TIPO_NUMERO numero 4)
Token   9: (T_IDENTIFICADOR a 4)
Token  10: (RECEBA = 4)
Token  11: (T_INT_LITERAL 10 4)
...
Token  54: (FECHA_CHAVES } 24)
Token  55: (FINALIZA_SESSAO FINALIZA_SESSAO 24)
Token  56: (T_EOF EOF 24)

====================================================================================================
Total de tokens: 56
====================================================================================================
```

---

### 5.5 Arquivo erros.txt

Exemplo de registro de erros de compilação:

```
====================================================================================================
ERRO DE COMPILAÇÃO - exemplo8_erro_declaracao_duplicada.to
Data/Hora: 2025-12-05 11:37:20
====================================================================================================

linha 7 - token 'idade': O identificador "idade" na linha 7 foi declarado anteriormente

====================================================================================================

====================================================================================================
ERRO DE COMPILAÇÃO - exemplo10_erro_tipos_incompativeis_aritmetica.to
Data/Hora: 2025-12-05 11:37:20
====================================================================================================

linha 7: Operador "*" requer operandos do tipo "numero", mas recebeu "numero" e "texto"

====================================================================================================

====================================================================================================
ERRO DE COMPILAÇÃO - exemplo7_erro_divisao_por_zero.to
Data/Hora: 2025-12-05 11:37:20
====================================================================================================

linha 4: Divisão por zero na linha 4

====================================================================================================
```

---

### 5.6 Arquivo arvore_sintatica.txt

Exemplo de AST gerada para um programa válido:

```
====================================================================================================
ÁRVORE SINTÁTICA ABSTRATA (AST) - exemplo3_contem_digito.to
Data/Hora: 2025-12-05 11:37:20
====================================================================================================

NoInterno(op="sessao",
nome=
    NoFolha(op="T_STRING_LITERAL", valor="Exemplo 3: Verificar se número contém dígito", linha=1),
statementList=
    NoInterno(op="statementList",
    statement=
        NoInterno(op="coreFunction",
        funcao=
            NoFolha(op="FUNC_MOSTRAR", valor="mostrar", linha=2),
        argumentList=
            NoInterno(op="argumentList",
            expression=
                NoFolha(op="T_STRING_LITERAL", valor="=== Verificar Dígito em Número ===", linha=2),
            prox=
                None
            )
        ),
    prox=
        NoInterno(op="statementList",
        statement=
            NoInterno(op="variableDeclaration",
            tipo=
                NoFolha(op="TIPO_NUMERO", valor="numero", linha=4),
            id=
                NoFolha(op="T_IDENTIFICADOR", valor="x", linha=4),
            expressao=
                NoFolha(op="T_INT_LITERAL", valor="12345", linha=4)
            ),
        prox=
            NoInterno(op="statementList",
            statement=
                NoInterno(op="ifStatement",
                expression=
                    NoInterno(op="binaryOp",
                    operador=
                        NoFolha(op="MENOR", valor="<", linha=9),
                    esquerda=
                        NoFolha(op="T_IDENTIFICADOR", valor="y", linha=9),
                    direita=
                        NoFolha(op="T_INT_LITERAL", valor="0", linha=9)
                    ),
                statementList=
                    ...
                )
            )
        )
    )
)

====================================================================================================
FIM DA ÁRVORE SINTÁTICA
====================================================================================================
```

---

### 5.7 Resumo dos Testes

| Categoria | Total | Sucesso | Falha Esperada |
|-----------|-------|---------|----------------|
| Testes Positivos | 6 | 6 ✅ | - |
| Erros Sintáticos | 3 | - | 3 ✅ |
| Erros Semânticos (Declarações) | 3 | - | 3 ✅ |
| Erros Semânticos (Tipos) | 5 | - | 5 ✅ |
| Erros Semânticos (Divisão por Zero) | 2 | - | 2 ✅ |
| **Total** | **19** | **6** | **13** |

Todos os testes passaram conforme esperado, validando o funcionamento correto do compilador TOYA em suas quatro fases de análise.

---

## 6. Decisões Técnicas Fundamentais

Esta seção documenta as principais decisões arquiteturais e de design tomadas durante o desenvolvimento do compilador TOYA.

### 6.1 Escolha da Linguagem de Implementação

| Decisão | Python 3.12 |
|---------|-------------|
| **Justificativa** | Facilidade de prototipagem, suporte nativo a estruturas de dados complexas (dicionários, listas), manipulação de strings e expressões regulares |
| **Trade-off** | Performance inferior a linguagens compiladas (C/C++, Rust), porém adequada para o escopo do projeto |
| **Alternativas consideradas** | Java (verboso demais), JavaScript (conflito com target de transpilação), Rust (curva de aprendizado) |

### 6.2 Arquitetura do Compilador

| Decisão | Pipeline em 4 fases separadas |
|---------|-------------------------------|
| **Justificativa** | Modularidade, testabilidade independente, facilidade de manutenção e extensão |
| **Implementação** | Cada fase é uma classe independente (`AnalisadorLexico`, `AnalisadorSintatico`, `AnalisadorSemantico`, `GeradorCodigo`) |
| **Trade-off** | Overhead de comunicação entre fases vs. facilidade de debug e evolução incremental |

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    Léxico    │───►│   Sintático  │───►│   Semântico  │───►│   Gerador    │
│  (Tokens)    │    │    (AST)     │    │   (Tabela)   │    │ (JavaScript) │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
```

### 6.3 Tabela de Símbolos com Dicionário Python

| Decisão | Dicionário Python (`dict`) como estrutura principal |
|---------|-----------------------------------------------------|
| **Justificativa** | Acesso O(1) por nome, implementação nativa eficiente, facilidade de serialização |
| **Estrutura** | `{ "nome_variavel": NoTabela(nome, tipo, valor) }` |
| **Trade-off** | Escopo único (sem suporte a escopos aninhados) vs. simplicidade de implementação |

### 6.4 Transpilação para JavaScript

| Decisão | JavaScript como linguagem-alvo (transpilação) |
|---------|-----------------------------------------------|
| **Justificativa** | Execução direta no navegador (Electron), integração com Web Bluetooth API, ecossistema de eventos do DOM |
| **Alternativas consideradas** | Bytecode customizado (complexidade excessiva), WebAssembly (incompatível com APIs do navegador) |
| **Benefícios** | Debug facilitado, execução assíncrona nativa (`async/await`), integração com sensores BLE |

### 6.5 Código de Três Endereços (TAC)

| Decisão | Geração de código intermediário com TAC |
|---------|----------------------------------------|
| **Justificativa** | Simplificação de expressões complexas, facilita otimizações futuras, código gerado mais legível |
| **Implementação** | Variáveis temporárias `_toya_t0`, `_toya_t1`, etc. |
| **Exemplo** | `a + b * c` → `_toya_t0 = b * c; _toya_t1 = a + _toya_t0;` |

```python
def gerar_temp(self):
    temp_name = f"_toya_t{self.temp_counter}"
    self.temp_counter += 1
    return temp_name
```

### 6.6 Sistema de Tipos Estático

| Decisão | Tipagem estática explícita obrigatória |
|---------|----------------------------------------|
| **Tipos suportados** | `numero`, `texto`, `logico`, `dedo` |
| **Justificativa** | Detecção de erros em tempo de compilação, segurança para contexto clínico |
| **Trade-off** | Menor flexibilidade vs. maior confiabilidade |

### 6.7 Padrão Visitor para Geração de Código

| Decisão | Padrão Visitor para percorrer a AST |
|---------|-------------------------------------|
| **Justificativa** | Separação clara entre estrutura (AST) e operações (geração de código) |
| **Implementação** | Métodos `visitar_*` para cada tipo de nó |
| **Extensibilidade** | Novos nós podem ser adicionados sem modificar visitadores existentes |

### 6.8 API REST com FastAPI

| Decisão | FastAPI para exposição do compilador |
|---------|--------------------------------------|
| **Justificativa** | Performance assíncrona, documentação automática (Swagger), validação de tipos com Pydantic |
| **Endpoints** | `/analyze`, `/parse`, `/semantic`, `/compile`, `/generate` |
| **Trade-off** | Dependência de servidor Python vs. possibilidade de compilação client-side |

### 6.9 Funções Nativas Integradas

| Decisão | 12 funções nativas específicas para reabilitação |
|---------|--------------------------------------------------|
| **Categorias** | Core (`mostrar`, `esperar`, `entrada`), Luva (`conectar_luva`, `calibrar_luva`), Exercícios (`criar_exercicio`, `executar_exercicio`) |
| **Justificativa** | Abstração do hardware para terapeutas, código TOYA focado no domínio clínico |
| **Implementação** | Transpilação direta para JavaScript com Web Bluetooth API |

### 6.10 Tratamento de Erros com Exceções Tipadas

| Decisão | Três tipos de exceções especializadas |
|---------|---------------------------------------|
| **Exceções** | `LexicalException`, `SyntaxException`, `SemanticException` |
| **Justificativa** | Mensagens de erro específicas por fase, facilita debug e feedback ao usuário |
| **Informações** | Linha, coluna, token problemático, arquivo fonte |

---

## 7. Limitações Atuais

Esta seção documenta as limitações conhecidas do compilador TOYA na versão atual (Sprint 4).

### 7.1 Limitações de Linguagem

| Limitação | Descrição | Impacto | Workaround |
|-----------|-----------|---------|------------|
| **Escopo único** | Não há suporte a escopos aninhados (funções, blocos internos) | Todas as variáveis são globais dentro da sessão | Usar nomes únicos com prefixos descritivos |
| **Sem funções definidas pelo usuário** | Apenas funções nativas são suportadas | Código repetitivo não pode ser abstraído | Repetir código ou usar `repita` |
| **Sem arrays/listas** | Tipo de dado de coleção não implementado | Impossível armazenar múltiplos valores | Usar variáveis individuais (`x1`, `x2`, `x3`) |
| **Sem estruturas/objetos** | Tipos compostos não suportados | Dados complexos precisam de múltiplas variáveis | Convenção de nomes (`paciente_nome`, `paciente_idade`) |
| **Sem operadores `>=` e `<=`** | Apenas `>`, `<`, `==`, `!=` implementados | Comparações "maior ou igual" requerem lógica adicional | Usar `(x > 5) OU (x == 5)` |

### 7.2 Limitações de Análise Semântica

| Limitação | Descrição | Impacto |
|-----------|-----------|---------|
| **Divisão por zero apenas literal** | Detecta `x / 0` mas não `x / y` onde `y = 0` | Erros de divisão por zero em runtime |
| **Sem análise de fluxo** | Não detecta variáveis não inicializadas em caminhos condicionais | `se (cond) { x = 1 }; mostrar x` pode falhar |
| **Sem verificação de alcançabilidade** | Código após `retorna` não gera warning | Código morto não é detectado |
| **Sem inferência de tipos** | Tipos devem ser explícitos em todas as declarações | Verbosidade no código TOYA |

### 7.3 Limitações de Geração de Código

| Limitação | Descrição | Impacto |
|-----------|-----------|---------|
| **Sem otimizações** | Código gerado não passa por otimizador | JavaScript mais verboso que necessário |
| **Variáveis temporárias excessivas** | TAC gera muitas variáveis intermediárias | Performance ligeiramente reduzida |
| **Sem minificação** | Código JavaScript não é compactado | Arquivos maiores que o necessário |
| **Dependência de `window`** | Variáveis globais usam objeto `window` | Incompatível com Node.js/Workers |

### 7.4 Limitações de Hardware/Bluetooth

| Limitação | Descrição | Impacto |
|-----------|-----------|---------|
| **Dispositivo fixo** | UUID do serviço BLE hardcoded | Apenas funciona com luva específica (E32ZE) |
| **Sem reconexão automática** | Perda de conexão requer reinício da sessão | Sessões interrompidas precisam recomeçar |
| **5 sensores fixos** | Mapeamento `sensor0` a `sensor4` hardcoded | Não suporta luvas com mais/menos sensores |
| **Sem calibração persistente** | Calibração perdida ao desconectar | Recalibração necessária a cada conexão |

### 7.5 Limitações de API

| Limitação | Descrição | Impacto |
|-----------|-----------|---------|
| **Sem cache** | Cada requisição recompila do zero | Latência em compilações repetidas |
| **Sem compilação incremental** | Alteração mínima recompila tudo | Ineficiente para edição iterativa |
| **Limite de tamanho** | Códigos muito grandes podem timeout | Sessões extensas podem falhar |
| **Sem rate limiting** | API vulnerável a sobrecarga | Possível DoS em produção |

### 7.6 Limitações de Erros

| Limitação | Descrição | Impacto |
|-----------|-----------|---------|
| **Apenas primeiro erro** | Compilação para no primeiro erro encontrado | Múltiplos erros requerem correções iterativas |
| **Sem sugestões de correção** | Mensagens indicam problema mas não solução | Usuários iniciantes podem ter dificuldade |
| **Sem modo de recuperação** | Parser não tenta continuar após erro sintático | Menos informação sobre erros subsequentes |

### 7.7 Tabela Resumo de Limitações

| Categoria | Críticas | Altas | Médias | Baixas |
|-----------|----------|-------|--------|--------|
| Linguagem | 0 | 2 | 3 | 0 |
| Semântica | 0 | 1 | 3 | 0 |
| Geração | 0 | 0 | 2 | 2 |
| Hardware | 1 | 2 | 1 | 0 |
| API | 0 | 1 | 2 | 1 |
| Erros | 0 | 1 | 1 | 1 |
| **Total** | **1** | **7** | **12** | **4** |


---

## 8. Vídeo de Demonstração

Para uma demonstração prática do compilador TOYA em funcionamento, assista ao vídeo abaixo:

**Link do vídeo**: [https://youtu.be/MOGKi3wSjt0](https://youtu.be/MOGKi3wSjt0)
