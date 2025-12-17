# Documentação da Linguagem TOYA

![Toya Logo](./assets/logoToya.png)

---

## 1. Introdução à Linguagem

### 1.1 Visão Geral

A **Linguagem TOYA** (acrônimo de **"Therapeutic Ocupational hYper Automate"**) é uma linguagem de programação em português, desenvolvida especificamente para descrever e automatizar rotinas e avaliações terapêuticas no contexto de terapia ocupacional. 

TOYA foi concebida para facilitar a programação de dispositivos IoT terapêuticos, como luvas sensoriais, permitindo que terapeutas ocupacionais possam:

- **Criar sessões terapêuticas personalizadas** com exercícios específicos para cada paciente
- **Configurar e monitorar exercícios** de força, resistência e coordenação motora
- **Automatizar a coleta de dados** durante as sessões de terapia
- **Registrar logs detalhados** de desempenho e progresso dos pacientes
- **Integrar dispositivos IoT** (especialmente luvas sensoriais) ao processo terapêutico

A linguagem foi projetada para ser **acessível a profissionais da saúde sem formação técnica em programação**, priorizando legibilidade, simplicidade e vocabulário familiar ao contexto clínico.

### 1.2 Cenários de Uso

O terapeuta ocupacional pode criar e personalizar exercícios totalmente novos, independentemente da IDE ou dos padrões pré-definidos, combinando:
- Dedos específicos ou combinações de dedos
- Valores de força personalizados
- Número de repetições
- Tempos de execução
- Lógica condicional customizada
- Sequências de exercícios encadeados

### 1.3 Exemplos Introdutórios

#### Exemplo 1: Sessão Simples (Olá Mundo)

```to
INICIA_SESSAO "Paciente João Silva" {
    
    mostrar "Bem-vindo à sessão de terapia!"
    esperar 2000
    mostrar "Iniciando exercícios..."
    
} FINALIZA_SESSAO
```

Este exemplo demonstra:
- Estrutura obrigatória de sessão (`INICIA_SESSAO` / `FINALIZA_SESSAO`)
- Função `mostrar` para exibir mensagens
- Função `esperar` para pausas temporais (em milissegundos)

#### Exemplo 2: Leitura de Força e Decisão

```to
INICIA_SESSAO "Ana Costa" {
    
    numero forca_polegar = ler_forca(polegar)
    mostrar forca_polegar
    
    se (forca_polegar > 3000) {
        mostrar "Excelente! Força adequada."
    } senao {
        mostrar "Continue praticando para aumentar a força."
    }
    
} FINALIZA_SESSAO
```

Este exemplo demonstra:
- Declaração de variáveis com tipagem explícita (`numero`)
- Leitura de sensores da luva (`ler_forca`)
- Estruturas condicionais (`se` / `senao`)
- Uso de literais de dedo (`polegar`)

### 1.4 Filosofia de Design

A linguagem TOYA foi desenvolvida seguindo princípios específicos que refletem suas necessidades clínicas e seu público-alvo:

**Língua Portuguesa:** Todas as palavras-chave, tipos e funções são em português para reduzir a barreira cognitiva para terapeutas ocupacionais brasileiros.

**Verbosidade Controlada:** Preferir clareza em vez de brevidade. Nomes descritivos como `configurar_exercicio_forca` em vez de abreviações.

**Poucos Símbolos Especiais:** Minimizar símbolos complexos. Operadores lógicos usam palavras (`E`, `OU`, `nao`) em vez de símbolos (`&&`, `||`, `!`).

**Sessão como Estrutura Obrigatória:** Todo código deve estar dentro de `INICIA_SESSAO` / `FINALIZA_SESSAO`, refletindo a realidade clínica e facilitando logging.

**Tipagem Estática Explícita:** Declaração de variáveis exige tipo explícito e inicialização obrigatória, prevenindo erros comuns e fornecendo mensagens claras.

**Funções Nativas do Domínio:** Incluir funções específicas para terapia (`conectar_luva()`, `ler_forca()`, `criar_exercicio()`) que encapsulam operações complexas.

**Tipos Específicos do Domínio:** Tipo `dedo` como primeira classe aceita apenas valores válidos (`polegar`, `indicador`, `medio`, `anelar`, `minimo`).

**Comentários Familiares:** Suporte a `//` (linha) e `/* */` (bloco), seguindo convenções amplamente reconhecidas.

**Estruturas de Controle Essenciais:** Apenas `se`/`senao`, `repita`, `repita enquanto` e `retorna` - simplicidade mantendo poder expressivo.

**Mensagens de Erro em Português:** Todas as mensagens do compilador em português claro para facilitar correção sem documentação técnica.

---

### 1.5 Público-Alvo

A linguagem TOYA foi projetada para:

- **Terapeutas ocupacionais** que desejam automatizar e personalizar sessões terapêuticas
- **Estudantes de terapia ocupacional** aprendendo sobre tecnologias assistivas
- **Desenvolvedores de aplicações clínicas** que trabalham com terapeutas

Não é necessário conhecimento prévio de programação, embora familiaridade básica com lógica (condições, repetições) seja útil.

---

## 2. Especificação Léxica (Tabela de Tokens)

Esta seção define todos os tokens reconhecidos pelo analisador léxico da linguagem TOYA, incluindo padrões, categorias e exemplos.

### 2.1 Observações Gerais sobre o Analisador Léxico

**Case-Sensitivity:**
- Palavras-chave de estrutura (`INICIA_SESSAO`, `FINALIZA_SESSAO`) são **case-sensitive** (devem ser maiúsculas)
- Palavras-chave de controle (`se`, `senao`, `repita`, `enquanto`, `retorna`) são **case-sensitive** (devem ser minúsculas)
- Tipos de dados (`numero`, `texto`, `logico`, `dedo`) são **case-sensitive** (devem ser minúsculas)
- Operadores lógicos (`E`/`e`, `OU`/`ou`, `NAO`/`nao`) **aceitam maiúsculas e minúsculas**
- Literais lógicos e de dedo são **case-sensitive** (devem ser minúsculas)
- Identificadores são **case-sensitive** (`forca` ≠ `Forca`)

**Espaços em Branco:**
- Espaços, tabs (`\t`), quebras de linha (`\n`, `\r`) são ignorados, exceto dentro de strings
- Servem como delimitadores entre tokens

**Comentários:**
- **Comentário de linha:** `//` até o final da linha
- **Comentário de bloco:** `/* ... */` (pode ocupar múltiplas linhas)
- Comentários são **removidos durante a análise léxica** e não geram tokens

---

### 2.2 Tabela Completa de Tokens

#### 2.2.1 Palavras-Chave de Estrutura de Sessão

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `INICIA_SESSAO` | Palavra reservada | `INICIA_SESSAO` | `INICIA_SESSAO` | `inicia_sessao`, `Inicia_Sessao`, `INICIA_SESSÃO` | Case-sensitive, todo maiúsculo |
| `FINALIZA_SESSAO` | Palavra reservada | `FINALIZA_SESSAO` | `FINALIZA_SESSAO` | `finaliza_sessao`, `Finaliza_Sessao`, `FINALIZA_SESSÃO` | Case-sensitive, todo maiúsculo |

