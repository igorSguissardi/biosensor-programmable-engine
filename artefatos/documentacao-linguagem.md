# Documentação da Linguagem TOYA

![Toya Logo](../assets/logoToya.png)

### ***Nome**:* TOYA

### ***Extensão:*** `.to`

#### ***Descrição:*** A Linguagem Toya, acrônimo de **"Therapeutic Ocupational hYper Automate"**, é uma linguagem em português, simples e legível, para descrever rotinas e avaliações terapêuticas, auxiliando na programação de dispositivos IoT para terapia ocupacional. Sendo assim, essa linguagem busca priorizar frases curtas, palavras conhecidas e poucos símbolos.

A TOYA foi pensada para dois cenários complementares:

1. **IDE orientada por SHAP** (por exemplo, pinça palmar, pinça lateral, cilíndrica etc.), que gera código automaticamente;
2. **Linguagem livre**, em que o terapeuta pode criar e personalizar exercícios independentemente da IDE ou do SHAP, combinando dedos, forças, repetições e sequência de exercícios.

## 1. Características Principais (Definições da Linguagem)

Esta seção cobre os principais aspectos de design e sintaxe da linguagem.

* **Tipagem:** A TOYA utiliza tipagem estática com quatro tipos básicos:

  * `numero`: valores numéricos (inteiros ou decimais)
  * `texto`: sequências de caracteres (strings)
  * `logico`: valores lógicos (`verdadeiro` ou `falso`)
  * `dedo`: representa um dedo específico da luva sensorial (polegar, indicador, medio, anelar ou minimo)

* **Declaração de Variáveis:**
  A declaração de variáveis na linguagem Toya **exige declaração explícita de tipo**, seguindo a sintaxe: `tipo nome = valor`

  ```to
  numero forca = 3.5
  texto nome = "Ana"
  logico ok = verdadeiro
  ```

  **Importante:** Após a primeira declaração com tipo, atribuições subsequentes à mesma variável usam apenas o operador `=` sem repetir o tipo:

  ```to
  numero forca = 3.5    // declaração
  forca = 4.0           // atribuição
  ```

* **Bloco de Sessão (Obrigatório):**
  Todo código TOYA válido é organizado dentro de uma **sessão terapêutica**, que sempre começa com `INICIA_SESSAO` e termina com `FINALIZA_SESSAO`.
  A forma geral é:

  ```to
  INICIA_SESSAO "Nome do Paciente" {
      // código da sessão
  } FINALIZA_SESSAO
  ```

  Tudo que envolve a luva, exercícios, leitura de sensores e logs deve estar dentro desse bloco.

* **Abertura e Fechamento de Blocos:**
  Abertura e fechamento de blocos de escopo (em `se`, `senao`, `repita`, etc.) são realizados com chaves:

  ```to
  se (condicao) {
      // bloco
  } senao {
      // bloco alternativo
  }
  ```

* **Abertura e Fechamento de Strings:**

  * Strings podem ser declaradas com **aspas simples** (`'...'`) ou **aspas duplas** (`"..."`).

* **Estruturas de Controle (núcleo):**
  A linguagem inclui:

  * `se` / `senao`      — para decisões condicionais
  * `repita`            — para repetição com contagem fixa
  * `repita enquanto`   — para repetição condicional (loop while)
  * `retorna`           — para encerrar a rotina ou devolver um resultado intermediário dentro da sessão

  Essas construções são suficientes para expressar fluxos clínicos como "se mantiver força X por Y segundos, então reforço positivo; senão, repetir".

---
## 2. Tipos de Dados

A linguagem implementa os seguintes tipos de dados básicos:

| Categoria    | Tipo     | Exemplo                               | Descrição                                                                                                   |
| :----------- | :------- | :------------------------------------ | :---------------------------------------------------------------------------------------------------------- |
| **Numérico** |          |                                       |                                                                                                             |
|              | `numero` | `10`, `-5`, `0`, `3.14`               | Representa números inteiros ou decimais, usados para força (N), tempo (ms), contagens de repetições etc.   |
| **Texto**    |          |                                       |                                                                                                             |
|              | `texto`  | `"Olá"`, `'TOYA'`                     | Representa mensagens ao paciente ou descrições de avaliações.                                               |
| **Lógico**   |          |                                       |                                                                                                             |
|              | `logico` | `verdadeiro`, `falso`                 | Representa valores lógicos usados em decisões e metas clínicas.                                             |
| **Dedo**     |          |                                       |                                                                                                             |
|              | `dedo`   | `polegar`, `indicador`, `medio`, `anelar`, `minimo` | Representa um dedo específico da luva sensorial, usado em funções que lidam com leitura de força. |

---

## 3. Tabela de Tokens

Esta tabela define a correspondência entre **lexemas** e **tokens**, de acordo com o analisador léxico implementado.

### 3.1 Palavras-chave (Estrutura)

| Categoria               | Lexema            | Token Correspondente |
| :---------------------- | :---------------- | :------------------- |
| *Estrutura de sessão*   | `INICIA_SESSAO`   | `INICIA_SESSAO`      |
|                         | `FINALIZA_SESSAO` | `FINALIZA_SESSAO`    |
| *Estrutura de controle* | `se`              | `SE`                 |
|                         | `senao`           | `SENAO`              |
|                         | `repita`          | `REPITA`             |
|                         | `enquanto`        | `ENQUANTO`           |
|                         | `retorna`         | `RETORNA`            |

### 3.2 Palavras-chave (Tipos)

