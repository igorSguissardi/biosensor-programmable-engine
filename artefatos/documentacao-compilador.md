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

### 2.5. **Saídas intermediárias do compilador**

O compilador TOYA produz diferentes representações intermediárias ao longo do pipeline, utilizadas tanto para validação quanto para integração com a IDE e com o Vibe Coding:

- **Tokens (Python)**: lista de objetos `Token(tipo, valor, linha)` gerada pelo analisador léxico.
- **AST (Python)**: árvore sintática abstrata formada por nós `NoInterno` e `NoFolha`.
- **Tabela de Símbolos (Python)**: dicionário `nome → NoTabela`, contendo tipo, valor e estado de inicialização.
- **Representações em JSON**: serialização de tokens, AST e tabela de símbolos retornada pela API.
- **Código JavaScript**: saída final do compilador, executável no ambiente Web/Electron.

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
#### Mapeamento entre a especificação da linguagem e o lexer

O contrato entre a documentação da linguagem TOYA e o analisador léxico é estabelecido por meio da tabela interna de símbolos e das regras de reconhecimento de lexemas. Cada palavra-chave, operador ou literal definido na especificação da linguagem corresponde diretamente a um tipo de token no código do lexer.

Exemplos:
- Palavras-chave da linguagem (`numero`, `texto`, `se`, `repita`) são mapeadas para tokens do tipo `TIPO_*` ou palavras reservadas.
- Identificadores são reconhecidos como `T_IDENTIFICADOR`.
- Literais são classificados em tokens específicos (`T_INT_LITERAL`, `T_STRING_LITERAL`, `T_BOOL_LITERAL`).
- Operadores e delimitadores possuem tokens dedicados (`OP_SUM`, `ABRE_CHAVES`, etc.).

Qualquer alteração na especificação da linguagem deve ser refletida diretamente nesta tabela para manter a consistência entre documentação e compilador.

#### Pontos de extensão do analisador léxico

Para adicionar um novo token à linguagem TOYA, o mantenedor deve:

1. Definir o novo lexema e o tipo de token correspondente, seguindo a convenção de nomenclatura do projeto.
2. Adicionar o lexema à tabela de símbolos do lexer, caso seja uma palavra reservada.
3. Implementar a regra de reconhecimento caso se trate de um novo literal ou operador.
4. Criar testes automatizados que validem o reconhecimento correto do token e um caso de erro léxico associado.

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

#### Tratamento de erros sintáticos

O analisador sintático utiliza uma estratégia de falha imediata (fail-fast). Quando um token inesperado é encontrado, uma exceção `SyntaxException` é lançada imediatamente, interrompendo o processo de análise.

As mensagens de erro incluem:
- Linha onde o erro ocorreu
- Token encontrado
- Token esperado pela gramática

Essa abordagem simplifica a manutenção do parser e facilita a identificação precisa da origem do erro, sendo adequada ao contexto educacional e de uso terapêutico da linguagem TOYA.


#### Recuperação de erros (estado atual)

Nesta versão, o analisador sintático **não implementa recuperação de erros**: ao encontrar o primeiro token inesperado, ele lança uma `SyntaxException` e interrompe a análise (estratégia *fail-fast*). Essa decisão prioriza mensagens precisas e simplifica a manutenção do parser.

#### Fonte do formato da mensagem de erro

O formato padrão das mensagens de erro é centralizado no método `lancarErro(tipoEsperado)` (ou equivalente), que monta a exceção com:
- **linha** do erro (proveniente do token corrente),
- **token encontrado** (`tokenCorrente.tipo` e/ou `tokenCorrente.valor`),
- **token esperado** (argumento `tipoEsperado`),
- e uma mensagem descritiva curta para uso direto na IDE/API.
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

#### Relação entre regras semânticas e a documentação da linguagem

As regras semânticas implementadas no compilador TOYA refletem diretamente as restrições descritas na documentação da linguagem. Cada validação semântica corresponde a uma regra explícita da linguagem, garantindo que o comportamento definido teoricamente seja respeitado na implementação.

Exemplos de regras mapeadas:
- Tipagem estática de variáveis
- Proibição de uso antes da declaração
- Compatibilidade de tipos em operações
- Restrições específicas de estruturas de controle (`repita`, `se`)
- Validação de argumentos de funções nativas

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

#### Ambiente de execução do código gerado

O código JavaScript produzido pelo compilador TOYA foi projetado para execução em ambientes Web modernos ou aplicações Electron. Ele assume a disponibilidade das seguintes funcionalidades:

- Suporte a JavaScript ES6 ou superior
- APIs nativas como `EventTarget`, `CustomEvent`, `console.log`
- Execução assíncrona com `async/await`
- Suporte à Web Bluetooth API para integração com sensores (quando disponível)

Não há dependências externas obrigatórias no código gerado, o que simplifica sua execução e distribuição.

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

## 7. Integração com Vibe Coding (IA)

### 7.1 Visão Geral

