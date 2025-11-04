# Documentação da Linguagem TOYA

![Toya Logo](./assets/Generated%20Image%20October%2029,%202025%20-%205_51PM.png)

**Nome:** TOYA
**Extensão:** `.to`
**Descrição:** A linguagem TOYA foi criada com o intuito de simplificar a programação de dispositivos IoT para terapia ocupacional. O nome faz referência à "Therapeutic Ocupational hYper Automate".

## 1. Características Principais (Definições da Linguagem)

Esta seção cobre os principais aspectos de design e sintaxe da linguagem.

* **Tipagem (e):** A TOYA utiliza **Tipagem Estática**. Os tipos das variáveis são verificados em tempo de compilação.
* **Declaração de Variáveis (e):** A declaração de variáveis é **obrigatória**.
    * Use o sinalizador `const` para declarar variáveis imutáveis (que não podem mudar de valor).
    * Variáveis declaradas sem `const` são mutáveis (variáveis) por padrão.
* **Abertura e Fechamento de Blocos (e):** Abertura e fechamento de blocos de escopo (como em funções, `if`, `for`, etc.) são realizados exclusivamente com **chaves** (`{}`).
* **Abertura e Fechamento de Strings (e):**
    * Strings podem ser declaradas com aspas simples (`'...'`) ou duplas (`"..."`).
    * Strings formatadas são precedidas por `f`, permitindo a interpolação de variáveis com chaves: `f"O valor do sensor é: {leitura}"`.
* **Estruturas de Controle (e):** A linguagem inclui `if`, `else if`, `else`, `for`, `try`/`catch`, `import`/`from`, `continue`, `break` e `return`.

## 2. Tipos de Dados

Conforme o requisito (b), a linguagem implementa os seguintes tipos de dados:

| Categoria | Tipo | Exemplo | Descrição |
| :--- | :--- | :--- | :--- |
| **Numérico** | --- | --- | --- |
| | `int` | `10`, `-5`, `0` | (Inteiro) Representa números inteiros, positivos ou negativos. |
| | `float` | `3.14`, `-0.5` | Representa números de ponto flutuante (decimais). |
| **Texto** | --- | --- | --- |
| | `str` | `"Olá"`, `'TOYA'` | (String) Representa uma sequência de caracteres. |
| **Lógico** | --- | --- | --- |
| | `bool` | `true`, `false` | (Booleano) Representa valores lógicos de verdadeiro ou falso. |
| **Coleções** | --- | --- | --- |
| | `lista` | `[1, "a", true]` | Representa uma coleção ordenada e **mutável** de itens. |
| | `tupla` | `(1, "a", true)` | Representa uma coleção ordenada e **imutável** de itens. |
| **Mapeamento** | --- | --- | --- |
| | `dict` | `{"id": 1}` | Representa uma coleção de pares chave-valor (dicionário). |
| **Nulo** | --- | --- | --- |
| | `null` | `null` | Representa a ausência intencional de valor. |

## 3. Tabela de Tokens

Conforme o requisito (c), esta tabela define a correspondência entre lexemas e tokens.