| Categoria | Lexema   | Token Correspondente |
| :-------- | :------- | :------------------- |
| *Tipos*   | `numero` | `TIPO_NUMERO`        |
|           | `texto`  | `TIPO_TEXTO`         |
|           | `logico` | `TIPO_LOGICO`        |
|           | `dedo`   | `TIPO_DEDO`          |

### 3.3 Funções Nativas (Sessão, Luva e Exercícios)

| Categoria        | Lexema                       | Token Correspondente      |
| :--------------- | :--------------------------- | :------------------------ |
| *Saída de texto* | `mostrar`                    | `FUNC_MOSTRAR`            |
| *Tempo*          | `esperar`                    | `FUNC_ESPERAR`            |
| *Entrada*        | `entrada`                    | `FUNC_ENTRADA`            |
| *Sessão / Luva*  | `conectar_luva`              | `FUNC_CONECTAR_LUVA`      |
|                  | `adicionar_luva`             | `FUNC_ADICIONAR_LUVA`     |
|                  | `calibrar_luva`              | `FUNC_CALIBRAR_LUVA`      |
| *Exercícios*     | `criar_exercicio`            | `FUNC_CRIAR_EXERCICIO`    |
|                  | `configurar_exercicio_forca` | `FUNC_CONFIG_EX_FORCA`    |
|                  | `configurar_exercicio_tempo` | `FUNC_CONFIG_EX_TEMPO`    |
|                  | `configurar_forca_alvo`      | `FUNC_CONFIG_FORCA_ALVO`  |
|                  | `ler_forca`                  | `FUNC_LER_FORCA`          |
|                  | `executar_exercicio`         | `FUNC_EXECUTAR_EXERCICIO` |

### 3.4 Literais

| Categoria  | Lexema / Padrão                    | Token Correspondente |
| :--------- | :-------------------------------- | :------------------- |
| *Lógico*   | `verdadeiro`                       | `LOGICO_LITERAL`     |
|            | `falso`                            | `LOGICO_LITERAL`     |
| *Numérico* | `123`                              | `T_INT_LITERAL`      |
|            | `1.23`                             | `T_FLOAT_LITERAL`    |
| *Texto*    | `"..."` ou `'...'`                 | `T_STRING_LITERAL`   |
| *Dedo*     | `polegar`, `indicador`, `medio`, `anelar`, `minimo` | `DEDO_LITERAL` |

### 3.5 Operadores (Atribuição)

| Categoria            | Lexema | Token Correspondente |
| :------------------- | :----- | :------------------- |
| *Atribuição simples* | `=`    | `RECEBA`             |

### 3.6 Operadores de Soma — `OP_SUM`

| Categoria                   | Lexema | Token Correspondente |
| :-------------------------- | :----- | :------------------- |
| *Soma / Subtração*         | `+`    | `OP_SUM`             |
|                            | `-`    | `OP_SUM`             |
| *Disjunção lógica (OU)*    | `ou`   | `OP_SUM`             |

> **Observação:**  
> O número literal não inclui sinal.  
> Ex.: `-10` → `OP_SUM("-")` + `T_INT_LITERAL("10")`.

---

### 3.7 Operadores de Multiplicação — `OP_MULT`

| Categoria                    | Lexema | Token Correspondente |
| :--------------------------- | :----- | :------------------- |
| *Multiplicação / Divisão*   | `*`    | `OP_MULT`            |
|                             | `/`    | `OP_MULT`            |
|                             | `//`   | `OP_MULT`            |
|                             | `%`    | `OP_MULT`            |
| *Conjunção lógica (E)*      | `E`    | `OP_MULT`            |

---

### 3.8 Operadores Relacionais

| Categoria     | Lexema | Token Correspondente |
| :------------ | :----- | :------------------- |
| *Igualdade*   | `==`   | `IGUAL`              |
| *Diferença*   | `!=`   | `DIFERENTE`          |
| *Maior que*   | `>`    | `MAIOR`              |
| *Menor que*   | `<`    | `MENOR`              |

> **Nota:** Os operadores relacionais são utilizados para comparações em expressões condicionais (como em estruturas `se`). A linguagem TOYA atualmente não suporta os operadores `>=` (maior ou igual) e `<=` (menor ou igual). Para implementar essas comparações, use operadores lógicos: `(x > y) OU (x == y)` para "maior ou igual".

---

### 3.9 Operadores (Lógicos)

| Categoria | Lexema | Token Correspondente |
| :-------- | :----- | :------------------- |
| *Lógicos* | `E`   | `OP_MULT`                  |
|           | `OU` | `OP_SUM`                 |

> **Nota:** Ambos lexemas "OU" e "E" podem também ser escritos em suas versões minúsculas, ou seja, pode ser escritos como "ou" e "e" que o analisador sintático irá reconhecer.


### 3.10 Delimitadores / Pontuação

| Categoria              | Lexema | Token Correspondente |
| :--------------------- | :----- | :------------------- |
| *Blocos e agrupamento* | `{`    | `ABRE_CHAVES`        |
|                        | `}`    | `FECHA_CHAVES`       |
|                        | `(`    | `ABRE_PARENTESES`    |
|                        | `)`    | `FECHA_PARENTESES`   |
| *Separador*            | `,`    | `VIRGULA`            |

### 3.11 Identificadores e Fim de Arquivo

| Categoria        | Lexema / Padrão          | Token Correspondente |
| :--------------- | :----------------------- | :------------------- |
| *Identificador*  | ex.: `nome_var`, `forca` | `T_IDENTIFICADOR`    |
| *Fim de Arquivo* | (EOF)                    | `T_EOF`              |