A linguagem TOYA foi desenvolvida especificamente para **terapeutas ocupacionais** que não possuem formação técnica em programação. Para tornar a criação de exercícios terapêuticos ainda mais acessível, o sistema integra **Inteligência Artificial Generativa** através do **Vibe Coding** - um assistente inteligente que permite que terapeutas descrevam exercícios em linguagem natural e recebam código TOYA pronto para uso.

**Contexto de Uso:**

O terapeuta ocupacional, ao trabalhar com pacientes que utilizam uma luva com sensores de pressão, precisa criar exercícios personalizados para treinar força, coordenação e resistência dos dedos. Em vez de aprender toda a sintaxe da linguagem TOYA, o terapeuta pode simplesmente **descrever o exercício desejado** em português natural, e a IA gera automaticamente o código correspondente.

**Exemplo de Interação:**

```
Terapeuta escreve: "Crie um exercício onde o paciente precisa apertar o polegar 
e o indicador com pelo menos 3000 de força, repetindo 10 vezes"

IA retorna código TOYA:
INICIA_SESSAO "Exercício Polegar + Indicador" {
    numero exercicio_id = criar_exercicio("Pinça Digital", polegar, indicador)
    configurar_exercicio_forca(exercicio_id, 3000, 5000)
    repita (10) {
        executar_exercicio(exercicio_id)
        esperar(2000)
    }
    mostrar("Exercício concluído!")
}
FINALIZA_SESSAO
```

### 7.2 Arquitetura da Integração

O sistema Vibe Coding integra três componentes principais: a IDE (Electron JS), o Backend (NestJS) e o Compilador (FastAPI), além do serviço de IA (OpenAI GPT).

**Diagrama de Arquitetura:**

```

┌──────────────────┐
│   IDE (Electron) │
│                  │
│  ┌────────────┐  │
│  │  Editor de │  │
│  │  Texto     │  │  Terapeuta descreve
│  │  Natural   │  │  exercício em português
│  └─────┬──────┘  │
│        │         │
└────────┼─────────┘
         │ 1. POST /generate-code
         │    { prompt: "Crie exercício..." }
         ▼
┌──────────────────────────────┐
│  Backend NestJS              │
│  (API Intermediária)         │
│                              │
│  ┌────────────────────────┐  │
│  │ Validação e Sanitize   │  │
│  └───────────┬────────────┘  │
│              │               │
│              │ 2. OpenAI API Call
│              ▼               │
│  ┌────────────────────────┐  │
│  │  OpenAI GPT (LLM)      │  │
│  │                        │  │
│  │  Contexto:             │  │
│  │  - documentacao-       │  │
│  │    linguagem.md        │  │
│  │  - Exemplos TOYA       │  │
│  │  - Prompt do usuário   │  │
│  └───────────┬────────────┘  │
│              │               │
│              │ 3. Código TOYA gerado
│              ▼               │
│  ┌────────────────────────┐  │
│  │ Pós-processamento      │  │
│  │ e Validação            │  │
│  └───────────┬────────────┘  │
└──────────────┼───────────────┘
               │ 4. Retorno código
               ▼
┌──────────────────────────────┐
│   IDE (Electron)             │
│                              │
│  ┌────────────────────────┐  │
│  │  Editor de Código TOYA │  │
│  │  (código gerado)       │  │
│  └───────────┬────────────┘  │
│              │               │
│  ┌───────────┴────────────┐  │
│  │ Botão "Compilar"       │  │  Terapeuta valida
│  └───────────┬────────────┘  │  e compila
└──────────────┼───────────────┘
               │ 5. POST /compile
               │    { file: codigo.to }
               ▼
┌──────────────────────────────────┐
│  Compilador TOYA (FastAPI)       │
│                                  │
│  ┌──────────┐  ┌──────────────┐ │
│  │ Léxico   │→ │ Sintático    │ │
│  └──────────┘  └──────┬───────┘ │
│                       │         │
│  ┌──────────┐  ┌──────▼───────┐ │
│  │ Gerador  │← │ Semântico    │ │
│  └────┬─────┘  └──────────────┘ │
│       │                         │
└───────┼─────────────────────────┘
        │ 6. Retorno compilação
        │    { tokens, ast, codigo_js }
        ▼
┌──────────────────────────────┐
│   IDE (Electron)             │
│                              │
│  ┌────────────────────────┐  │
│  │ Código JavaScript      │  │
│  │ (pronto para executar) │  │
│  └────────────────────────┘  │
│                              │
│  ↓ Enviado para a luva       │
│                              │
│  ┌────────────────────────┐  │
│  │ Execução em Web        │  │
│  │ Bluetooth + Sensores   │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

### 7.3 Componentes da Arquitetura

#### 7.3.1 IDE (Electron JS)

A Interface de Desenvolvimento Integrada é construída com Electron JS e fornece:

**Interface Vibe Coding:**
- Campo de texto para descrição em linguagem natural
- Botão "Gerar Código" que aciona a IA
- Editor de código TOYA (Monaco Editor) para visualizar e editar o código gerado
- Validação visual do código (syntax highlighting)

**Interface de Compilação:**
- Botão "Compilar" para enviar código ao compilador
- Visualização de tokens, AST e erros
- Console de saída com feedback em tempo real

#### 7.3.2 Backend (NestJS)

O backend intermediário gerencia a comunicação entre a IDE e os serviços externos (OpenAI e Compilador).

**Endpoints Principais:**

**1. POST /api/ai/generate-code**

Recebe descrição em linguagem natural e retorna código TOYA gerado.


**2. POST /api/compiler/compile**

Proxy para o compilador FastAPI, adiciona logging e métricas

#### 7.3.3 Serviço OpenAI (LLM)

O backend utiliza a API da OpenAI (GPT-4) com configuração específica para geração de código TOYA.

**Construção do Contexto:**

O contexto enviado para a IA inclui a documentação completa da linguagem:

```typescript
async buildContext(): Promise<string> {
  // Carregar documentação da linguagem
  const docsPath = path.join(__dirname, '../../../artefatos/documentacao-linguagem.md');
  const docs = await fs.readFile(docsPath, 'utf-8');
  
  // Extrair seções relevantes (gramática, exemplos, funções)
  const context = this.extractRelevantSections(docs);
  
  return context;
}
```

### 7.4 Fluxo de Comunicação Detalhado

#### Fase 1: Geração de Código com IA

**1. Terapeuta Descreve Exercício (IDE → Backend)**

```
Entrada do usuário: "Quero um exercício onde o paciente aperta o polegar 
5 vezes com força entre 2000 e 4000"