#### 2.2.2 Palavras-Chave de Estruturas de Controle

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `SE` | Palavra reservada | `se` | `se` | `Se`, `SE`, `sE` | Case-sensitive, minúsculo |
| `SENAO` | Palavra reservada | `senao` | `senao` | `Senao`, `SENAO`, `senão` | Case-sensitive, minúsculo, sem acento |
| `REPITA` | Palavra reservada | `repita` | `repita` | `Repita`, `REPITA` | Case-sensitive, minúsculo |
| `ENQUANTO` | Palavra reservada | `enquanto` | `enquanto` | `Enquanto`, `ENQUANTO` | Case-sensitive, minúsculo |
| `RETORNA` | Palavra reservada | `retorna` | `retorna` | `Retorna`, `RETORNA`, `return` | Case-sensitive, minúsculo |

#### 2.2.3 Palavras-Chave de Tipos de Dados

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `TIPO_NUMERO` | Tipo de dado | `numero` | `numero` | `Numero`, `NUMERO`, `número`, `int` | Case-sensitive, minúsculo, sem acento |
| `TIPO_TEXTO` | Tipo de dado | `texto` | `texto` | `Texto`, `TEXTO`, `string` | Case-sensitive, minúsculo |
| `TIPO_LOGICO` | Tipo de dado | `logico` | `logico` | `Logico`, `LOGICO`, `lógico`, `bool` | Case-sensitive, minúsculo, sem acento |
| `TIPO_DEDO` | Tipo de dado | `dedo` | `dedo` | `Dedo`, `DEDO`, `finger` | Case-sensitive, minúsculo |

#### 2.2.4 Funções Nativas

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `FUNC_MOSTRAR` | Função nativa | `mostrar` | `mostrar` | `Mostrar`, `MOSTRAR`, `print` | Case-sensitive, minúsculo |
| `FUNC_ESPERAR` | Função nativa | `esperar` | `esperar` | `Esperar`, `ESPERAR`, `sleep` | Case-sensitive, minúsculo |
| `FUNC_ENTRADA` | Função nativa | `entrada` | `entrada` | `Entrada`, `ENTRADA`, `input` | Case-sensitive, minúsculo |
| `FUNC_CONECTAR_LUVA` | Função nativa | `conectar_luva` | `conectar_luva` | `Conectar_Luva`, `conectarLuva` | Case-sensitive, minúsculo |
| `FUNC_CRIAR_EXERCICIO` | Função nativa | `criar_exercicio` | `criar_exercicio` | `criarExercicio`, `criar_exercício` | Case-sensitive, minúsculo, sem acento |
| `FUNC_CONFIG_EX_FORCA` | Função nativa | `configurar_exercicio_forca` | `configurar_exercicio_forca` | `configurar_exercicio_força` | Case-sensitive, minúsculo, sem acento |
| `FUNC_CONFIG_EX_TEMPO` | Função nativa | `configurar_exercicio_tempo` | `configurar_exercicio_tempo` | `configurarExercicioTempo` | Case-sensitive, minúsculo |
| `FUNC_CONFIG_FORCA_ALVO` | Função nativa | `configurar_forca_alvo` | `configurar_forca_alvo` | `configurar_força_alvo` | Case-sensitive, minúsculo, sem acento |
| `FUNC_LER_FORCA` | Função nativa | `ler_forca` | `ler_forca` | `lerForca`, `ler_força` | Case-sensitive, minúsculo, sem acento |
| `FUNC_EXECUTAR_EXERCICIO` | Função nativa | `executar_exercicio` | `executar_exercicio` | `executarExercicio`, `executar_exercício` | Case-sensitive, minúsculo, sem acento |

#### 2.2.5 Literais Lógicos

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `LOGICO_LITERAL` | Literal booleano | `verdadeiro\|falso` | `verdadeiro`, `falso` | `Verdadeiro`, `VERDADEIRO`, `true`, `false` | Case-sensitive, minúsculo |

#### 2.2.6 Literais Numéricos

| Token | Categoria | Padrão (Regex) | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|----------------|------------------|-------------------|-------------|
| `T_INT_LITERAL` | Literal inteiro | `[0-9]+` | `0`, `42`, `1000`, `999999` | `-5`, `3.14`, `1.0`, `0x1F` | Apenas dígitos, sem sinal |
| `T_FLOAT_LITERAL` | Literal decimal | `[0-9]+\.[0-9]+` | `3.14`, `0.5`, `100.001` | `3.`, `.14`, `3,14`, `1e10` | Ponto obrigatório, sem notação científica |

#### 2.2.7 Literais de Texto (Strings)

| Token | Categoria | Padrão (Regex) | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|----------------|------------------|-------------------|-------------|
| `T_STRING_LITERAL` | Literal de texto | `"[^"]*"\|'[^']*'` | `"Olá"`, `'Mundo'`, `""`, `"123"` | `"sem fechar`, `'misturado"`, `"linha\nquebrada"` | Aspas duplas ou simples |

#### 2.2.8 Literais de Dedo

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `DEDO_LITERAL` | Literal de dedo | `polegar\|indicador\|medio\|anelar\|minimo` | `polegar`, `indicador`, `medio`, `anelar`, `minimo` | `Polegar`, `médio`, `mindinho`, `1`, `thumb` | Case-sensitive, minúsculo, sem acento |

**Mapeamento interno:**
- `polegar` → sensor 1
- `indicador` → sensor 2
- `medio` → sensor 3
- `anelar` → sensor 4
- `minimo` → sensor 5

#### 2.2.9 Operadores Aritméticos

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `OP_SUM` | Operador binário | `+\|-` | `+`, `-` | `++`, `--`, `+=` | Soma, subtração, ou operador unário de negação |
| `OP_MULT` | Operador binário | `\*\|/\|%` | `*`, `/`, `%` | `**`, `^`, `div`, `mod`, `//`, `///` | Multiplicação, divisão real, módulo |


#### 2.2.10 Operadores Lógicos

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `OP_NAO` | Operador unário lógico | `nao\|NAO` | `nao`, `NAO` | `Nao`, `não`, `NÃO`, `!` | Aceita maiúsculas/minúsculas, sem acento |
| `OP_MULT` | Operador binário lógico | `E\|e` | `E`, `e` | `&&`, `and`, `AND` | Compartilha token com operadores aritméticos |
| `OP_SUM` | Operador binário lógico | `OU\|ou` | `OU`, `ou` | `\|\|`, `or`, `OR` | Compartilha token com operadores aritméticos |