---

## 4. Funções Nativas

Conforme o requisito, esta seção apresenta as funções nativas da TOYA, com foco em:

1. **Funções de núcleo** (saída, tempo)
2. **Funções específicas para sessão, luva e exercícios**.

A TOYA assume uma luva sensorial com 5 sensores (um por dedo), numerados da seguinte forma:

* `1` = polegar
* `2` = indicador
* `3` = médio
* `4` = anelar
* `5` = mínimo

Esses índices são usados nas funções que recebem `dedo` como parâmetro.

---

### 4.1 Funções de Núcleo (Core)

| Função    | Assinatura (Parâmetros e Retorno)         | Descrição                                                                                 |
| :-------- | :---------------------------------------- | :---------------------------------------------------------------------------------------- |
| `mostrar` | `mostrar(valorOuTexto)` <br> *Retorno:* — | Mostra um texto ou valor (ex.: força atual, nome do exercício) na saída da sessão (logs). |
| `esperar` | `esperar(ms)` <br> *Retorno:* —           | Pausa a execução da rotina por `ms` milissegundos.                                        |
| `entrada` | `entrada()` <br> *Retorno:* `texto`       | Lê uma entrada de texto do usuário e retorna como tipo `texto`.                           |

> **Importante:** tudo que é exibido via `mostrar` pode ser capturado pela IDE como **log da sessão**. A linguagem TOYA apenas exibe; quem salva em banco e gera relatórios é a aplicação.

---

### 4.2 Funções de Sessão e Luva

| Função           | Assinatura (Parâmetros e Retorno)                    | Descrição                                                                                          |
| :--------------- | :--------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| `conectar_luva`  | `conectar_luva()` <br> *Retorno:* `logico`           | Tenta conectar à luva. Retorna `verdadeiro` se a conexão foi bem-sucedida, `falso` caso contrário. |
| `adicionar_luva` | `adicionar_luva(nome, mao)` <br> *Retorno:* `numero` | Registra uma luva na sessão. `mao` pode ser `"direita"` ou `"esquerda"`. Retorna um ID numérico.   |
| `calibrar_luva`  | `calibrar_luva()` <br> *Retorno:* —                  | Realiza a calibração da luva em repouso (zera os sensores).                                        |

> Em implementações simples é possível ignorar o ID retornado por `adicionar_luva` e tratar como uma única luva ativa, mas a linguagem já está preparada para cenários com mais de um dispositivo.

---

### 4.3 Funções de Criação e Configuração de Exercícios

Essas funções permitem que o terapeuta defina exercícios independentes da IDE e do SHAP, ainda que a IDE possa gerar esse código automaticamente.

| Função                       | Assinatura (Parâmetros e Retorno)                                                       | Descrição                                                                                                              |
| :--------------------------- | :--------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| `criar_exercicio`            | `criar_exercicio(nome, dedo1, dedo2, ...)` <br> *Retorno:* `numero`                     | Cria um exercício com um nome e uma lista de dedos envolvidos (valores do tipo `dedo`). Retorna um ID de exercício.   |
| `configurar_exercicio_forca` | `configurar_exercicio_forca(exercicio, forca_alvo, repeticoes)` <br> *Retorno:* —       | Define a força alvo global do exercício e o número de repetições.                                                      |
| `configurar_exercicio_tempo` | `configurar_exercicio_tempo(exercicio, tempo_execucao_ms)` <br> *Retorno:* —            | Define o tempo máximo para cada repetição.                                                                             |
| `configurar_forca_alvo`      | `configurar_forca_alvo(exercicio, dedo_especifico, min, max)` <br> *Retorno:* —         | Ajusta uma faixa de força esperada para um dedo específico do exercício.                                              |

**Exemplo de uso:**

```to
numero ex1 = criar_exercicio("Pinca palmar", 1, 2)
configurar_exercicio_forca(ex1, 3000, 4)
configurar_exercicio_tempo(ex1, 5000)
configurar_forca_alvo(ex1, 1, 2500, 3500)  // polegar
configurar_forca_alvo(ex1, 2, 2500, 3500)  // indicador
```
---

### 4.4 Funções de Execução e Leitura de Sensores

| Função               | Assinatura (Parâmetros e Retorno)                             | Descrição                                                                                               |
| :------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| `ler_forca`          | `ler_forca(d)` <br> *Parâmetro:* `d` do tipo `dedo` <br> *Retorno:* `numero` | Lê a força atual de um determinado dedo (`polegar`, `indicador`, etc.).                                |
| `executar_exercicio` | `executar_exercicio(exercicio)` <br> *Retorno:* —             | Executa o exercício conforme suas configurações, registrando logs com `mostrar`.                       |


A função `executar_exercicio` é uma camada de maior nível que:

* lê as configurações associadas ao exercício (`forca_alvo`, `repeticoes`, `tempo_execucao`, faixas de força por dedo);
* realiza internamente os laços de repetição;
* utiliza `ler_forca(dedo)` para avaliar o desempenho;
* chama `mostrar(...)` para registrar logs de cada repetição (sucesso, falha, valores medidos).

O terapeuta pode escolher:

1. **Modo automático** — apenas configurar e chamar `executar_exercicio(ex1)`.
2. **Modo livre** — ignorar `executar_exercicio` e montar sua própria lógica com `repita`, `se`, `ler_forca(dedo)` e `mostrar(...)`.

---

## 5. Exemplos de Código

Esta seção apresenta exemplos de código TOYA, desde o clássico “Olá, Mundo” até uma sessão com exercícios configurados (como no caso de pinça palmar com força alvo e repetições).