HTTP Request:
POST http://localhost:3000/api/ai/generate-code
Content-Type: application/json

{
  "prompt": "Quero um exercício onde o paciente aperta o polegar 5 vezes...",
  "userId": "terapeuta-maria"
}
```

**2. Backend Processa e Chama OpenAI**

```
Backend monta prompt completo:
- System prompt com regras TOYA
- Documentação da linguagem (documentacao-linguagem.md)
- Exemplos de código
- Prompt do usuário

OpenAI API Request:
POST https://api.openai.com/v1/chat/completions
{
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "Você é um assistente especializado em TOYA..."
    },
    {
      "role": "user",
      "content": "Quero um exercício onde o paciente aperta..."
    }
  ]
}
```

**3. OpenAI Retorna Código Gerado**

```
OpenAI Response:
{
  "choices": [{
    "message": {
      "content": "INICIA_SESSAO \"Exercício Polegar\"\n{\n    numero ex = criar_exercicio(\"Força Polegar\", polegar)\n    configurar_exercicio_forca(ex, 2000, 4000)\n    repita (5) {\n        executar_exercicio(ex)\n        esperar(2000)\n    }\n    mostrar(\"Exercício concluído!\")\n}\nFINALIZA_SESSAO"
    }
  }]
}
```

**4. Backend Valida e Retorna para IDE**

```
Backend Response:
HTTP 200 OK
{
  "success": true,
  "code": "INICIA_SESSAO \"Exercício Polegar\"\n{\n    numero ex = criar_exercicio(\"Força Polegar\", polegar)\n    configurar_exercicio_forca(ex, 2000, 4000)\n    repita (5) {\n        executar_exercicio(ex)\n        esperar(2000)\n    }\n    mostrar(\"Exercício concluído!\")\n}\nFINALIZA_SESSAO",
  "warnings": []
}
```

#### Fase 2: Compilação e Validação

**5. Terapeuta Valida e Compila (IDE → Backend → Compilador)**

```
Usuário clica em "Compilar"

HTTP Request (IDE → Backend):
POST http://localhost:3000/api/compiler/compile
Content-Type: multipart/form-data

file: exercicio.to (código gerado pela IA)

Backend proxy para Compilador:
POST http://localhost:8000/compile
Content-Type: multipart/form-data