#### 2.2.11 Operadores Relacionais

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `IGUAL` | Operador relacional | `==` | `==` | `=`, `===` | Igualdade (comparação) |
| `DIFERENTE` | Operador relacional | `!=` | `!=` | `<>`, `=/=` | Diferença |
| `MAIOR` | Operador relacional | `>` | `>` | `>=`, `=>` | Maior que (estrito) |
| `MENOR` | Operador relacional | `<` | `<` | `<=`, `=<` | Menor que (estrito) |

#### 2.2.12 Operador de Atribuição

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `RECEBA` | Operador de atribuição | `=` | `=` | `:=`, `<-`, `==` | Atribuição simples |

#### 2.2.13 Delimitadores e Pontuação

| Token | Categoria | Padrão | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|--------|------------------|-------------------|-------------|
| `ABRE_CHAVES` | Delimitador | `{` | `{` | `[`, `(` | Abertura de bloco |
| `FECHA_CHAVES` | Delimitador | `}` | `}` | `]`, `)` | Fechamento de bloco |
| `ABRE_PARENTESES` | Delimitador | `(` | `(` | `{`, `[` | Abertura de expressão/parâmetros |
| `FECHA_PARENTESES` | Delimitador | `)` | `)` | `}`, `]` | Fechamento de expressão/parâmetros |
| `VIRGULA` | Separador | `,` | `,` | `;`, `.` | Separador de argumentos |


#### 2.2.14 Identificadores

| Token | Categoria | Padrão (Regex) | Exemplos Válidos | Exemplos Inválidos | Observações |
|-------|-----------|----------------|------------------|-------------------|-------------|
| `T_IDENTIFICADOR` | Identificador | `[a-zA-Z_][a-zA-Z0-9_]*` | `x`, `forca`, `_temp`, `ex1`, `forcaPolegar` | `1var`, `força`, `minha-var`, `var!` | Letra ou `_` inicial, seguido de letras/dígitos/`_` |

---

### 2.3 Ordem de Precedência no Reconhecimento

O analisador léxico reconhece tokens na seguinte ordem de prioridade:

1. **Comentários** (`//`, `/* */`) — removidos antes de gerar tokens
2. **Palavras-chave** (verificação contra lista de reservadas)
3. **Funções nativas** (verificação contra lista de funções)
4. **Literais lógicos e de dedo** (`verdadeiro`, `falso`, `polegar`, etc.)
5. **Identificadores** (padrão genérico `[a-zA-Z_][a-zA-Z0-9_]*`)
6. **Literais numéricos** (inteiros e decimais)
7. **Literais de texto** (strings com aspas)
8. **Operadores e delimitadores** (símbolos)

---

### 2.4 Exemplos de Tokenização

#### Exemplo 1: Declaração Simples

**Código:**
```to
numero forca = 3000
```

**Tokens gerados:**
```
TIPO_NUMERO("numero")
T_IDENTIFICADOR("forca")
RECEBA("=")
T_INT_LITERAL("3000")
```

#### Exemplo 2: Estrutura Condicional

**Código:**
```to
se (x > 5) {
    mostrar "Valor alto"
}
```

**Tokens gerados:**
```
SE("se")
ABRE_PARENTESES("(")
T_IDENTIFICADOR("x")
MAIOR(">")
T_INT_LITERAL("5")
FECHA_PARENTESES(")")
ABRE_CHAVES("{")
FUNC_MOSTRAR("mostrar")
T_STRING_LITERAL("Valor alto")
FECHA_CHAVES("}")
```

---

## 3. Gramática e Análise Sintática

### 3.1 Notação

- `<regra>` → não-terminal
- `TERMINAL` → token em maiúsculas
- `α | β` → alternativa
- `[α]` → opcional
- `ε` → vazio

### 3.2 Gramática BNF/EBNF

#### Programa e Sessão

```ebnf
<programa> ::= <sessao>

<sessao> ::= INICIA_SESSAO T_STRING_LITERAL ABRE_CHAVES <statement_list> FECHA_CHAVES FINALIZA_SESSAO

<statement_list> ::= <statement> <statement_list> | ε

<statement> ::= <variable_declaration>
              | <assignment_statement>
              | <if_statement>
              | <repeat_statement>
              | <return_statement>
              | <function_call_statement>
```

**Exemplo válido:**
```to
INICIA_SESSAO "João Silva" {
    numero x = 10
    mostrar x
} FINALIZA_SESSAO
```

**Inválido:** Código fora da sessão, falta nome do paciente, falta `FINALIZA_SESSAO`.

---

#### Declaração e Atribuição

```ebnf
<variable_declaration> ::= <type> T_IDENTIFICADOR RECEBA <expression>

<type> ::= TIPO_NUMERO | TIPO_TEXTO | TIPO_LOGICO | TIPO_DEDO

<assignment_statement> ::= T_IDENTIFICADOR RECEBA <expression>
```

**Válido:**
```to
numero idade = 25
texto nome = "Ana"
idade = 30
```

**Inválido:** Falta tipo, falta inicialização (`numero x`), variável não declarada.

---

#### Condicional (se/senao)

```ebnf
<if_statement> ::= SE ABRE_PARENTESES <expression> FECHA_PARENTESES 
                   ABRE_CHAVES <statement_list> FECHA_CHAVES [<else_part>]

<else_part> ::= SENAO ABRE_CHAVES <statement_list> FECHA_CHAVES
```

**Válido:**
```to
se (x > 10) {
    mostrar "Grande"
} senao {
    mostrar "Pequeno"
}
```

**Inválido:** Falta parênteses, falta chaves, condição não é `logico`.

---

#### Repetição

```ebnf
<repeat_statement> ::= REPITA ABRE_PARENTESES <expression> FECHA_PARENTESES 
                       ABRE_CHAVES <statement_list> FECHA_CHAVES
                     | REPITA ENQUANTO ABRE_PARENTESES <expression> FECHA_PARENTESES 
                       ABRE_CHAVES <statement_list> FECHA_CHAVES
```

**Válido:**
```to
repita (5) {
    mostrar "Loop"
}

repita enquanto (x < 10) {
    x = x + 1
}
```

**Inválido:** Número de repetições não é `numero`, condição do `enquanto` não é `logico`.

---

#### Funções Nativas

```ebnf
<function_call> ::= FUNC_MOSTRAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                  | FUNC_ESPERAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                  | FUNC_ENTRADA ABRE_PARENTESES FECHA_PARENTESES
                  | FUNC_CONECTAR_LUVA ABRE_PARENTESES FECHA_PARENTESES
                  | FUNC_CRIAR_EXERCICIO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                  | FUNC_LER_FORCA ABRE_PARENTESES <expression> FECHA_PARENTESES
                  | ... (outras funções de exercício)

<argument_list> ::= <expression> [VIRGULA <expression>]*
```

**Válido:**
```to
mostrar "Olá"
esperar 2000
logico conectado = conectar_luva()
numero ex = criar_exercicio("Pinça", polegar, indicador)
```

---

#### Expressões