### 5.1. Olá Mundo com Sessão

```to
INICIA_SESSAO "Paciente Exemplo" {

    mostrar "Olá, Mundo da Terapia Ocupacional!"

} FINALIZA_SESSAO
```

---

### 5.2. Variáveis e Tipos em uma Sessão

```to
INICIA_SESSAO "Ana" {

    numero forca = 4.5       // numero
    texto nome = "Ana"       // texto
    logico ok = verdadeiro   // logico

    mostrar "Paciente: " 
    mostrar nome

    mostrar "Força inicial: "
    mostrar forca

    mostrar "Meta atingida? "
    mostrar ok

} FINALIZA_SESSAO
```

---

### 5.3. Estruturas de Controle e Leitura de Força

```to
INICIA_SESSAO "Joao" {

    logico conectado = conectar_luva()

    se (conectado == falso) {
        mostrar "Nao foi possivel conectar a luva."
        retorna
    }

    adicionar_luva("luva_direita", "direita")
    calibrar_luva()

    numero forca = ler_forca(1)  // dedo 1 = polegar

    mostrar "Avaliacao de pinca (polegar)"

    se (forca > 3000) {
        mostrar "Forca alta, peça para o paciente reduzir."
    } senao {
        mostrar "Forca adequada ou baixa."
    }

    // Repetir uma instrução simples 5 vezes
    numero i = 0
    repita (5) {
        mostrar "Aperta e solta"
        i = i + 1
        esperar(1000)
    }

} FINALIZA_SESSAO
```

---

### 5.4. Sessão com Exercício de Pinça Palmar (EX1)

Exemplo de sessão onde o terapeuta cria um exercício (EX1), configura força alvo, repetições e tempo, e deixa a execução automática por conta de `executar_exercicio`.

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
    mostrar "Calibracao concluida para o paciente Carlos."

    // 2. Criacao do EX1 - Pinca palmar
    // Dedos 1 = polegar, 2 = indicador
    numero ex1 = criar_exercicio("Pinca palmar", 1, 2)

    // Forca alvo global: 3000
    // Repeticoes: 4
    configurar_exercicio_forca(ex1, 3000, 4)

    // Tempo maximo de 5 segundos por repeticao
    configurar_exercicio_tempo(ex1, 5000)

    // Opcional: faixa de força detalhada por dedo
    configurar_forca_alvo(ex1, 1, 2500, 3500)   // polegar
    configurar_forca_alvo(ex1, 2, 2500, 3500)   // indicador

    // 3. Execucao do exercicio 1
    mostrar "Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)"
    executar_exercicio(ex1)
    mostrar "EX1 concluido."

    mostrar "Sessao finalizada para o paciente Carlos."

} FINALIZA_SESSAO
```

Durante a chamada de `executar_exercicio(ex1)`, a implementação pode:

* mostrar logs como:

  * `"EX1 - Repeticao 1/4: forca media 3100 (SUCESSO)"`
  * `"EX1 - Repeticao 2/4: forca media 2200 (ABAIXO DO ALVO)"`

* e a IDE apenas lê essas mensagens de saída e salva no banco de dados para relatórios.

---

### 5.5. Execução Manual de Exercício (Modo Livre)

Aqui o terapeuta prefere não usar `executar_exercicio`, e monta sua própria lógica usando `repita`, `ler_forca` e `mostrar`.

```to
INICIA_SESSAO "Marina" {

    logico conectado = conectar_luva()

    se (conectado == falso) {
        mostrar "Nao foi possivel conectar a luva."
        retorna
    }

    adicionar_luva("luva_direita", "direita")
    calibrar_luva()

    numero repeticao = 1

    mostrar "Exercicio personalizado: Pinca leve, 4 repeticoes"
    repita (4) {

        mostrar "Repeticao "
        mostrar repeticao

        numero f1 = ler_forca(1)   // polegar
        numero f2 = ler_forca(2)   // indicador
        numero media = (f1 + f2) / 2

        mostrar "Forca média lida: "
        mostrar media

        // Faixa alvo: entre 2500 e 3500
        se ((media > 2500 OU media == 2500) E (media < 3500 OU media == 3500)) {
            mostrar "Resultado: SUCESSO"
        } senao {
            mostrar "Resultado: FORA DA FAIXA"
        }

        repeticao = repeticao + 1
        esperar(1000)
    }

    mostrar "Sessao de Marina concluida."

} FINALIZA_SESSAO
```

Esse exemplo mostra como a linguagem continua flexível: a IDE pode sugerir padrões com SHAP, mas o terapeuta pode criar algo totalmente próprio quando desejar.

---

### 5.6. Uso da Função entrada() para Leitura de Dados

A função `entrada()` permite capturar informações do usuário (terapeuta) durante a execução da sessão.

```to
INICIA_SESSAO "Coleta de Dados" {

    mostrar "Digite o nome do paciente:"
    texto nome_paciente = entrada()

    mostrar "Paciente registrado: "
    mostrar nome_paciente

    mostrar "Digite a forca alvo desejada (em mN):"
    texto entrada_forca = entrada()

    mostrar "Forca alvo configurada: "
    mostrar entrada_forca

} FINALIZA_SESSAO
```

---

### 5.7. Uso do Loop "repita enquanto" (While Loop)

O loop `repita enquanto` permite repetir um bloco de código enquanto uma condição for verdadeira, ao contrário do `repita` simples que executa um número fixo de vezes.

```to
INICIA_SESSAO "Treinamento Continuo" {

    logico conectado = conectar_luva()

    se (conectado == falso) {
        mostrar "Erro ao conectar luva"
        retorna
    }

    adicionar_luva("luva_direita", "direita")
    calibrar_luva()

    mostrar "Iniciando exercicio continuo"
    mostrar "Aperte o polegar ate atingir 4000 mN"

    numero forca_atual = 0

    // Loop continua enquanto a forca for menor que 4000
    repita enquanto (forca_atual < 4000) {
        forca_atual = ler_forca(polegar)

        mostrar "Forca atual: "
        mostrar forca_atual

        esperar(500)  // Aguarda 500ms entre leituras
    }

    mostrar "Meta atingida! Forca final: "
    mostrar forca_atual

} FINALIZA_SESSAO
```

**Outro exemplo com condição lógica composta:**

```to
INICIA_SESSAO "Exercicio com Limite de Tempo" {

    logico conectado = conectar_luva()

    se (conectado) {
        calibrar_luva()

        numero tentativas = 0
        numero forca_meta = 3000
        logico meta_atingida = falso

        // Repete enquanto nao atingir a meta E ainda tiver tentativas
        repita enquanto (meta_atingida == falso E tentativas < 5) {
            tentativas = tentativas + 1

            mostrar "Tentativa "
            mostrar tentativas
            mostrar " de 5"

            numero forca = ler_forca(indicador)

            se (forca > forca_meta OU forca == forca_meta) {
                meta_atingida = verdadeiro
                mostrar "Parabens! Meta atingida!"
            } senao {
                mostrar "Continue tentando..."
            }

            esperar(2000)
        }

        se (meta_atingida == falso) {
            mostrar "Sessao encerrada. Tente novamente na proxima vez."
        }
    }

} FINALIZA_SESSAO
```

---
## 6. Gramática da Linguagem
A gramática da linguagem TOYA está descrita a seguir. Por conveniência, introduzimos a notação **[α]** que é equivalente a **α|ε**, ou seja, indica que a cadeia é opcional. Os símbolos não-terminais da gramática são nomes entre os símbolos **< e >**. Já os símbolos terminais aparecem em letras maiúsculas representando o tipo do token conforme a tabela de tokens da linguagem (INICIA_SESSAO, FINALIZA_SESSAO, SE, SENAO, REPITA, T_IDENTIFICADOR, RECEBA, MAIS, MENOS, ABRE_CHAVES, FECHA_CHAVES, etc).

A gramática define a estrutura sintática completa da linguagem, incluindo:
- Estrutura obrigatória de sessão terapêutica
- Declaração de variáveis com tipagem estática explícita obrigatória
- Estruturas de controle (condicionais e repetição)
- Expressões aritméticas, relacionais e lógicas com precedência de operadores
- Chamadas a funções nativas para controle de sessão, luva e exercícios

Todos os programas TOYA devem estar contidos dentro de um bloco de sessão delimitado por INICIA_SESSAO e FINALIZA_SESSAO.

```
<programa> ::= <sessao>

