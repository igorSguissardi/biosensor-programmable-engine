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

## 5. Vídeo de Demonstração

Para uma demonstração prática do compilador TOYA em funcionamento, assista ao vídeo abaixo:

**Link do vídeo**: [https://youtu.be/MOGKi3wSjt0](https://youtu.be/MOGKi3wSjt0)