```ebnf
<expression> ::= <sum_expression>

<sum_expression> ::= <mult_expression> [OP_SUM <mult_expression>]*

<mult_expression> ::= <relational_expression> [OP_MULT <relational_expression>]*

<relational_expression> ::= <unary_expression> [<relational_op> <unary_expression>]

<relational_op> ::= IGUAL | DIFERENTE | MAIOR | MENOR

<unary_expression> ::= [OP_SUM | OP_NAO] <primary_expression>

<primary_expression> ::= T_IDENTIFICADOR | T_INT_LITERAL | T_FLOAT_LITERAL 
                       | T_STRING_LITERAL | LOGICO_LITERAL | DEDO_LITERAL
                       | <function_call>
                       | ABRE_PARENTESES <expression> FECHA_PARENTESES
```

**Precedência (menor → maior):**
1. `+`, `-`, `OU` (soma/disjunção)
2. `*`, `/`, `%`, `E` (multiplicação/conjunção)
3. `==`, `!=`, `>`, `<` (relacionais)
4. `-`, `nao` (unários)
5. Literais, identificadores, `()`

**Válido:**
```to
numero a = 10 + 5 * 2          // = 20
logico b = (x > 5) E (x < 15)
numero c = -10
logico d = nao verdadeiro
```

**Inválido:** Tipos incompatíveis (`10 + "texto"`), parênteses desbalanceados, falta operando.

---

## 4. Precedência e Associatividade de Operações

### 4.1 Tabela de Precedência

A tabela abaixo lista todos os operadores da linguagem TOYA, do **maior para o menor nível de precedência** (1 = mais forte, 5 = mais fraco). Operadores no mesmo nível têm a mesma precedência.

| Nível | Operadores | Categoria | Associatividade | Descrição |
|-------|------------|-----------|-----------------|-----------|
| **1** | `()` | Parênteses | — | Agrupamento de expressões |
| **2** | `-` (unário), `nao` | Unários | Direita | Negação aritmética e lógica |
| **3** | `*`, `/`, `%`, `E` | Multiplicativos/Conjunção | Esquerda | Multiplicação, divisão, módulo, AND lógico |
| **4** | `+`, `-`, `OU` | Aditivos/Disjunção | Esquerda | Soma, subtração, OR lógico |
| **5** | `==`, `!=`, `>`, `<` | Relacionais | Não-associativa | Comparações |

**Regras de Avaliação:**
- Operadores de **maior precedência** são avaliados **primeiro**
- Em caso de **mesma precedência**, a **associatividade** determina a ordem
- **Parênteses** sempre têm prioridade máxima e podem alterar a ordem natural

---

### 4.2 Associatividade

#### Associatividade à Esquerda (Left-associative)

Operadores nos níveis 3 e 4 são avaliados **da esquerda para a direita**:

```to
// Multiplicação/Divisão (Nível 3)
numero a = 20 / 4 / 2
// Avaliado como: (20 / 4) / 2 = 5 / 2 = 2.5

numero b = 10 * 2 * 3
// Avaliado como: (10 * 2) * 3 = 20 * 3 = 60

// Soma/Subtração (Nível 4)
numero c = 10 - 3 + 2
// Avaliado como: (10 - 3) + 2 = 7 + 2 = 9

numero d = 5 + 3 - 1
// Avaliado como: (5 + 3) - 1 = 8 - 1 = 7
```

#### Associatividade à Direita (Right-associative)

Operadores unários (nível 2) são avaliados **da direita para a esquerda**:

```to
// Negação aritmética
numero x = - - 5
// Avaliado como: -((-5)) = 5

// Negação lógica
logico y = nao nao verdadeiro
// Avaliado como: nao(nao(verdadeiro)) = nao(falso) = verdadeiro
```

#### Não-Associativa (Non-associative)

Operadores relacionais (nível 5) **não podem ser encadeados** sem parênteses:

```to
// INVÁLIDO: Não é permitido encadear comparações
logico resultado = 5 < 10 < 15  // ERRO DE SINTAXE

// VÁLIDO: Usar operadores lógicos para combinar comparações
logico resultado = (5 < 10) E (10 < 15)  // verdadeiro
```

---

### 4.3 Exemplos de Interpretação

#### Exemplo 1: Precedência Aritmética

```to
// Sem parênteses
numero a = 10 + 5 * 2
// Interpretação: 10 + (5 * 2) = 10 + 10 = 20
// Multiplicação (*) tem maior precedência que soma (+)

// Com parênteses alterando a ordem
numero b = (10 + 5) * 2
// Interpretação: (10 + 5) * 2 = 15 * 2 = 30
```

#### Exemplo 2: Precedência Lógica

```to
// Sem parênteses
logico x = verdadeiro OU falso E falso
// Interpretação: verdadeiro OU (falso E falso)
// Resultado: verdadeiro OU falso = verdadeiro
// (E tem maior precedência que OU)

// Com parênteses alterando a ordem
logico y = (verdadeiro OU falso) E falso
// Interpretação: (verdadeiro OU falso) E falso
// Resultado: verdadeiro E falso = falso
```

#### Exemplo 3: Mistura de Operadores

```to
// Expressão complexa sem parênteses
numero resultado = 10 + 5 * 2 - 3
// Precedência: *, depois +, depois -
// Interpretação: 10 + (5 * 2) - 3 = 10 + 10 - 3 = (10 + 10) - 3 = 17

// Com parênteses explícitos
numero resultado2 = (10 + 5) * (2 - 3)
// Interpretação: (15) * (-1) = -15
```

#### Exemplo 4: Relacionais e Lógicos

```to
// Relacionais têm menor precedência que aritméticos
logico teste = 5 + 3 > 10 - 2
// Interpretação: (5 + 3) > (10 - 2) = 8 > 8 = falso

// Combinando com operadores lógicos
logico complexo = 10 > 5 E 3 < 7 OU 2 == 2
// Interpretação: ((10 > 5) E (3 < 7)) OU (2 == 2)
// Passos:
//   1. 10 > 5 = verdadeiro
//   2. 3 < 7 = verdadeiro
//   3. verdadeiro E verdadeiro = verdadeiro
//   4. 2 == 2 = verdadeiro
//   5. verdadeiro OU verdadeiro = verdadeiro
```

---

## 5. Semântica da Linguagem

### 5.1 Semântica Estática

A semântica estática define regras de tipos e restrições verificadas em **tempo de compilação** pelo analisador semântico.

#### 5.1.1 Regras de Tipagem

| Operador | Operandos | Retorno | Exemplo Válido | Exemplo Inválido |
|----------|-----------|---------|----------------|------------------|
| `+`, `-`, `*`, `/`, `%` | `numero` × `numero` | `numero` | `10 + 5` | `10 + "texto"` |
| `E`, `OU` | `logico` × `logico` | `logico` | `verdadeiro E falso` | `5 E verdadeiro` |
| `nao` | `logico` | `logico` | `nao verdadeiro` | `nao 10` |
| `>`, `<` | `numero` × `numero` | `logico` | `10 > 5` | `"a" > 5` |
| `==`, `!=` | mesmo tipo | `logico` | `"Ana" == "Ana"` | `"Ana" == 10` |
| `=` (atribuição) | compatível | — | `numero x = 10` | `numero x = "texto"` |