<sessao> ::= INICIA_SESSAO T_STRING_LITERAL ABRE_CHAVES <statement_list> FECHA_CHAVES FINALIZA_SESSAO

<statement_list> ::= <statement> <statement_list> 
                   | ε

<statement> ::= <variable_declaration>
              | <assignment_statement>
              | <if_statement>
              | <repeat_statement>
              | <return_statement>
              | <function_call_statement>

<variable_declaration> ::= <type> T_IDENTIFICADOR RECEBA <expression>

<type> ::= TIPO_NUMERO 
         | TIPO_TEXTO 
         | TIPO_LOGICO
         | TIPO_DEDO

<assignment_statement> ::= T_IDENTIFICADOR RECEBA <expression>

<if_statement> ::= SE ABRE_PARENTESES <expression> FECHA_PARENTESES ABRE_CHAVES <statement_list> FECHA_CHAVES [<else_part>]

<else_part> ::= SENAO ABRE_CHAVES <statement_list> FECHA_CHAVES

<repeat_statement> ::= REPITA ABRE_PARENTESES <expression> FECHA_PARENTESES ABRE_CHAVES <statement_list> FECHA_CHAVES
                     | REPITA ENQUANTO ABRE_PARENTESES <expression> FECHA_PARENTESES ABRE_CHAVES <statement_list> FECHA_CHAVES

<return_statement> ::= RETORNA [<expression>]

<function_call_statement> ::= <function_call>

<function_call> ::= <core_function>
                  | <session_function>
                  | <exercise_function>

<core_function> ::= FUNC_MOSTRAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                  | FUNC_ESPERAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                  | FUNC_ENTRADA ABRE_PARENTESES FECHA_PARENTESES

<session_function> ::= FUNC_CONECTAR_LUVA ABRE_PARENTESES FECHA_PARENTESES
                     | FUNC_ADICIONAR_LUVA ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                     | FUNC_CALIBRAR_LUVA ABRE_PARENTESES FECHA_PARENTESES

<exercise_function> ::= FUNC_CRIAR_EXERCICIO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                      | FUNC_CONFIG_EX_FORCA ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                      | FUNC_CONFIG_EX_TEMPO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                      | FUNC_CONFIG_FORCA_ALVO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                      | FUNC_LER_FORCA ABRE_PARENTESES <expression> FECHA_PARENTESES
                      | FUNC_EXECUTAR_EXERCICIO ABRE_PARENTESES <expression> FECHA_PARENTESES

<argument_list> ::= <expression> <argument_list_tail>

<argument_list_tail> ::= VIRGULA <expression> <argument_list_tail>
                       | ε