file: exercicio.to
```

**6. Compilador Processa e Retorna**

```
Compilador Response:
HTTP 200 OK
{
  "success": true,
  "filename": "exercicio.to",
  "lexical_analysis": {
    "total_tokens": 42,
    "tokens": [
      {"tipo": "INICIA_SESSAO", "valor": "INICIA_SESSAO", "linha": 1},
      {"tipo": "T_STRING_LITERAL", "valor": "Exercício Polegar", "linha": 1},
      ...
    ]
  },
  "syntactic_analysis": {
    "ast": {
      "tipo": "NoInterno",
      "op": "sessao",
      "filhos": {...}
    }
  },
  "semantic_analysis": {
    "tabela_simbolos": {
      "ex": {"tipo": "numero", "valor": null}
    }
  },
  "codigo_gerado": "(async () => {\n  // Sistema de Eventos TOYA\n  ...\n})();"
}
```

**7. IDE Exibe Resultado e Prepara Execução**

```
IDE recebe código JavaScript e:
1. Exibe feedback visual (tokens, AST)
2. Mostra mensagens de sucesso/erro
3. Disponibiliza código JS para execução
4. Permite envio para luva via Web Bluetooth
```

### 7.5 Vantagens da Integração com IA

**1. Acessibilidade Aumentada**
- Terapeutas sem conhecimento de programação podem criar exercícios complexos
- Reduz curva de aprendizado da linguagem TOYA

**2. Produtividade**
- Geração rápida de código (segundos)
- Reduz tempo de desenvolvimento de exercícios

**3. Validação Dupla**
- IA gera código baseado em documentação
- Compilador valida sintaxe e semântica

**4. Iteração Rápida**
- Terapeuta pode refinar descrição e gerar novamente
- Edição manual do código gerado é possível

**5. Documentação como Fonte de Verdade**
- IA sempre usa documentação atualizada como contexto
- Garante consistência entre documentação e código gerado

### 7.6 Limitações e Considerações

**1. Validação Humana Necessária**
- Código gerado pela IA deve sempre ser validado pelo terapeuta
- IA pode gerar código sintaticamente correto mas logicamente incorreto

**2. Dependência de Serviço Externo**
- Requer conexão com internet para OpenAI API
- Custos associados ao uso da API

**3. Variabilidade nas Respostas**
- IA pode gerar soluções diferentes para mesma descrição
- Temperature baixa (0.3) ajuda mas não elimina variabilidade

**4. Limitações de Contexto**
- IA tem limite de tokens para documentação
- Descrições muito complexas podem confundir o modelo

### 7.7. Formato de diagnostics retornado à IDE

Além do retorno completo de `/compile` (tokens, AST, tabela de símbolos e JavaScript), a IDE pode trabalhar com um formato padronizado de diagnóstico para exibição rápida de erros e feedback ao terapeuta, independentemente da fase em que o erro ocorreu.

**Contrato sugerido de diagnóstico (sucesso/erro):**
```json
{
  "success": false,
  "stage": "lexico | sintatico | semantico | geracao",
  "message": "Mensagem curta e descritiva para o usuário",
  "filename": "exercicio.to",
  "line": 12,
  "column": 8,
  "token": {
    "tipo": "T_IDENTIFICADOR",
    "valor": "contador"
  },
  "details": {
    "expected": "FECHA_CHAVES",
    "found": "FINALIZA_SESSAO"
  }
}
``` 
Observações:

* stage permite que a IDE categorize e colore o erro (ex.: “Erro Sintático”).

* line e column facilitam highlight no editor (Monaco Editor).

* details é opcional e varia por fase (ex.: expected/found em sintaxe; tipoEsperado/tipoRecebido em semântica).

* Quando success=true, o payload pode incluir o retorno completo de /compile ou um subconjunto (ex.: apenas codigo_gerado).



---

## 8. Vídeo de Demonstração

Para uma demonstração prática do compilador TOYA em funcionamento, assista ao vídeo abaixo:

**Link do vídeo**: [https://youtu.be/MOGKi3wSjt0](https://youtu.be/MOGKi3wSjt0)

## 9. Guia de Extensão

Esta seção fornece orientações para estender o compilador TOYA com novas construções ou regras semânticas.

### 9.1 Processo de Adição de Nova Construção

Adicionar uma construção requer modificações em 5 fases:

```
1. Analisador Léxico    → Adicionar tokens
2. Analisador Sintático → Adicionar produção gramatical  
3. Analisador Semântico → Adicionar validações
4. Gerador de Código    → Adicionar transpilação
5. Testes              → Criar casos válidos/inválidos
```

#### Exemplo: Loop `para...de...ate`

**Sintaxe proposta**:
```to
para i de 1 ate 10 {
    mostrar(i)
}
```

**Fase 1: Léxico** (`AnalisadorLexico.py`)

```python
self.tabelaSimbolos = {
    # ... tokens existentes ...
    "para": "PARA",
    "de": "DE",
    "ate": "ATE",
}
```

**Fase 2: Sintático** (`AnalisadorSintatico.py`)

```python
def statement(self):
    # ... condições existentes ...
    elif self.tokenCorrente.tipo == "PARA":
        return self.paraStatement()

def paraStatement(self):
    """para → PARA id DE expr ATE expr { stmtList }"""
    self.comparar("PARA")
    variavel = self.comparar("T_IDENTIFICADOR")
    self.comparar("DE")
    inicio = self.expression()
    self.comparar("ATE")
    fim = self.expression()
    self.comparar("ABRE_CHAVES")
    corpo = self.statementList()
    self.comparar("FECHA_CHAVES")
    
    return NoInterno(op="paraStatement", variavel=variavel, 
                     inicio=inicio, fim=fim, corpo=corpo)