#### 5.1.2 Regras de Declaração e Escopo

**Declaração:** Obrigatória com tipo e inicialização (`tipo nome = valor`)  
**Escopo:** Global único dentro da sessão (blocos não criam escopos locais)  
**Restrições:** Proibida redeclaração; uso antes de declaração gera erro

```to
numero x = 10        // OK
numero x = 20        // ERRO: redeclaração
y = 5                // ERRO: não declarado
se (x > 5) {
    numero z = 30    // z é global
}
mostrar z            // OK: z visível aqui
```

#### 5.1.3 Restrições de Estruturas de Controle

**Condições:** `se` e `repita enquanto` requerem expressão `logico`  
**Contador:** `repita(N)` requer `numero` > 0 (validado se literal)

```to
se (x > 5) { ... }        // OK
se (10) { ... }           // ERRO: 10 não é logico
repita (5) { ... }        // OK
repita (0) { ... }        // ERRO: deve ser > 0
```

#### 5.1.4 Restrições de Sessão

- Todo código deve estar dentro de `INICIA_SESSAO` / `FINALIZA_SESSAO`
- Nome do paciente obrigatório (string literal)
- Apenas uma sessão por arquivo `.to`

#### 5.1.5 Validação de Divisão por Zero

Detectada em literais: `10 / 0` → ERRO  
Não detectada em variáveis: `10 / x` → validado em execução

#### 5.1.6 Funções Nativas - Validação de Tipos

| Função | Parâmetros | Exemplo Válido | Exemplo Inválido |
|--------|------------|----------------|------------------|
| `mostrar(valor)` | qualquer tipo | `mostrar 10` | — |
| `esperar(ms)` | `numero` | `esperar 2000` | `esperar "2000"` |
| `ler_forca(dedo)` | `dedo` | `ler_forca(polegar)` | `ler_forca(1)` |
| `criar_exercicio(nome, dedos...)` | `texto`, `dedo`+ | `criar_exercicio("Ex", polegar)` | `criar_exercicio(1, polegar)` |

#### 5.1.7 Mensagens de Erro (Compilação)

| Categoria | Mensagem |
|-----------|----------|
| Redeclaração | `O identificador "X" na linha N foi declarado anteriormente` |
| Não declarado | `O identificador "X" na linha N não foi declarado` |
| Tipo incompatível | `O identificador "X" na linha N não pode receber uma expressão do tipo "Y"` |
| Operador incompatível | `Operador "OP" requer operandos do tipo "T1", mas recebeu "T2" e "T3"` |
| Divisão por zero | `Divisão por zero detectada na linha N` |
| Condição não-booleana | `A condição do "se" deve ser do tipo "logico", mas recebeu "T"` |

---

### 5.2 Semântica Dinâmica

Define o comportamento em **tempo de execução**: criação de registros, estados, logs e erros.

#### 5.2.1 Ciclo de Vida da Sessão

**Inicialização (`INICIA_SESSAO`):**
- Cria registro com ID único, nome do paciente, timestamp
- Inicializa contexto de execução e sistema de logging
- Estado: `ATIVA`

**Execução:**
- Declarações criam entradas na tabela de símbolos
- Funções executam operações e geram eventos/logs

**Finalização (`FINALIZA_SESSAO`):**
- Salva logs, desconecta dispositivos IoT
- Estado: `CONCLUÍDA`, `ERRO`, `INTERROMPIDA` ou `TIMEOUT`
- Armazena: ID, paciente, timestamps, logs, exercícios, duração

#### 5.2.2 Gerenciamento de Exercícios

**Estrutura interna:** ID, nome, dedos, força alvo, repetições, tempo, estados (`CRIADO` → `CONFIGURADO` → `EM_EXECUCAO` → `CONCLUIDO`)

```to
numero ex1 = criar_exercicio("Pinça", polegar, indicador)  // Estado: CRIADO
configurar_exercicio_forca(ex1, 3000, 4)  // Estado: CONFIGURADO
executar_exercicio(ex1)  // Estado: EM_EXECUCAO → CONCLUIDO
```

#### 5.2.3 Leitura de Sensores

`ler_forca(dedo)`: Conecta Bluetooth LE, lê sensor (0-5000N), retorna `numero`  
Sistema mantém cache, detecta timeout e desconexão automática

#### 5.2.4 Sistema de Logging

**Estrutura:** `{ sessionId, timestamp, tipo: "INFO"|"WARN"|"ERROR", mensagem, dados }`

**Logs automáticos:** Início/fim sessão, conexão/desconexão, execução de exercícios, erros

```to
mostrar "Iniciando"
// Log: { timestamp: "2024-01-15T14:30:00", tipo: "INFO", mensagem: "Iniciando" }
```

#### 5.2.5 Execução de Exercícios

`executar_exercicio(ex)` valida configuração, executa N repetições, lê sensores, verifica força alvo, registra logs de sucesso/falha

**Exemplo de log:**
```
[INFO] Exercício "Pinça Palmar" iniciado
[INFO] Repetição 1/4: polegar=3200N, indicador=3100N | Alvo: 3000N | SUCESSO
[WARN] Repetição 2/4: polegar=2800N | Alvo: 3000N | FALHA (força insuficiente)
[INFO] Exercício concluído | Taxa: 75% (3/4)
```

#### 5.2.6 Controle de Fluxo

**`se/senao`:** Avalia condição, executa bloco correspondente  
**`repita(N)`:** Converte N para inteiro, executa bloco N vezes  
**`repita enquanto(cond)`:** Loop até condição = `falso` (timeout após 300s)

#### 5.2.7 Erros em Tempo de Execução

| Erro | Mensagem | Ação |
|------|----------|------|
| Divisão por zero | `Divisão por zero durante execução na linha N` | Aborta, sessão = ERRO |
| Contador inválido | `Número de repetições deve ser positivo (recebido: X)` | Aborta |
| Falha Bluetooth | `Falha ao conectar com luva sensorial` | Retorna `falso`, permite tratamento |
| Timeout sensor | `Timeout ao ler sensor do dedo 'D' (5s)` | Aborta |
| Loop infinito | `Loop executando há 300s. Abortar? (S/N)` | Solicita intervenção |
| Exercício não configurado | `Exercício ID X não está configurado` | Aborta |
| Conversão de tipo | `Não foi possível converter "X" para tipo T` | Solicita nova entrada ou aborta |

**Exemplo de tratamento:**
```to
logico conectado = conectar_luva()
se (nao conectado) {
    mostrar "Luva não conectada!"
    retorna
}
```

---

## 6. Geração de Código