<expression> ::= <sum_expression>

<sum_expression> ::= <mult_expression> <sum_tail>

<sum_tail> ::= OP_SUM <mult_expression> <sum_tail>
             | ε

<mult_expression> ::= <relational_expression> <mult_tail>

<mult_tail> ::= OP_MULT <relational_expression> <mult_tail>
              | ε

<relational_expression> ::= <unary_expression> [<relational_operator> <unary_expression>]

<relational_operator> ::= IGUAL 
                        | DIFERENTE 
                        | MAIOR 
                        | MENOR

<unary_expression> ::= OP_SUM <primary_expression>
                     | <primary_expression>

<primary_expression> ::= T_IDENTIFICADOR
                       | T_INT_LITERAL
                       | T_FLOAT_LITERAL
                       | T_STRING_LITERAL
                       | LOGICO_LITERAL
                       | DEDO_LITERAL
                       | <function_call>
                       | ABRE_PARENTESES <expression> FECHA_PARENTESES
```

## 7. Regras de Erro

Esta seção documenta os tipos de erros detectados pelo compilador TOYA em cada fase de análise: léxica, sintática e semântica.

### 7.1 Erros Léxicos

Erros léxicos ocorrem durante a tokenização do código-fonte, quando o analisador encontra caracteres ou sequências inválidas.

| Código | Erro | Descrição | Exemplo |
|--------|------|-----------|---------|
| **L001** | String não fechada | String iniciada com `"` ou `'` sem delimitador de fechamento | `texto nome = "Ana` |
| **L002** | Número mal formatado | Número com múltiplos pontos decimais | `3.14.15` |
| **L003** | Número termina com ponto | Número decimal incompleto | `42.` |
| **L004** | Caractere inválido | Caractere não pertence ao alfabeto da linguagem | `@`, `#`, `$`, `` ` ``, `~`, `\` |
| **L005** | Caractere não imprimível | Caractere de controle ou fora do range ASCII 32-126 | Caracteres de controle |

**Formato da mensagem de erro léxico:**
```
Arquivo '<nome>' - linha <N> - coluna <N> - caractere '<char>': <mensagem>
```

**Exemplos de erros léxicos:**

```to
// L001 - String não fechada
texto nome = "paciente

// Erro: linha 1 - coluna 14 - caractere '"': String não fechada (esperado ")
```

```to
// L002 - Número com múltiplos pontos
numero valor = 3.14.15

// Erro: linha 1 - coluna 16: Número com múltiplos pontos decimais: '3.14.'
```

```to
// L004 - Caractere inválido
numero total = 100 @ 50

// Erro: linha 1 - coluna 20 - caractere '@': Caractere '@' não é válido na linguagem
```

---

### 7.2 Erros Sintáticos

Erros sintáticos ocorrem quando a estrutura do código não segue a gramática da linguagem TOYA.

| Código | Erro | Descrição | Exemplo |
|--------|------|-----------|---------|
| **S001** | Token inesperado | Token encontrado não corresponde ao esperado pela gramática | `se condicao {` (falta parênteses) |
| **S002** | Falta INICIA_SESSAO | Programa não começa com bloco de sessão | Código sem `INICIA_SESSAO` |
| **S003** | Falta FINALIZA_SESSAO | Bloco de sessão não é fechado corretamente | Código sem `FINALIZA_SESSAO` |
| **S004** | Falta delimitador | Chaves ou parênteses não fechados | `se (x > 0) { mostrar x` |
| **S005** | Expressão inválida | Expressão mal formada ou incompleta | `numero x = ` |
| **S006** | Tipo esperado | Esperava-se uma declaração de tipo | `x = 10` (sem tipo na declaração) |

**Formato da mensagem de erro sintático:**
```
linha <N> - token '<valor>': Token inesperado "<TIPO>" na linha <N>, tipo esperado: "<ESPERADO>"
```

**Exemplos de erros sintáticos:**

```to
// S001 - Falta parênteses na condição do SE
INICIA_SESSAO "Teste" {
    se verdadeiro {
        mostrar "ok"
    }
} FINALIZA_SESSAO

// Erro: linha 2 - token 'verdadeiro': Token inesperado "LOGICO_LITERAL", tipo esperado: "ABRE_PARENTESES"
```

```to
// S002 - Falta INICIA_SESSAO
mostrar "Olá"
FINALIZA_SESSAO

// Erro: linha 1 - token 'mostrar': Token inesperado "FUNC_MOSTRAR", tipo esperado: "INICIA_SESSAO"
```

```to
// S004 - Chave não fechada
INICIA_SESSAO "Teste" {
    se (verdadeiro) {
        mostrar "dentro"

} FINALIZA_SESSAO

// Erro: linha 6 - token 'FINALIZA_SESSAO': Token inesperado "FINALIZA_SESSAO", tipo esperado: "FECHA_CHAVES"
```

```to
// S005 - Expressão incompleta no repita
INICIA_SESSAO "Teste" {
    repita () {
        mostrar "loop"
    }
} FINALIZA_SESSAO

// Erro: linha 2 - token ')': Token inesperado "FECHA_PARENTESES", tipo esperado: "T_INT_LITERAL ou T_FLOAT_LITERAL"
```

---

### 7.3 Erros Semânticos

Erros semânticos ocorrem quando o código é sintaticamente correto, mas viola regras de significado da linguagem.

#### 7.3.1 Erros de Declaração e Escopo