```

**Fase 3: Semântico** (`AnalisadorSemantico.py`)

```python
def analisar_paraStatement(self, no):
    """Valida: variável não duplicada, expressões numéricas"""
    variavel = no.d["variavel"]
    
    if variavel.valor in self.tabela:
        raise SemanticException(
            f'Variável "{variavel.valor}" já declarada', variavel.linha)
    
    if self.inferir_tipo(no.d["inicio"]) != "numero":
        raise SemanticException(
            'Expressão inicial deve ser tipo "numero"', variavel.linha)
    
    if self.inferir_tipo(no.d["fim"]) != "numero":
        raise SemanticException(
            'Expressão final deve ser tipo "numero"', variavel.linha)
    
    self.tabela[variavel.valor] = NoTabela(
        nome=variavel.valor, tipo="numero", inicializada=True)
    
    self.analisar_statementList(no.d["corpo"])

# Registrar no dispatcher
def analisar(self, no=None):
    # ... casos existentes ...
    elif tipo == "paraStatement":
        self.analisar_paraStatement(no)
```

**Fase 4: Gerador** (`GeradorCodigo.py`)

```python
def gerar_paraStatement(self, no):
    """Transpila para for JavaScript"""
    var = no.d["variavel"].valor
    inicio = self.gerar_expressao(no.d["inicio"])
    fim = self.gerar_expressao(no.d["fim"])
    
    indent = "  " * self.nivel_indentacao
    codigo = f"{indent}for (let {var} = {inicio}; {var} <= {fim}; {var}++) {{\n"
    
    self.nivel_indentacao += 1
    codigo += self.gerar_statementList(no.d["corpo"])
    self.nivel_indentacao -= 1
    
    codigo += f"{indent}}}\n"
    return codigo

# Registrar no dispatcher
def gerar(self, no=None):
    # ... casos existentes ...
    elif tipo == "paraStatement":
        return self.gerar_paraStatement(no)
```

**Fase 5: Testes**

```to
// testes/para/01_valido.to
INICIA_SESSAO "Teste" {
    para i de 1 ate 5 { mostrar(i) }
}
FINALIZA_SESSAO

// testes/para/02_erro_tipo.to
INICIA_SESSAO "Erro" {
    para i de "texto" ate 5 { }  // ERRO: tipo inválido
}
FINALIZA_SESSAO
```

### 9.2 Adicionando Regra Semântica

**Exemplo: Divisão por zero em tempo de compilação**

```python
# Em AnalisadorSemantico.py, método inferir_tipo()
def inferir_tipo(self, no):
    # ... código existente ...
    elif no.op == "binaryOp":
        operador = no.d["operador"].valor
        direita = no.d["direita"]
        
        # NOVA REGRA
        if operador in ["/", "%"] and isinstance(direita, NoFolha):
            if direita.op == "T_INT_LITERAL" and int(direita.valor) == 0:
                raise SemanticException(
                    'Divisão por zero detectada', direita.linha)
```

### 9.3 Checklist de Extensão

#### Nova Construção Sintática
- [ ] Léxico: Adicionar tokens em `tabelaSimbolos`
- [ ] Sintático: Implementar método parser e registrar dispatcher
- [ ] Semântico: Implementar validação e registrar dispatcher
- [ ] Gerador: Implementar transpilação e registrar dispatcher
- [ ] Documentação: Atualizar `documentacao-linguagem.md` e `documentacao-compilador.md`
- [ ] Testes: Mínimo 3 casos válidos + casos de erro (léxico, sintático, semântico)

#### Nova Regra Semântica
- [ ] Semântico: Implementar validação com mensagem clara
- [ ] Documentação: Atualizar seção de Semântica
- [ ] Testes: Casos que violam e respeitam a regra

### 9.4 Boas Práticas

**Nomenclatura**:
- Tokens: `TIPO_*`, `T_*_LITERAL`, `OP_*`, palavras-chave em MAIÚSCULAS
- Parser: Sufixos `Statement` ou `Expression`
- AST: Nomes descritivos (`op="paraStatement"`, filhos semânticos)

**Mensagens de Erro**:
```python
# ✗ Ruim
raise SemanticException("Erro de tipo")