### 6.1 Especificação da Máquina-Alvo

O compilador TOYA realiza **transpilação** para JavaScript moderno (ES6+), gerando código executável em ambientes que suportam:

**Requisitos da Máquina-Alvo:**
- **JavaScript ES6+** (ECMAScript 2015 ou superior)
- **Async/Await** para operações assíncronas
- **Promises** para controle de fluxo temporal
- **Web Bluetooth API** para comunicação com dispositivos IoT
- **EventTarget API** para sistema de eventos
- **Console API** para logging

**Ambientes de Execução Suportados:**
- Navegadores modernos (Chrome 56+, Firefox 52+, Safari 11+, Edge 79+)
- Node.js 8.0+ (com polyfills para Web Bluetooth)
- Electron 1.7+ (aplicações desktop)

---

### 6.2 Processo de Transpilação

#### 6.2.1 Arquitetura do Gerador de Código

O gerador percorre a AST e produz JavaScript através de métodos de visitação dos escopos da AST.

**Componentes:**
- **Visitor de Nós:** Métodos específicos para cada tipo de nó AST
- **Gerenciador de Indentação:** Mantém formatação legível
- **Gerador TAC:** Converte expressões complexas em três endereços
- **Sistema de Eventos:** Gera infraestrutura para comunicação IDE-runtime

#### 6.2.2 Mapeamento de Construções

**Sessão → IIFE Assíncrona:**

```to
INICIA_SESSAO "João" {
    mostrar "Olá"
} FINALIZA_SESSAO
```

**Transpila para:**

```javascript
(async () => {
  const toyaEventEmitter = new EventTarget();
  const sessionId = 'toya_session_João_' + Date.now();
  
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
  };
  
  emitEvent('session:start', { name: 'João' });
  
  console.log("Olá");
  emitEvent('output', { type: 'string', value: "Olá" });
  
  emitEvent('session:end', { name: 'João' });
})();
```

**Declaração de Variáveis:**

```to
numero idade = 25
logico ativo = verdadeiro
```

```javascript
let idade = 25;
let ativo = true;
```

**Mapeamento de tipos:** `numero` → Number, `texto` → String, `logico` → Boolean, `dedo` → String

**Estruturas de Controle:**

```to
se (x > 10) { mostrar "Grande" } senao { mostrar "Pequeno" }
repita (5) { mostrar "Loop" }
repita enquanto (x < 10) { x = x + 1 }
```

```javascript
if (x > 10) { console.log("Grande"); } else { console.log("Pequeno"); }
for (let _i0 = 0; _i0 < 5; _i0++) { console.log("Loop"); }
while (x < 10) { x = x + 1; }
```

**Operadores:**

| TOYA | JavaScript |
|------|------------|
| `E`, `e` | `&&` |
| `OU`, `ou` | `\|\|` |
| `nao`, `NAO` | `!` |
| `==` | `===` |
| `!=` | `!==` |

#### 6.2.3 Código de Três Endereços (TAC)

Expressões complexas são decompostas em instruções atômicas:

```to
numero resultado = a + b * c - d / 2
```

```javascript
let _toya_t0 = b * c;
let _toya_t1 = a + _toya_t0;
let _toya_t2 = d / 2;
let _toya_t3 = _toya_t1 - _toya_t2;
let resultado = _toya_t3;
```

**Benefícios:** Debugging facilitado, ordem explícita, preparação para otimizações

#### 6.2.4 Funções Nativas

**Core:**

```to
mostrar "Olá"
esperar 2000
texto nome = entrada()
```

```javascript
console.log("Olá");
emitEvent('output', { type: 'string', value: "Olá" });

await new Promise(resolve => setTimeout(resolve, 2000));

let _entrada_temp;
emitEvent('input:request', { type: 'text' });
await new Promise(resolve => {
  toyaEventEmitter.addEventListener('input:response', (e) => {
    _entrada_temp = e.detail.value;
    resolve();
  }, { once: true });
});
let nome = _entrada_temp;
```

**Bluetooth (Luva):**

```to
logico conectado = conectar_luva()
numero forca = ler_forca(polegar)
```

```javascript
let _glove_device = null;
let conectado = false;
try {
  _glove_device = await navigator.bluetooth.requestDevice({
    filters: [{ services: ['0000180f-0000-1000-8000-00805f9b34fb'] }]
  });
  const server = await _glove_device.gatt.connect();
  emitEvent('glove:connected', { device: _glove_device.name });
  conectado = true;
} catch (error) {
  emitEvent('glove:error', { message: error.message });
  conectado = false;
}

const fingerMap = { 'polegar': 1, 'indicador': 2, 'medio': 3, 'anelar': 4, 'minimo': 5 };
const fingerIndex = fingerMap['polegar'];
let forca = await readFingerForce(fingerIndex);
emitEvent('sensor:read', { finger: 'polegar', force: forca });
```

**Exercícios:**

```to
numero ex1 = criar_exercicio("Pinça", polegar, indicador)
configurar_exercicio_forca(ex1, 3000, 4)
executar_exercicio(ex1)
```

```javascript
const _exercises = {};
let _exerciseIdCounter = 1000;
const ex1 = ++_exerciseIdCounter;
_exercises[ex1] = {
  id: ex1,
  name: "Pinça",
  fingers: [1, 2],
  state: 'CREATED'
};

_exercises[ex1].targetForce = 3000;
_exercises[ex1].repetitions = 4;
_exercises[ex1].state = 'CONFIGURED';

const exercise = _exercises[ex1];
exercise.state = 'RUNNING';
for (let rep = 1; rep <= exercise.repetitions; rep++) {
  emitEvent('exercise:repetition:start', { id: ex1, rep });
  // Lógica de leitura e validação
  const forces = await readExerciseForces(exercise.fingers);
  const success = avgForce >= exercise.targetForce;
  emitEvent('exercise:repetition:end', { id: ex1, rep, forces, success });
}
exercise.state = 'COMPLETED';
```

### 6.3 Características Avançadas

**Sistema de Eventos:** Todos os comandos emitem eventos (`session:*`, `output`, `input:*`, `glove:*`, `sensor:*`, `exercise:*`) para captura pela IDE

**Controle de Execução:** Variável `__sessionPaused` permite pausar/retomar via listeners `control:action`

**Tratamento de Erros:** Try-catch em funções Bluetooth, eventos `*:error`, fallback values

**Compatibilidade:** ES6+ padrão, polyfills disponíveis, estrutura modular extensível

---

## 7. Treinamento do Vibe Coding (IA)

### 7.1 Como a IA Aprende a Sugerir Código

A assistente **Vibe Coding** foi treinada com exemplos anotados de sessões terapêuticas, documentação da linguagem, e casos de erro. O processo:

1. **Análise Contextual:** Compreende intenção terapêutica
2. **Mapeamento Semântico:** Converte descrição clínica → código TOYA
3. **Validação Sintática:** Verifica conformidade com gramática
4. **Refinamento Iterativo:** Aprende com feedback