| Código | Erro | Descrição | Exemplo |
|--------|------|-----------|---------|
| **SE001** | Identificador já declarado | Variável declarada mais de uma vez | `numero x = 1` seguido de `numero x = 2` |
| **SE002** | Identificador não declarado | Uso de variável não declarada | `y = 10` (sem declarar `y` antes) |
| **SE003** | Identificador não inicializado | Uso de variável declarada mas não inicializada | Uso antes da atribuição |

**Exemplos:**

```to
// SE001 - Variável já declarada
INICIA_SESSAO "Teste" {
    numero forca = 100
    numero forca = 200
} FINALIZA_SESSAO

// Erro: linha 3 - token 'forca': O identificador "forca" na linha 3 foi declarado anteriormente
```

```to
// SE002 - Variável não declarada
INICIA_SESSAO "Teste" {
    mostrar valor
} FINALIZA_SESSAO

// Erro: linha 2 - token 'valor': O identificador "valor" na linha 2 não foi declarado
```

#### 7.3.2 Erros de Tipo

| Código | Erro | Descrição | Exemplo |
|--------|------|-----------|---------|
| **SE004** | Incompatibilidade de tipo na atribuição | Tipo da expressão difere do tipo da variável | `numero x = "texto"` |
| **SE005** | Tipo inválido em operador aritmético | Operadores `+`, `-`, `*`, `/`, `//`, `%` requerem `numero` | `"a" + "b"` |
| **SE006** | Tipo inválido em operador lógico | Operadores `E`, `OU` requerem `logico` | `5 E 10` |
| **SE007** | Tipo inválido em operador relacional | Operadores `>`, `<` requerem `numero`; `==`, `!=` requerem tipos iguais | `"a" > "b"` |
| **SE008** | Tipo inválido em operador unário | Operadores `+`, `-` unários requerem `numero` | `-verdadeiro` |
| **SE009** | Condição não é lógica | Condição de `se` ou `repita enquanto` deve ser `logico` | `se (5) { ... }` |

**Exemplos:**

```to
// SE004 - Tipo incompatível na atribuição
INICIA_SESSAO "Teste" {
    numero forca = "alta"
} FINALIZA_SESSAO

// Erro: linha 2 - token 'forca': O identificador "forca" na linha 2 não pode receber uma expressão do tipo "texto"
```

```to
// SE005 - Operador aritmético com tipo inválido
INICIA_SESSAO "Teste" {
    texto a = "hello"
    texto b = "world"
    texto c = a + b
} FINALIZA_SESSAO

// Erro: linha 4: Operador "+" requer operandos do tipo "numero", mas recebeu "texto" e "texto"
```

```to
// SE006 - Operador lógico com tipo inválido
INICIA_SESSAO "Teste" {
    numero a = 5
    numero b = 10
    logico resultado = a E b
} FINALIZA_SESSAO

// Erro: linha 4: Operador "E" requer operandos do tipo "logico", mas recebeu "numero" e "numero"
```

```to
// SE009 - Condição não é lógica
INICIA_SESSAO "Teste" {
    numero x = 10
    se (x) {
        mostrar "dentro"
    }
} FINALIZA_SESSAO

// Erro: linha 3: A condição do "se" deve ser do tipo "logico", mas recebeu "numero"
```

#### 7.3.3 Erros de Funções Nativas

| Código | Erro | Descrição | Exemplo |
|--------|------|-----------|---------|
| **SE010** | Número insuficiente de argumentos | Função recebeu menos argumentos que o mínimo | `adicionar_luva("luva")` |
| **SE011** | Excesso de argumentos | Função recebeu mais argumentos que o máximo | `esperar(1000, 2000)` |
| **SE012** | Tipo de argumento inválido | Argumento com tipo incompatível | `esperar("mil")` |

**Especificação de parâmetros das funções:**

| Função | Mín | Máx | Tipos Esperados |
|--------|-----|-----|-----------------|
| `mostrar` | 1 | 1 | Qualquer tipo |
| `esperar` | 1 | 1 | `numero` |
| `entrada` | 0 | 0 | — |
| `conectar_luva` | 0 | 0 | — |
| `adicionar_luva` | 2 | 2 | `texto`, `texto` |
| `calibrar_luva` | 0 | 0 | — |
| `criar_exercicio` | 2 | 10 | `texto`, `dedo`... |
| `configurar_exercicio_forca` | 3 | 3 | `numero`, `numero`, `numero` |
| `configurar_exercicio_tempo` | 2 | 2 | `numero`, `numero` |
| `configurar_forca_alvo` | 4 | 4 | `numero`, `dedo`/`numero`, `numero`, `numero` |
| `ler_forca` | 1 | 1 | `dedo` ou `numero` |
| `executar_exercicio` | 1 | 1 | `numero` |

**Exemplos:**

```to
// SE010 - Poucos argumentos
INICIA_SESSAO "Teste" {
    adicionar_luva("luva_direita")
} FINALIZA_SESSAO

// Erro: linha 2 - token 'adicionar_luva': A função "adicionar_luva" espera no mínimo 2 argumento(s), mas recebeu 1
```

```to
// SE012 - Tipo de argumento inválido
INICIA_SESSAO "Teste" {
    esperar("mil")
} FINALIZA_SESSAO

// Erro: linha 2 - token 'esperar': Argumento 1 da função "esperar" deve ser do tipo "numero", mas recebeu "texto"
```

#### 7.3.4 Erros de Estruturas de Controle

| Código | Erro | Descrição | Exemplo |
|--------|------|-----------|---------|
| **SE013** | Contador do repita inválido | Valor do `repita` deve ser maior que 0 | `repita (0) { ... }` |
| **SE014** | Divisão por zero | Divisão por zero detectada estaticamente | `numero x = 10 / 0` |

