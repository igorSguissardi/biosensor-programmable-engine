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

## 3. Implementação em Python

### 3.1 Organização de Pastas e Módulos

O compilador TOYA está organizado em uma estrutura modular que separa claramente cada fase do processo de compilação. Esta arquitetura facilita a manutenção, extensão e compreensão do código.

**Estrutura de Diretórios**:

```
src/compilador/
├── analisador-lexico/
│   ├── AnalisadorLexico.py        # Scanner manual, tokenização
│   ├── ClassesAuxiliares.py       # Token, LexicalException
│   ├── test_all_cases.py          # Testes automatizados do léxico
│   └── __pycache__/               # Bytecode compilado Python
│
├── analisador-sintatico/
│   ├── AnalisadorSintatico.py     # Parser descendente recursivo
│   ├── ClassesAuxiliares.py       # NoInterno, NoFolha, SyntaxException
│   └── __pycache__/
│
├── analisador-semantico/
│   ├── AnalisadorSemantico.py     # Validação semântica e tipos
│   └── ClassesAuxiliares.py       # NoTabela, SemanticException
│
├── gerador-codigo/
│   └── GeradorCodigo.py           # Transpilador TOYA → JavaScript
│
└── api/
    ├── main.py                    # API FastAPI (endpoints REST)
    ├── requirements.txt           # Dependências do projeto
    ├── Dockerfile                 # Containerização
    ├── start.sh                   # Script de inicialização
    ├── start-uv.sh                # Script com UV package manager
    └── __pycache__/
```

**Descrição dos Módulos**:

#### 3.1.1 Analisador Léxico (`analisador-lexico/`)

- **`AnalisadorLexico.py`**: Implementa a tokenização manual (sem regex ou bibliotecas externas). Contém a tabela de símbolos, métodos para remoção de comentários e geração de tokens.
  
- **`ClassesAuxiliares.py`**: Define as estruturas de dados fundamentais:
  - `Token`: Classe para representar tokens (tipo, valor, linha)
  - `LexicalException`: Exceção customizada para erros léxicos
  - `tokens_para_texto()`: Função auxiliar para converter tokens em texto legível

#### 3.1.2 Analisador Sintático (`analisador-sintatico/`)

- **`AnalisadorSintatico.py`**: Implementa parser descendente recursivo. Cada método corresponde a uma produção da gramática TOYA (ex: `programa()`, `sessao()`, `statement()`, `expression()`).

- **`ClassesAuxiliares.py`**: Define estruturas para AST:
  - `NoFolha`: Representa nós terminais (tokens, literais)
  - `NoInterno`: Representa nós não-terminais (expressões, statements)
  - `SyntaxException`: Exceção para erros sintáticos

#### 3.1.3 Analisador Semântico (`analisador-semantico/`)

- **`AnalisadorSemantico.py`**: Implementa o padrão Visitor para percorrer a AST. Realiza verificações de tipos, declarações e escopo. Constrói e mantém a tabela de símbolos.

- **`ClassesAuxiliares.py`**: Define estruturas para análise semântica:
  - `NoTabela`: Representa entrada na tabela de símbolos
  - `SemanticException`: Exceção para erros semânticos

#### 3.1.4 Gerador de Código (`gerador-codigo/`)

- **`GeradorCodigo.py`**: Transpila AST para JavaScript. Implementa padrão Visitor, gerencia indentação, gera código de três endereços (TAC) e cria sistema de eventos para integração com IDE.

#### 3.1.5 API REST (`api/`)

- **`main.py`**: Servidor FastAPI que expõe o compilador via endpoints HTTP. Gerencia uploads de arquivos, orquestra as fases de compilação e retorna respostas JSON ou arquivos JavaScript.

- **`requirements.txt`**: Lista todas as dependências Python necessárias.

- **`Dockerfile`**: Configuração para containerização com Docker.

### 3.2 Dependências e Bibliotecas