# ✓ Bom
raise SemanticException(
    f'Operador "{op}" requer "numero", mas recebeu "{tipo1}" e "{tipo2}"',
    linha
)
```

**Testes Mínimos**:
1. Caso trivial (uso básico)
2. Caso complexo (expressões aninhadas)
3. Caso de borda (valores extremos)
4. Erros léxico, sintático e semântico

## 10. Testes

A validação do compilador TOYA é realizada principalmente por meio de uma suíte de testes automatizados baseada em **pytest**, projetada para exercitar o pipeline completo (léxico → sintático → semântico → geração de código), além de cobrir cenários de erro esperado e aplicações associadas a sensores. Esses testes são a principal referência para manutenção contínua do compilador, pois garantem que alterações em qualquer módulo não quebrem o contrato de entrada/saída entre as fases e preservem o comportamento esperado do sistema.

A suíte automatizada encontra-se em [`testes/automated/`](../testes/automated) e está organizada por responsabilidades, com arquivos dedicados a cada etapa do compilador e a testes de integração end-to-end. Em complemento, o diretório [`testes/`](../testes) contém os programas de entrada em TOYA (`.to`) utilizados pelos testes, incluindo casos válidos, casos de erro e aplicações com sensores. As evidências de execução (logs e transpilados) são armazenadas em [`testes/logs_execucao/`](../testes/logs_execucao) e [`testes/transpiled/`](../testes/transpiled), respectivamente, permitindo auditoria e rastreabilidade entre entrada, processamento e saída.

### 10.1. Como executar os testes automatizados

A partir da raiz do repositório, recomenda-se ativar o ambiente virtual utilizado no projeto e, em seguida, executar a suíte completa:

```bash
source src/compilador/venv/bin/activate
PYTHONPATH=src pytest testes/automated -vv -s
```

Caso deseje preservar a saída completa do pytest em arquivo (incluindo métricas de tokens, símbolos e linhas de JavaScript geradas nos casos de sensores/aplicações), é possível redirecionar a execução:

```bash
PYTHONPATH=src pytest testes/automated -vv -s | tee testes/logs_execucao/execucoes_pytest.txt
```

Além da suíte do pytest, existe um script auxiliar para geração de logs intermediários e artefatos de inspeção (tokens, árvore sintática, tabela de símbolos e erros), útil durante depuração e manutenção:

```bash
python3 testes/executar_testes.py
```

### 10.2. Estrutura e objetivo dos arquivos de teste

Os testes estão divididos em arquivos com escopo claro, facilitando manutenção e isolamento de regressões:

* [`test_analisador_lexico.py`](../testes/automated/test_analisador_lexico.py): valida tokenização e erros léxicos (ex.: string não fechada, número mal formatado, caractere inválido), garantindo mensagens com localização (linha/coluna) quando aplicável.
* [`test_analisador_sintatico.py`](../testes/automated/test_analisador_sintatico.py): valida a construção da AST e a detecção de erros sintáticos (tokens inesperados, estrutura incorreta, ausências de palavras-chave obrigatórias como `RECEBA`, e fechamento incorreto de blocos).
* [`test_analisador_semantico.py`](../testes/automated/test_analisador_semantico.py): valida regras semânticas e tipagem (declaração prévia, redeclaração, incompatibilidade de tipos em operações e atribuições, divisão por zero literal, regras específicas como `repita` com valores inválidos).
* [`test_gerador_codigo.py`](../testes/automated/test_gerador_codigo.py): valida a geração de JavaScript para casos válidos, verificando a consistência do código gerado (estrutura de sessão, eventos e presença dos blocos essenciais).
* [`test_compilador_pipeline.py`](../testes/automated/test_compilador_pipeline.py): testes de integração do pipeline completo, garantindo que programas válidos atravessem todas as fases e que erros em cada etapa sejam corretamente propagados e reportados.
* [`test_sensores_aplicacoes.py`](../testes/automated/test_sensores_aplicacoes.py): valida programas relacionados a sensores e aplicações completas, exercitando o pipeline end-to-end em cenários mais extensos e realistas (ex.: `sensores/luva.to`, `sensores/copo.to`, `sensores/dedal.to`, `sensores/botao.to`, e aplicações em `aplicacoes/`).

### 10.3. Conjunto mínimo de casos de teste (sucesso e erros esperados)

Para garantir cobertura mínima e evitar regressões, recomenda-se manter ao menos:

1. **Casos de sucesso (pipeline completo)**: programas válidos que percorrem léxico, sintático, semântico e geração de código, produzindo JavaScript sem exceções. Exemplos típicos incluem programas em `testes/exemplo1_menor_tres.to`, `testes/exemplo2_pa.to`, `testes/exemplo4_entrada_while.to` e exemplos adicionais de sessão e operadores.
2. **Erro léxico**: pelo menos um caso com string não fechada, número mal formatado e caractere inválido (ex.: `testes/pseudocodigos/04_string_nao_fechada_errado.to`, `05_numero_mal_formatado_errado.to`, `06_caractere_invalido_errado.to`).
3. **Erro sintático**: casos com token inesperado ou estrutura incompleta (ex.: ausência de fechamento de chaves, ausência de `RECEBA`), como em `testes/exemplo1_menor_tres_erro.to`, `testes/exemplo2_pa_erro.to` e `testes/exemplo3_contem_digito_erro.to`.
4. **Erro semântico**: casos envolvendo variáveis não declaradas, redeclaração e incompatibilidade de tipos (ex.: `testes/exemplo6_erro_semantico_variaveis.to`, `testes/exemplo8_erro_declaracao_duplicada.to`, `testes/exemplo5_erro_semantico_tipo.to`).
5. **Sensores/aplicações**: ao menos um caso realista com sensores (ex.: `testes/sensores/luva.to`) e um caso de aplicação com loop (ex.: `testes/aplicacoes/exemplo3_loops.to`), garantindo que a complexidade do domínio RehabSense continue suportada.

### 10.4. Artefatos e evidências geradas

Os testes produzem evidências úteis para manutenção e auditoria do pipeline:

* **Log consolidado do pytest** (quando redirecionado): `testes/logs_execucao/execucoes_pytest.txt`, contendo a lista de testes executados, status e métricas reportadas.
* **Logs intermediários gerados pelo script auxiliar**: `testes/logs_execucao/tokens.txt`, `arvore_sintatica.txt`, `notabela.txt`, `erros.txt`.
* **Código transpilado para casos válidos**: arquivos `.js` em `testes/transpiled/`, permitindo inspeção direta da saída final do gerador de código.

Essa organização de testes foi definida para permitir que qualquer alteração em tokens, gramática, regras semânticas ou mapeamento para JavaScript seja validada rapidamente, mantendo o compilador estável e garantindo integração completa com o restante do ecossistema do RehabSense.

### 10.5. Detalhamento dos Testes do Compilador

### 10.5.1 Testes positivos

Os testes positivos validam programas TOYA corretos que percorrem todo o pipeline do compilador, desde a análise léxica até a geração de código JavaScript. Esses testes garantem que construções válidas da linguagem produzam uma AST consistente, passem pelas validações semânticas e resultem em código executável.

### 10.5.2 Testes negativos

Os testes negativos verificam se o compilador identifica corretamente erros léxicos, sintáticos e semânticos. Cada erro esperado é validado por meio de exceções específicas e mensagens descritivas, assegurando que o usuário receba feedback claro e preciso.

### 10.5.3 Logs de execução

A execução dos testes automatizados pode gerar logs consolidados, permitindo auditoria do pipeline completo. Esses logs registram métricas como número de tokens, símbolos na tabela e linhas de código JavaScript geradas.

### 10.5.4 Tokens.txt

O arquivo `tokens.txt` contém a listagem sequencial de tokens gerados pelo analisador léxico, sendo utilizado para inspeção manual e comparação em casos de regressão.

### 10.5.5 erros.txt

O arquivo `erros.txt` registra mensagens de erro léxico, sintático e semântico capturadas durante execuções de teste, auxiliando na padronização e verificação das mensagens emitidas pelo compilador.

### 10.5.6 arvore_sintatica.txt

O arquivo `arvore_sintatica.txt` contém uma representação textual da AST gerada pelo analisador sintático, sendo utilizado para depuração e validação estrutural da gramática.

#### 10.5.7 notabela.txt

O arquivo `notabela.txt` contém um dump textual da tabela de símbolos produzida pela análise semântica, incluindo os identificadores declarados, seus tipos e o estado de inicialização. É útil para validar regras de declaração/uso e detectar regressões em verificações semânticas.

---

## 11. Exemplos de Entrada/Saída

Esta seção apresenta exemplos mínimos e rastreáveis de programas TOYA e seus resultados esperados após compilação. O objetivo é ajudar mantenedores a validar rapidamente o comportamento do pipeline (tokens/AST/tabela/JS) e fornecer referências claras para debugging.

### 11.1 Exemplo 1 — Variáveis e saída (mostrar)

**Entrada (TOYA):**
```to
INICIA_SESSAO "Exemplo 1" {
    numero x = 10
    numero y = 20
    numero soma = x + y
    mostrar(soma)
}
FINALIZA_SESSAO
```

#### Saída esperada (JavaScript — trecho relevante):

```js
(async () => {
  const toyaEventEmitter = new EventTarget();
  const sessionId = 'toya_session_Exemplo 1_' + Date.now();

  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
  };

  emitEvent('session:start', { name: 'Exemplo 1' });

  let x = 10;
  let y = 20;
  let soma = x + y;
  (console.log(soma), emitEvent('output:show', { value: soma }));

  emitEvent('session:end', { name: 'Exemplo 1' });
})();
```

### 11.2 Exemplo 2 — Condicional (se / senao)


**Entrada (TOYA):**
```to
INICIA_SESSAO "Exemplo 2" {
    numero a = 5
    se (a > 3) {
        mostrar("maior que 3")
    } senao {
        mostrar("menor ou igual a 3")
    }
}
FINALIZA_SESSAO
```

#### Saída esperada (JavaScript — trecho relevante):

```js
let a = 5;