**Exemplos:**

```to
// SE013 - Contador inválido
INICIA_SESSAO "Teste" {
    repita (0) {
        mostrar "nunca executa"
    }
} FINALIZA_SESSAO

// Erro: linha 2: O valor do "repita" deve ser maior que 0, mas recebeu "0"
```

```to
// SE014 - Divisão por zero
INICIA_SESSAO "Teste" {
    numero resultado = 100 / 0
} FINALIZA_SESSAO

// Erro: linha 2: Divisão por zero na linha 2
```

---

### 7.4 Tabela Resumo de Erros

| Fase | Código | Erro |
|------|--------|------|
| **Léxico** | L001 | String não fechada |
| | L002 | Número mal formatado (múltiplos pontos) |
| | L003 | Número termina com ponto |
| | L004 | Caractere inválido |
| | L005 | Caractere não imprimível |
| **Sintático** | S001 | Token inesperado |
| | S002 | Falta INICIA_SESSAO |
| | S003 | Falta FINALIZA_SESSAO |
| | S004 | Falta delimitador (chaves/parênteses) |
| | S005 | Expressão inválida |
| | S006 | Tipo esperado |
| **Semântico** | SE001 | Identificador já declarado |
| | SE002 | Identificador não declarado |
| | SE003 | Identificador não inicializado |
| | SE004 | Incompatibilidade de tipo na atribuição |
| | SE005 | Tipo inválido em operador aritmético |
| | SE006 | Tipo inválido em operador lógico |
| | SE007 | Tipo inválido em operador relacional |
| | SE008 | Tipo inválido em operador unário |
| | SE009 | Condição não é lógica |
| | SE010 | Número insuficiente de argumentos |
| | SE011 | Excesso de argumentos |
| | SE012 | Tipo de argumento inválido |
| | SE013 | Contador do repita inválido |
| | SE014 | Divisão por zero |

---

## 8. Conclusão

A linguagem TOYA oferece uma sintaxe clara, em português, com palavras-chave simples, um bloco explícito de sessão (`INICIA_SESSAO` / `FINALIZA_SESSAO`) e funções nativas específicas para uso da luva e configuração de exercícios.

Sua combinação de:

* tipagem estática explícita obrigatória com quatro tipos (`numero`, `texto`, `logico`, `dedo`),
* estruturas de controle reduzidas (`se`, `senao`, `repita`, `retorna`),
* e uma biblioteca de funções voltadas para conectar e calibrar a luva, criar exercícios, configurar força/tempo, ler sensores e mostrar logs,

permite que terapeutas ocupacionais descrevam rotinas clínicas de forma legível e altamente personalizável, conectando diretamente o raciocínio terapêutico ao comportamento do dispositivo IoT (a luva).

A IDE pode ser orientada por SHAP (sugestão de exercícios padrão), mas a linguagem TOYA permanece orientada à liberdade do terapeuta, permitindo criar, combinar e adaptar exercícios para cada paciente, enquanto os logs gerados são aproveitados para registro e relatório clínico.

---

## 9. Usando TOYA com Vibe Coding (IA)

Esta seção fornece orientações para usar assistentes de IA (Claude, ChatGPT, Copilot, etc.) ao programar em TOYA.

### 9.1 Prompt Template Inicial

Use este template ao iniciar uma sessão com IA:

```
Você vai me ajudar a programar em TOYA (linguagem para terapia ocupacional).

REGRAS:
- Estrutura obrigatória: INICIA_SESSAO "nome" { ... } FINALIZA_SESSAO
- Tipos: numero, texto, logico, dedo (tipagem obrigatória na declaração)
- Controle: se/senao, repita, repita enquanto, retorna
- Operadores: +, -, *, /, //, %, ==, !=, >, <, E, OU (sem >=, <=, &&, ||, for, while)
- Literais: verdadeiro/falso, polegar/indicador/medio/anelar/minimo
- Funções: conectar_luva(), calibrar_luva(), ler_forca(dedo), criar_exercicio(),
  configurar_exercicio_forca(), executar_exercicio(), mostrar(), esperar(), entrada()

TAREFA: [descreva sua tarefa]
```

### 9.2 Melhores Práticas

**✅ Faça:**
- Especifique tipo de exercício, dedos, força alvo e repetições
- Forneça código completo + linha + mensagem de erro ao debugar
- Peça validações (conexão, limites de força)

**❌ Evite:**
- Prompts vagos ("faça um exercício")
- Assumir sintaxe de outras linguagens (for, while, >=, <=, true/false)
- Esquecer bloco INICIA_SESSAO

### 9.3 Templates de Prompts

**Criar Exercício:**
```
Crie exercício TOYA de [TIPO] com dedos [LISTA], força [VALOR] mN,
[N] repetições, [TEMPO] ms. Inclua conexão, calibração e validações.
```

**Debugging:**
```
Erro TOYA linha [N]: [MENSAGEM]
Código: [COLE AQUI]
O que está errado?
```

**Conversão Clínica:**
```
Converta para TOYA: "Pinça palmar 2500-3500 mN, 3s, 6 repetições, 2s intervalo.
Alertar se > 4000 mN". Inclua estrutura completa.
```

### 9.4 Recursos Úteis

Ao trabalhar com IA, tenha disponíveis:
- **Tabela de Tokens** (Seção 3)
- **Gramática** (Seção 6)
- **Funções Nativas** (Seção 4)
- **Exemplos** (Seção 5)