---

### 7.2 Exemplos de Prompts e Respostas

#### Exemplo 1: Sessão Simples

**Prompt:** `"Criar sessão para João com exercício de apertar todos os dedos 10 vezes"`

```to
INICIA_SESSAO "João" {
    numero ex1 = criar_exercicio("Aperto Completo", polegar, indicador, medio, anelar, minimo)
    configurar_exercicio_forca(ex1, 2500, 10)
    executar_exercicio(ex1)
    mostrar "Concluído!"
} FINALIZA_SESSAO
```

#### Exemplo 2: Lógica Condicional

**Prompt:** `"Ler força do polegar e mostrar 'Excelente' se > 3000N, senão 'Continue praticando'"`

```to
INICIA_SESSAO "Avaliação" {
    logico conectado = conectar_luva()
    se (conectado) {
        numero forca = ler_forca(polegar)
        se (forca > 3000) {
            mostrar "Excelente!"
        } senao {
            mostrar "Continue praticando"
        }
    }
} FINALIZA_SESSAO
```

#### Exemplo 3: Progressão de Exercícios

**Prompt:** `"3 exercícios de pinça palmar com força crescente: 2000N, 3000N e 4000N, 5 repetições cada"`

```to
INICIA_SESSAO "Progressão" {
    numero ex1 = criar_exercicio("Nível 1", polegar, indicador)
    configurar_exercicio_forca(ex1, 2000, 5)
    executar_exercicio(ex1)
    esperar 3000
    
    numero ex2 = criar_exercicio("Nível 2", polegar, indicador)
    configurar_exercicio_forca(ex2, 3000, 5)
    executar_exercicio(ex2)
    esperar 3000
    
    numero ex3 = criar_exercicio("Nível 3", polegar, indicador)
    configurar_exercicio_forca(ex3, 4000, 5)
    executar_exercicio(ex3)
} FINALIZA_SESSAO
```

---

### 7.3 Boas Práticas para Sugestões Eficazes

**✅ Prompts Específicos:**
```
"Criar exercício de pinça palmar com polegar e indicador, 3000N, 8 repetições"
```
Menciona dedos, força, repetições e usa terminologia clínica.

**❌ Prompts Vagos:**
```
"Fazer algo com a luva"
```
Sem detalhes sobre exercício, dedos ou objetivo.

**Estruturação Multi-etapa:**
```
"Sessão de reabilitação:
1. Conectar luva
2. Aquecimento: 3 repetições leves (1500N) no polegar
3. Exercício principal: pinça 4000N, 10 repetições
4. Mensagem de conclusão"
```

**Contexto Clínico:** Fornecer informações sobre paciente e objetivo terapêutico melhora sugestões.

---

### 7.4 Limitações do Modelo

#### Forte em:
- Estruturas básicas (declarações, condicionais, loops)
- Funções nativas e tipos de dados
- Padrões comuns (exercícios de pinça, leitura de força)
- Correção sintática (parênteses, chaves, tipos)
- Nomenclatura clínica

#### Limitações:
| Área | Problema |
|------|----------|
| **Conversão de tipos** | Não converte automaticamente `texto` → `numero` |
| **Validação de negócio** | Não detecta exercício não configurado antes de executar |
| **Otimização** | Pode gerar código repetitivo |
| **Contexto histórico** | Não mantém histórico entre sessões |
| **Cálculos complexos** | Dificuldade com fórmulas estatísticas |

---

### 7.5 Guia de Estilo

#### Nomenclatura (snake_case descritivo):
```to
// ✅ RECOMENDADO
numero forca_polegar = ler_forca(polegar)
numero pinca_palmar = criar_exercicio("Pinça Palmar", polegar, indicador)

// ❌ EVITAR
numero fp = ler_forca(polegar)           // Não descritivo
numero ex1 = criar_exercicio("Ex1", polegar, indicador)  // Genérico
```

#### Formatação (4 espaços, chaves na mesma linha):
```to
INICIA_SESSAO "João" {
    se (x > 10) {
        mostrar "Valor alto"
    } senao {
        mostrar "Valor baixo"
    }
} FINALIZA_SESSAO
```

#### Comentários (úteis, não redundantes):
```to
// Fase 1: Avaliação inicial
logico conectado = conectar_luva()

// Exercício progressivo: 3 níveis
numero ex_leve = criar_exercicio("Nível 1", polegar)
```

#### Organização:
```to
INICIA_SESSAO "Paciente" {
    // 1. Conexão
    logico conectado = conectar_luva()
    
    // 2. Validação
    se (nao conectado) { retorna }
    
    // 3. Lógica principal
    numero ex = criar_exercicio("Ex", polegar)
    configurar_exercicio_forca(ex, 3000, 5)
    executar_exercicio(ex)
    
    // 4. Finalização
    mostrar "Concluído"
} FINALIZA_SESSAO
```

---

### 7.6 Dicas de Interação

1. **Seja específico:** `"Pinça lateral com polegar e médio, 3500N, 6 repetições"`
2. **Use termos clínicos:** pinça palmar, lateral, preensão, extensão
3. **Divida tarefas complexas** em múltiplos prompts incrementais
4. **Forneça exemplos:** `"Similar ao exemplo 1.3, mas para extensão"`
5. **Corrija e reforce:** `"Usar 'polegar' em vez de índice '1'"`

---

## 8. Exemplos Completos

Esta seção apresenta programas completos e comentados, demonstrando casos de uso reais da linguagem TOYA no contexto terapêutico.

### 8.1 Exemplo 1: Avaliação Inicial de Força Manual

**Contexto Clínico:** Primeira sessão com paciente pós-fratura de punho. Objetivo: medir força atual de cada dedo para estabelecer linha de base.