if (a > 3) {
  (console.log("maior que 3"), emitEvent('output:show', { value: "maior que 3" }));
} else {
  (console.log("menor ou igual a 3"), emitEvent('output:show', { value: "menor ou igual a 3" }));
}

```

### 11.3 Exemplo 3 — Loop (repita)


**Entrada (TOYA):**
```to
INICIA_SESSAO "Exemplo 3" {
    repita (3) {
        mostrar("ok")
    }
}
FINALIZA_SESSAO

```

#### Saída esperada (JavaScript — trecho relevante):

```js
for (let i = 0; i < 3; i++) {
  (console.log("ok"), emitEvent('output:show', { value: "ok" }));
}
```

### 11.4 Exemplo 4 — Sensor (luva) e execução assíncrona (visão de alto nível)

**Entrada (TOYA):**
```to
INICIA_SESSAO "Exemplo 4" {
    conectar_luva()
    numero f = ler_forca(polegar)
    mostrar(f)
}
FINALIZA_SESSAO


```

#### Saída esperada (JavaScript — trecho relevante):

```js
// conectar_luva() -> fluxo assíncrono via Web Bluetooth (quando disponível)
await conectar_luva();

// ler_forca(polegar) -> leitura do sensor mapeado em window.sensor0..window.sensor4
let f = ler_forca("polegar");