O compilador TOYA utiliza um conjunto mínimo de dependências externas, priorizando a implementação manual das fases de compilação.

#### 3.2.1 Dependências Principais

**FastAPI** (`fastapi==0.109.0`)
- Framework web moderno para construção de APIs REST
- Suporte nativo a async/await para operações assíncronas
- Validação automática de dados com Pydantic
- Documentação automática (Swagger/OpenAPI)
- **Uso**: Expor o compilador via HTTP, gerenciar rotas e respostas

**Uvicorn** (`uvicorn[standard]==0.27.0`)
- Servidor ASGI de alto desempenho
- Suporte a WebSockets (futuras extensões)
- Hot-reload para desenvolvimento
- **Uso**: Executar a aplicação FastAPI em produção

**Python Multipart** (`python-multipart==0.0.6`)
- Suporte a uploads de arquivos multipart/form-data
- Parsing de formulários HTML
- **Uso**: Receber arquivos `.to` via POST nos endpoints

#### 3.2.2 Bibliotecas Nativas Python

O compilador também utiliza bibliotecas padrão do Python:

- **`sys`**: Manipulação de paths e importação dinâmica de módulos
- **`os`**: Operações de sistema de arquivos
- **`importlib`**: Importação dinâmica para carregar módulos dos analisadores
- **`json`**: Serialização de AST e tabela de símbolos para JSON

#### 3.2.3 Instalação do Ambiente

**Pré-requisitos**:
- Python 3.8 ou superior
- pip (gerenciador de pacotes Python)

**Instalação das dependências**:

```bash
# Navegue até o diretório da API
cd src/compilador/api

# Instale as dependências
pip install -r requirements.txt
```

**Instalação alternativa com UV** (gerenciador de pacotes moderno):

```bash
# Instale o UV (se ainda não tiver)
pip install uv

# Instale as dependências com UV
uv pip install -r requirements.txt
```

#### 3.2.4 Executando o Compilador

O compilador TOYA fornece múltiplas formas de execução, desde um script automatizado até configurações manuais para desenvolvimento ou produção.

**Opção 1: Execução Automatizada (Recomendado)**

A forma mais simples de iniciar o compilador é utilizando o script `start.sh`, que automatiza todo o processo de configuração do ambiente:

```bash
# Navegue até o diretório da API
cd src/compilador/api

# Torne o script executável (apenas primeira vez)
chmod +x start.sh

# Execute o script
./start.sh
```

**O que o script `start.sh` faz automaticamente:**

1. **Valida o diretório**: Verifica se você está no diretório correto (`src/compilador/api`)
2. **Cria ambiente virtual**: Se não existir, cria um ambiente virtual Python isolado em `venv/`
3. **Ativa o ambiente**: Ativa o ambiente virtual automaticamente
4. **Instala dependências**: Atualiza o `pip` e instala todas as dependências do `requirements.txt`
5. **Inicia o servidor**: Executa o servidor Uvicorn com hot-reload habilitado

**Saída esperada:**

```
========================================
  Analisador Léxico - API Server
========================================

Criando ambiente virtual...
Ativando ambiente virtual...
Instalando dependências...

✓ Ambiente configurado com sucesso!

Iniciando servidor...
API disponível em: http://localhost:8000
Documentação em: http://localhost:8000/docs

INFO:     Will watch for changes in these directories: ['/path/to/api']
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using StatReload
INFO:     Started server process [12346]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

**Opção 2: Execução com UV Package Manager**

Para um gerenciamento de dependências mais rápido, utilize o script `start-uv.sh`:

```bash
cd src/compilador/api
./start-uv.sh
```

Este script utiliza o **UV**, um gerenciador de pacotes Python moderno e extremamente rápido (escrito em Rust), que pode ser até 10x mais rápido que o pip tradicional.

**Opção 3: Execução Manual**

Se preferir controle total sobre o processo, execute manualmente:

```bash
# 1. Navegue até o diretório
cd src/compilador/api