```to
INICIA_SESSAO "Maria Santos - Avaliação Inicial" {
    
    // 1. Apresentação e conexão com dispositivo
    mostrar "Bem-vinda, Maria!"
    mostrar "Conectando à luva sensorial..."
    logico conectado = conectar_luva()
    
    // 2. Verificar se conexão foi bem-sucedida
    se (nao conectado) {
        mostrar "Erro: não foi possível conectar à luva"
        mostrar "Verifique se a luva está ligada e próxima"
        retorna  // Encerra sessão em caso de falha
    }
    
    mostrar "Luva conectada com sucesso!"
    esperar 2000
    
    // 3. Instruções ao paciente
    mostrar "Vamos medir a força de cada dedo"
    mostrar "Aperte cada dedo com força máxima quando solicitado"
    esperar 3000
    
    // 4. Medição sistemática: polegar
    mostrar "Aperte o POLEGAR com força máxima"
    esperar 2000
    numero forca_polegar = ler_forca(polegar)
    mostrar "Força do polegar: "
    mostrar forca_polegar
    esperar 2000
    
    // 5. Medição: indicador
    mostrar "Aperte o INDICADOR com força máxima"
    esperar 2000
    numero forca_indicador = ler_forca(indicador)
    mostrar "Força do indicador: "
    mostrar forca_indicador
    esperar 2000
    
    // 6. Medição: médio
    mostrar "Aperte o dedo MÉDIO com força máxima"
    esperar 2000
    numero forca_medio = ler_forca(medio)
    mostrar "Força do médio: "
    mostrar forca_medio
    esperar 2000
    
    // 7. Medição: anelar
    mostrar "Aperte o ANELAR com força máxima"
    esperar 2000
    numero forca_anelar = ler_forca(anelar)
    mostrar "Força do anelar: "
    mostrar forca_anelar
    esperar 2000
    
    // 8. Medição: mínimo
    mostrar "Aperte o dedo MÍNIMO com força máxima"
    esperar 2000
    numero forca_minimo = ler_forca(minimo)
    mostrar "Força do mínimo: "
    mostrar forca_minimo
    esperar 2000
    
    // 9. Análise dos resultados
    mostrar "=== RESULTADO DA AVALIAÇÃO ==="
    
    // Verificar se polegar atingiu força mínima esperada (2500N)
    se (forca_polegar > 2500) {
        mostrar "Polegar: ADEQUADO"
    } senao {
        mostrar "Polegar: NECESSITA REFORÇO"
    }
    
    // Verificar indicador (força mínima: 2000N)
    se (forca_indicador > 2000) {
        mostrar "Indicador: ADEQUADO"
    } senao {
        mostrar "Indicador: NECESSITA REFORÇO"
    }
    
    // 10. Mensagem final
    mostrar "Avaliação concluída!"
    mostrar "Dados salvos para comparação futura"
    
} FINALIZA_SESSAO
```

**Saída Esperada:**
```
Bem-vinda, Maria!
Conectando à luva sensorial...
Luva conectada com sucesso!
Vamos medir a força de cada dedo
Aperte cada dedo com força máxima quando solicitado
Aperte o POLEGAR com força máxima
Força do polegar: 2800
Aperte o INDICADOR com força máxima
Força do indicador: 1850
...
=== RESULTADO DA AVALIAÇÃO ===
Polegar: ADEQUADO
Indicador: NECESSITA REFORÇO
Avaliação concluída!
```

---

### 8.2 Exemplo 2: Protocolo de Reabilitação Progressiva

**Contexto Clínico:** Paciente em 4ª semana pós-cirurgia. Protocolo com 3 níveis de intensidade crescente para pinça palmar (polegar + indicador).

```to
INICIA_SESSAO "João Silva - Protocolo Progressivo Semana 4" {
    
    // 1. Inicialização e conexão
    mostrar "Protocolo de Reabilitação - Semana 4"
    logico conectado = conectar_luva()
    
    se (nao conectado) {
        mostrar "Falha na conexão. Sessão cancelada."
        retorna
    }
    
    mostrar "Sistema pronto. Iniciando aquecimento..."
    esperar 2000
    
    // 2. FASE 1: Aquecimento (baixa intensidade)
    mostrar "=== FASE 1: AQUECIMENTO ==="
    mostrar "Objetivo: 1500N, 3 repetições"
    
    numero aquecimento = criar_exercicio("Aquecimento Pinça", polegar, indicador)
    configurar_exercicio_forca(aquecimento, 1500, 3)
    executar_exercicio(aquecimento)
    
    mostrar "Aquecimento concluído. Pausa de 10 segundos..."
    esperar 10000
    
    // 3. FASE 2: Intensidade Moderada
    mostrar "=== FASE 2: TREINO MODERADO ==="
    mostrar "Objetivo: 2500N, 5 repetições"
    
    numero moderado = criar_exercicio("Pinça Moderada", polegar, indicador)
    configurar_exercicio_forca(moderado, 2500, 5)
    executar_exercicio(moderado)
    
    mostrar "Fase moderada concluída. Pausa de 15 segundos..."
    esperar 15000
    
    // 4. FASE 3: Alta Intensidade (desafio)
    mostrar "=== FASE 3: TREINO INTENSO ==="
    mostrar "Objetivo: 3500N, 8 repetições"
    mostrar "Dê o seu melhor!"
    
    numero intenso = criar_exercicio("Pinça Intensa", polegar, indicador)
    configurar_exercicio_forca(intenso, 3500, 8)
    executar_exercicio(intenso)
    
    // 5. Avaliação pós-treino
    mostrar "=== AVALIAÇÃO PÓS-TREINO ==="
    mostrar "Medindo força máxima atual..."
    esperar 3000
    
    mostrar "Aperte com força máxima!"
    numero forca_final_polegar = ler_forca(polegar)
    numero forca_final_indicador = ler_forca(indicador)
    
    mostrar "Polegar final: "
    mostrar forca_final_polegar
    mostrar "Indicador final: "
    mostrar forca_final_indicador
    
    // 6. Comparação com meta semanal (3200N combinado)
    numero forca_combinada = forca_final_polegar + forca_final_indicador
    mostrar "Força combinada: "
    mostrar forca_combinada
    
    se (forca_combinada > 6400) {
        mostrar "EXCELENTE! Meta semanal superada!"
        mostrar "Você está pronto para avançar"
    } senao {
        se (forca_combinada > 5500) {
            mostrar "BOM! Próximo da meta"
            mostrar "Continue praticando"
        } senao {
            mostrar "Continue se esforçando"
            mostrar "Repetiremos este protocolo na próxima sessão"
        }
    }
    
    // 7. Finalização
    mostrar "Protocolo concluído. Parabéns pelo esforço!"
    mostrar "Próxima sessão: mesmos exercícios ou avanço"
    
} FINALIZA_SESSAO
```

**Fluxo de Execução:**
1. Aquecimento leve (3 repetições a 1500N)
2. Pausa de recuperação (10s)
3. Treino moderado (5 repetições a 2500N)
4. Pausa de recuperação (15s)
5. Treino intenso (8 repetições a 3500N)
6. Avaliação final de força
7. Feedback baseado em metas

---

### 8.3 Comparação de Cenários de Uso

| Exemplo | Contexto | Complexidade | Duração Típica | Público |
|---------|----------|--------------|----------------|---------|
| **8.1 - Avaliação Inicial** | Primeira sessão, diagnóstico | Baixa | 10-15 min | Todos os pacientes novos |
| **8.2 - Protocolo Progressivo** | Reabilitação estruturada | Média | 20-25 min | Pós-cirurgia, reabilitação |

---

### 8.4 Extensões Possíveis dos Exemplos

**Para Exemplo 8.1 (Avaliação):**
- Adicionar cálculo de média de força
- Comparar com valores normativos por idade/sexo
- Gerar recomendação automática de protocolo

**Para Exemplo 8.2 (Progressivo):**
- Ajustar automaticamente intensidade se paciente não atingir meta
- Adicionar fase de desaquecimento (cooldown)
- Implementar sistema de pontos/gamificação

---