(console.log(f), emitEvent('output:show', { value: f }));

```
---

## 12. Decisões Técnicas Fundamentais

O projeto do compilador da linguagem TOYA foi guiado por decisões técnicas que priorizam clareza arquitetural, facilidade de manutenção e alinhamento com o contexto educacional e terapêutico do sistema RehabSense. As escolhas realizadas refletem um equilíbrio entre rigor conceitual de compiladores e pragmatismo de implementação.

A opção por um analisador léxico manual, em vez do uso de geradores automáticos ou bibliotecas baseadas em expressões regulares, foi motivada pela necessidade de controle fino sobre mensagens de erro e pela facilidade de extensão da linguagem. Essa abordagem permite associar diretamente cada token às regras descritas na documentação da linguagem, além de simplificar a depuração e a evolução do léxico.

O parser descendente recursivo foi escolhido por sua correspondência direta com a gramática da linguagem TOYA e por favorecer legibilidade e manutenibilidade do código. Cada produção gramatical é implementada como um método explícito, o que facilita tanto a compreensão por novos mantenedores quanto a adição de novas construções sintáticas, sem dependência de ferramentas externas ou etapas de geração intermediária.

A representação intermediária por meio de uma AST própria, composta por nós `NoInterno` e `NoFolha`, foi adotada para manter a separação clara entre sintaxe e semântica. Essa estrutura permite que a análise semântica e a geração de código operem de forma independente da gramática concreta, favorecendo reutilização e evolução futura do compilador.

Na análise semântica, a decisão por uma tipagem estática com verificação em tempo de compilação foi essencial para garantir segurança e previsibilidade na execução dos exercícios terapêuticos. Essa escolha reduz erros em tempo de execução e assegura que inconsistências de tipo, uso indevido de variáveis ou violações de regras da linguagem sejam detectadas antecipadamente.

A transpilação para JavaScript foi adotada como estratégia de geração de código por permitir integração direta com ambientes Web e Electron, além de facilitar a comunicação com sensores via Web Bluetooth e o uso de eventos assíncronos. Essa escolha elimina a necessidade de runtimes específicos e torna o sistema mais portátil e acessível.

Por fim, a exposição do compilador por meio de uma API FastAPI viabiliza a integração com a IDE e com o sistema de Vibe Coding (IA), desacoplando o compilador do frontend e permitindo que ele seja utilizado como um serviço independente. Essa decisão favorece escalabilidade, testabilidade e integração com outros componentes do ecossistema RehabSense.

---

## 13. Limitações Atuais

Apesar de atender plenamente aos requisitos funcionais do projeto, o compilador TOYA apresenta algumas limitações inerentes às escolhas técnicas e ao escopo definido para esta versão.

Atualmente, o analisador sintático adota uma estratégia de falha imediata, interrompendo a análise ao encontrar o primeiro erro. Embora isso facilite a implementação e gere mensagens de erro precisas, não há mecanismos de recuperação sintática que permitam identificar múltiplos erros em uma única execução.

A análise semântica realiza verificações estáticas fundamentais, porém não contempla validações de ordem mais dinâmica, como coerência lógica entre exercícios consecutivos ou validação de limites fisiológicos personalizados por paciente. Essas verificações são intencionalmente delegadas a camadas superiores do sistema ou à supervisão humana.

O código JavaScript gerado não passa por otimizações avançadas, como eliminação de código morto ou redução de temporários. A geração prioriza legibilidade, rastreabilidade e integração com eventos e sensores, em detrimento de desempenho bruto — decisão considerada adequada ao domínio terapêutico do projeto.

Além disso, parte das funcionalidades geradas depende de recursos específicos do ambiente de execução, como suporte à Web Bluetooth API e permissões do navegador ou do Electron. Em ambientes que não oferecem essas APIs, a execução completa dos exercícios pode ser limitada ou exigir simulações.

No contexto da integração com Vibe Coding, embora o compilador valide rigorosamente sintaxe e semântica, a correção conceitual dos exercícios gerados por IA ainda requer validação humana. A IA pode produzir código sintaticamente correto, mas que não represente fielmente o objetivo terapêutico desejado.

Essas limitações foram consideradas aceitáveis para a versão atual do projeto e abrem caminho para evoluções futuras, como recuperação de erros mais robusta, análises semânticas contextuais mais ricas e otimizações adicionais no processo de geração de código.