# 2. Crie e ative o ambiente virtual (primeira vez)
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate     # Windows

# 3. Instale as dependências
pip install --upgrade pip
pip install -r requirements.txt

# 4. Inicie o servidor com hot-reload
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Opção 4: Execução em Produção**

Para ambiente de produção, sem hot-reload e com múltiplos workers:

```bash
cd src/compilador/api
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

**Opção 5: Execução com Docker**

Para ambientes containerizados:

```bash
# 1. Build da imagem
cd src/compilador/api
docker build -t toya-compiler .

# 2. Executar container
docker run -d -p 8000:8000 --name toya-api toya-compiler

# 3. Ver logs
docker logs -f toya-api

# 4. Parar container
docker stop toya-api
```

**Verificação da Instalação**

Após iniciar o servidor, verifique se está funcionando:

**1. Healthcheck simples:**
```bash
curl http://localhost:8000/health
```

Resposta esperada:
```json
{
  "status": "healthy",
  "service": "TOYA Compiler API",
  "version": "2.0.0"
}
```

**2. Acesse a documentação interativa:**

Abra no navegador: `http://localhost:8000/docs`

Você verá a interface Swagger com todos os endpoints disponíveis:
- `POST /compile` - Compilação completa
- `POST /analyze` - Análise léxica
- `POST /parse` - Análise sintática
- `POST /semantic` - Análise semântica
- `POST /generate` - Geração de código JavaScript
- `GET /health` - Status do serviço

**3. Teste rápido via curl:**

```bash
# Criar um arquivo de teste
echo 'INICIA_SESSAO "Teste"
{
    numero x = 10
    mostrar(x)
}
FINALIZA_SESSAO' > teste.to

# Compilar via API
curl -X POST http://localhost:8000/compile \
  -F "file=@teste.to"
```

## 4. Processo de Análise

### 4.1 Analisador Léxico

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

### 4.2 Analisador Sintático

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

### 4.3 Analisador Semântico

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

### 4.4 Gerador de Código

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

## 5. Fluxo de Compilação Completo

O processo completo de compilação de um programa TOYA integra todas as fases do compilador em um fluxo sequencial. Primeiro, o código-fonte é lido de um arquivo com extensão `.to` e fornecido ao analisador léxico, que produz uma lista de tokens. Esta lista é então passada ao analisador sintático, que constrói a árvore sintática abstrata (AST). A AST é validada pelo analisador semântico, que também constrói a tabela de símbolos. Finalmente, o gerador de código recebe a AST validada e a tabela de símbolos para produzir código JavaScript executável.

**Fase 1 - Análise Léxica**: O código-fonte é lido e convertido em uma sequência de tokens. Comentários são removidos e caracteres inválidos geram `LexicalException`.

**Fase 2 - Análise Sintática**: A lista de tokens é validada contra a gramática TOYA. A AST é construída verificando delimitadores, precedência de operadores e estruturas bem formadas. Erros geram `SyntaxException`.

**Fase 3 - Análise Semântica**: A AST é percorrida para validar tipos, declarações e escopo. A tabela de símbolos é construída progressivamente. Erros como variáveis não declaradas ou incompatibilidades de tipo geram `SemanticException`.

**Fase 4 - Geração de Código**: A AST validada e a tabela de símbolos são utilizadas para produzir código JavaScript completo, incluindo conexão Bluetooth, sistema de eventos e todas as funções nativas.

---

## 6. Tratamento de Erros

O compilador TOYA implementa três categorias de exceções:

### 6.1 LexicalException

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

### 6.2 SyntaxException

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

### 6.3 SemanticException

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

## 7. Vídeo de Demonstração

Para uma demonstração prática do compilador TOYA em funcionamento, assista ao vídeo abaixo:

**Link do vídeo**: [https://youtu.be/MOGKi3wSjt0](https://youtu.be/MOGKi3wSjt0)
