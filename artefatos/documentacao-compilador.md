# Documentação do Compilador - Linguagem TOYA

## 1. Introdução

Este documento apresenta a documentação completa do compilador da linguagem TOYA, abrangendo todas as fases do processo de compilação: análise léxica, análise sintática, análise semântica e geração de código.

## 2. Processo de Análise

### 2.1 Analisador Léxico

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

### 2.2 Analisador Sintático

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

### 2.3 Analisador Semântico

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
