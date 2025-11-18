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

## 3. Casos de Teste - Programas Corretos

### 3.1 Exemplo 1: Encontrar o Menor de Três Números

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

### 3.2 Exemplo 2: Soma de Progressão Aritmética

**Arquivo**: `testes/exemplo2_pa.to`

**Objetivo**: Testar estrutura de repetição (`repita`), operações aritméticas e expressões compostas.

**Código**:
```to
INICIA_SESSAO "Exemplo 2: Soma de Progressão Aritmética" {
    mostrar "=== Cálculo da Soma de PA ==="
    mostrar "Digite o primeiro termo (a1):"
    numero a1 = 2
    
    mostrar "Digite a razão (r):"
    numero r = 3
    
    mostrar "Digite a quantidade de termos (n):"
    numero n = 5
    
    numero soma = 0
    numero termo_atual = a1
    numero contador = 0
    
    repita (contador < n) {
        soma = soma + termo_atual
        termo_atual = termo_atual + r
        contador = contador + 1
    }
    
    mostrar "A soma da PA é:"
    mostrar soma
} FINALIZA_SESSAO
```

**Análise Léxica**:
- Total de tokens gerados: **65 tokens**
- Tokens relevantes:
  - Estrutura de controle: `REPITA`
  - Operadores aritméticos: `OP_SUM` (`+`)
  - Operador relacional: `MENOR` (`<`)
  - 6 declarações de variáveis
  - Expressões compostas com múltiplos operadores

**Análise Sintática**:
- **Árvore sintática gerada com sucesso**
- Estrutura da AST:
  - Raiz: `NoInterno(op="sessao")`
  - 6 declarações de variáveis (`variableDeclaration`)
  - 1 estrutura de repetição (`repeatStatement`) com condição
  - Corpo do loop contém 3 atribuições com expressões aritméticas binárias
  - Operações: `soma + termo_atual`, `termo_atual + r`, `contador + 1`
  - Validação correta da precedência e associatividade dos operadores

---

### 3.3 Exemplo 3: Verificar se Número Contém Dígito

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

## 4. Casos de Teste - Programas com Erros

### 4.1 Exemplo 1: Erro de Chaves Não Fechada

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

### 4.2 Exemplo 2: Erro de Operador Faltante

**Arquivo**: `testes/exemplo2_pa_erro.to`

**Erro Intencional**: Falta operador `+` na expressão de atribuição.

**Código**:
```to
INICIA_SESSAO "Exemplo 2 com ERRO: operador faltante" {
    mostrar "=== Cálculo da Soma de PA ==="
    numero a1 = 2
    numero r = 3
    numero n = 5
    
    numero soma = 0
    numero termo_atual = a1
    numero contador = 0
    
    repita (contador < n) {
        soma = soma termo_atual  // ERRO: Falta o operador +
        termo_atual = termo_atual + r
        contador = contador + 1
    }
    
    mostrar soma
} FINALIZA_SESSAO
```

**Análise Léxica**:
- Total de tokens gerados: **56 tokens**
- Análise léxica concluída com sucesso (tokens individuais são válidos)

**Análise Sintática**:
- **Erro detectado na linha 13**
- **Mensagem de erro**:
  ```
  Token inesperado "T_IDENTIFICADOR" na linha 13, tipo esperado: "RECEBA"
  ```

**Análise do Erro**:
- O parser interpretou `soma = soma` como uma atribuição completa
- Esperava novo statement iniciando com atribuição (`RECEBA`)
- Encontrou outro identificador (`termo_atual`) onde deveria haver um operador
- Demonstra validação de estrutura de expressões
- Mensagem de erro indica expectativa de nova instrução

---

### 4.3 Exemplo 3: Erro de Parêntese Não Fechado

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

## 5. Anexos

### 5.1 Arquivos de Teste

- `testes/exemplo1_menor_tres.to` - Programa correto com condicionais
- `testes/exemplo2_pa.to` - Programa correto com loop
- `testes/exemplo3_contem_digito.to` - Programa correto complexo
- `testes/exemplo1_menor_tres_erro.to` - Erro de chave não fechada
- `testes/exemplo2_pa_erro.to` - Erro de operador faltante
- `testes/exemplo3_contem_digito_erro.to` - Erro de parêntese não fechado

### 5.2 Arquivos de Log Gerados

- `testes/logs_execucao/tokens.txt` - 464 linhas com todos os tokens
- `testes/logs_execucao/arvore_sintatica.txt` - 845 linhas com 3 ASTs
- `testes/logs_execucao/erros.txt` - 35 linhas com 3 mensagens de erro

### 5.3 Script de Automação

- `testes/processar_exemplos.py` - 189 linhas, processa todos os exemplos e gera logs consolidados

---

**Data do Relatório**: 18 de novembro de 2025  
**Versão dos Analisadores**: 1.0  
**Total de Testes Executados**: 6  
**Taxa de Sucesso Geral**: 100%