| Categoria | Lexema | Token Correspondente |
| :--- | :--- | :--- |
| **Palavras-chave (Estrutura)** | --- | --- |
| | `if` | `T_IF` |
| | `else` | `T_ELSE` |
| | `else if` | `T_ELSE_IF` |
| | `for` | `T_FOR` |
| | `int` | `T_IN` |
| | `try` | `T_TRY` |
| | `catch` | `T_CATCH` |
| | `import` | `T_IMPORT` |
| | `from` | `T_FROM` |
| | `continue` | `T_CONTINUE` |
| | `break` | `T_BREAK` |
| | `return` | `T_RETURN` |
| | `function` | `T_FUNCTION` |
| | `class` | `T_CLASS` |
| **Palavras-chave (Modificadores)** | --- | --- |
| | `const` | `T_CONSTANTE` |
| | `public` | `T_PUBLIC` |
| | `private` | `T_PRIVATE` |
| **Palavras-chave (Tipos)** | --- | --- |
| | `int` | `T_TIPO_INT` |
| | `float` | `T_TIPO_FLOAT` |
| | `str` | `T_TIPO_STR` |
| | `lista` | `T_TIPO_LISTA` |
| | `tupla` | `T_TIPO_TUPLA` |
| | `bool` | `T_TIPO_BOOL` |
| | `dict` | `T_TIPO_DICT` |
| | `void` | `T_VAZIO` |
| **Funções Nativas** | --- | --- |
| | `print` | `T_FUNC_PRINT` |
| | `println` | `T_FUNC_PRINTLN` |
| | `input` | `T_FUNC_INPUT` |
| **Literais** | --- | --- |
| | `true` | `T_BOOL_LITERAL` |
| | `false` | `T_BOOL_LITERAL` |
| | `null` | `T_NULL_LITERAL` |
| | `(ex: 123)` | `T_INT_LITERAL` |
| | `(ex: 1.23)` | `T_FLOAT_LITERAL` |
| | `(ex: "...")` | `T_STRING_LITERAL` |
| **Operadores (Atribuição)** | --- | --- |
| | `=` | `T_ATRIBUICAO` |
| | `+=` | `T_MAIS_IGUAL` |
| | `-=` | `T_MENOS_IGUAL` |
| | `*=` | `T_VEZES_IGUAL` |
| | `/=` | `T_DIVIDE_IGUAL` |
| **Operadores (Aritméticos)** | --- | --- |
| | `+` | `T_MAIS` |
| | `-` | `T_MENOS` |
| | `*` | `T_VEZES` |
| | `/` | `T_DIVIDE` |
| | `//` | `T_DIVISAO_INTEIRA` |
| | `%` | `T_MODULO` |
| | `**` | `T_EXPONENCIACAO` |
| **Operadores (Relacionais)** | --- | --- |
| | `==` | `T_IGUAL_IGUAL` |
| | `!=` | `T_DIFERENTE` |
| | `>` | `T_MAIOR` |
| | `<` | `T_MENOR` |
| | `>=` | `T_MAIOR_IGUAL` |
| | `<=` | `T_MENOS_IGUAL` |
| **Operadores (Lógicos/Ternário)** | --- | --- |
| | `!` | `T_NEGACAO` |
| | `?` | `T_INTERROGACAO` |
| | `&&` | `T_AND` |
| | `\|\|` | `T_OR` |
| **Delimitadores/Pontuação** | --- | --- |
| | `{` | `T_ABRE_CHAVES` |
| | `}` | `T_FECHA_CHAVES` |
| | `(` | `T_ABRE_PARENTESES` |
| | `)` | `T_FECHA_PARENTESES` |
| | `[` | `T_ABRE_COLCHETES` |
| | `]` | `T_FECHA_COLCHETES` |
| | `:` | `T_DOIS_PONTOS` |
| | `;` | `T_PONTO_VIRGULA` |
| **Identificador** | --- | --- |
| | `(ex: nome_var)` | `T_IDENTIFICADOR` |
| **Fim de Arquivo** | --- | --- |
| | `(EOF)` | `T_EOF` |

## 4. Funções Nativas

Conforme o requisito (d), aqui estão as funções iniciais, suas assinaturas e descrições.

| Função | Assinatura (Parâmetros e Retorno) | Descrição |
| :--- | :--- | :--- |
| `print` | `print(valor1, valor2, ...)` <br> **Retorno:** `null` | Imprime os argumentos fornecidos no console (saída padrão) sem pular linha ao final. |
| `println` | `println(valor1, valor2, ...)` <br> **Retorno:** `null` | Imprime os argumentos fornecidos no console (saída padrão) e adiciona uma quebra de linha (`\n`) ao final. |
| `input` | `input()` <br> **Retorno:** `str` | Lê uma linha de texto da entrada padrão (geralmente o teclado) e a retorna como um tipo `str`. |

## 5. Exemplos de Código

Esta seção apresenta exemplos de código TOYA, cobrindo desde o básico até recursos avançados.

### 5.1. Olá Mundo

O clássico exemplo "Olá Mundo" em TOYA:

```to
println("Olá, Mundo!")
```

### 5.2. Variáveis e Tipos

Exemplo demonstrando declaração de variáveis de diferentes tipos:

```to
mut nome := "João" // string
idade := 28 // int
peso := 75.5 // float
ativo := true // bool

println("Nome: ", nome)
println("Idade: ", idade)
println("Peso: ", peso)
println("Ativo: ", ativo)
```

### 5.3. Estruturas de Controle

Usando `if`, `else` e `for` em TOYA:

```to
numero := 10

if numero > 0 {
    println("Número positivo")
} else if numero < 0 {
    println("Número negativo")
} else {
    println("Zero")
}

for i in 1..5 {
    println("Contagem: ", i)
}
```

### 5.4. Funções

Definindo e chamando funções em TOYA:

```to
function saudacao(string nome) string {
    return "Olá, " + nome + "!"
}

mensagem := saudacao("Maria")
println(mensagem)
```

### 5.5. Manipulação de Erros

Exemplo usando `try` e `catch` para tratamento de exceções:

```to
try {
    // Código que pode gerar erro
    resultado := 10 / 0
    println("Resultado: ", resultado)
} catch (erro) {
    println("Ocorreu um erro: ", erro)
}
```

### 5.6. Trabalhando com Listas e Dicionários

Operações básicas com coleções em TOYA:

```to
minha_lista := [1, 2, 3, 4, 5]
meu_dict := {"um": 1, "dois": 2}

minha_lista.adicionar(6)
println("Lista: ", minha_lista)

valor := meu_dict.obter("dois")
println("Valor associado à chave 'dois': ", valor)
```

## 6. Conclusão

A linguagem TOYA oferece uma sintaxe clara e recursos poderosos para o desenvolvimento de aplicações em dispositivos IoT. Sua tipagem estática, combinada com uma variedade de tipos de dados e estruturas de controle, permite que os desenvolvedores criem soluções eficientes e confiáveis para terapia ocupacional e além.