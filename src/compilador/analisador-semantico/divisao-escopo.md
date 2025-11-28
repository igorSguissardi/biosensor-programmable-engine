# Especificação de Funções do Analisador Semântico  
**Divisão de responsabilidades entre Pessoa A e Pessoa B**

> Observação importante:  
> - Este documento **não contém código de implementação**, apenas **definições de funções** e suas responsabilidades.  
> - Todas as assinaturas abaixo são apenas **especificações conceituais** (pseudocódigo em estilo Python).

---

## Visão Geral

- **Pessoa A (Escopo 1 – Contexto, Escopos, Tabela de Símbolos e Statements)**  
  Responsável por:
  - Gerenciar **escopos** e **tabela de símbolos** (`NoTabela`).
  - Analisar **declarações**, **atribuições**, **estruturas de controle** e **retornos**.
  - Integrar com as funções de expressão/função de Pessoa B para checagem de tipos.

- **Pessoa B (Escopo 2 – Expressões, Tipagem e Funções)**  
  Responsável por:
  - Analisar **expressões** (binárias, unárias, literais, identificadores, parênteses).
  - Definir e aplicar **regras de tipos** e **compatibilidade**.
  - Analisar **chamadas de função** (`coreFunction`, `sessionFunction`, `exerciseFunction`).
  - Fornecer o **tipo resultante** de expressões e chamadas para Pessoa A.

---

## PESSOA A – Funções e Responsabilidades

### 1. Gerência de Escopos e Tabela de Símbolos

#### `inicializar_contexto()`
- **Responsabilidade:**  
  - Criar o contexto inicial do analisador semântico.
  - Inicializar estruturas internas de escopos e tabela de símbolos.
- **Entrada:**  
  - Nenhuma (ou a raiz da AST se desejarem centralizar aqui).
- **Saída:**  
  - Contexto interno preparado (sem retorno explícito necessário).
- **Chama:**  
  - `abrir_escopo()` para criar o escopo global.

---

#### `abrir_escopo()`
- **Responsabilidade:**  
  - Criar um novo escopo de símbolos (ex.: ao entrar em blocos `{}` ou loops).
- **Entrada:**  
  - Opcionalmente, identificador do tipo de escopo (global, bloco, if, loop, etc).
- **Saída:**  
  - Atualiza a pilha de escopos interna (sem retorno obrigatório).

---

#### `fechar_escopo()`
- **Responsabilidade:**  
  - Encerrar o escopo atual e voltar ao escopo imediatamente superior.
- **Entrada:**  
  - Nenhuma.
- **Saída:**  
  - Atualiza a pilha de escopos interna.

---

#### `inserir_simbolo(nome: str, no_tabela: NoTabela)`
- **Responsabilidade:**  
  - Inserir um novo símbolo no **escopo atual**.
  - Detectar e sinalizar erro de **redeclaração** no mesmo escopo.
- **Entrada:**  
  - `nome`: nome do identificador.
  - `no_tabela`: instância de `NoTabela` com tipo e metadados.
- **Saída:**  
  - Sem retorno ou retorno booleano indicando sucesso.
- **Pode lançar:**  
  - Erro semântico de símbolo já declarado nesse escopo.

---

#### `buscar_simbolo(nome: str) -> NoTabela | None`
- **Responsabilidade:**  
  - Procurar um símbolo pelo nome, começando do escopo atual e subindo para escopos superiores.
- **Entrada:**  
  - `nome`: identificador procurado.
- **Saída:**  
  - `NoTabela` correspondente, se encontrado.
  - `None` se não encontrado.
- **Usado por:**  
  - Pessoa A (atribuições, etc.).
  - Pessoa B (resolução de `T_IDENTIFICADOR` em expressões).

---

#### `registrar_erro_semantico(mensagem: str, linha: int | None, token: str | None)`
- **Responsabilidade:**  
  - Centralizar o registro/lançamento de erros semânticos.
- **Entrada:**  
  - `mensagem`: descrição do erro.
  - `linha`: linha do código onde o erro ocorreu (se disponível).
  - `token`: lexema relacionado ao erro (se disponível).
- **Saída:**  
  - Pode levantar uma exceção específica ou acumular em uma lista de erros.

---

### 2. Entrada Principal e Estruturas de Sessão

#### `analisar_programa(no_programa: NoInterno)`
- **Responsabilidade:**  
  - Ponto de entrada para a análise semântica.
  - Inicializar contexto e iniciar análise pela sessão.
- **Entrada:**  
  - `no_programa`: nó raiz retornado pelo analisador sintático (`programa`).
- **Saída:**  
  - Nenhuma obrigatória (pode retornar estrutura de contexto se desejado).
- **Chama:**  
  - `inicializar_contexto()`
  - `analisar_sessao(no_programa.get("sessao")` ou similar).

---

#### `analisar_sessao(no_sessao: NoInterno)`
- **Responsabilidade:**  
  - Validar semânticamente o nó de sessão (`op="sessao"`).
  - Registrar (se necessário) metadados da sessão (nome, etc.).
- **Entrada:**  
  - `no_sessao`: nó interno com `nome` (NoFolha do string da sessão) e `statementList`.
- **Saída:**  
  - Nenhuma obrigatória.
- **Chama:**  
  - `abrir_escopo()` para escopo global da sessão.
  - `analisar_statement_list(no_sessao.get("statementList"))`

---

### 3. Statements e Despacho

#### `analisar_statement_list(no_statement_list: NoInterno | None)`
- **Responsabilidade:**  
  - Percorrer a lista de statements encadeados: campo `statement` e `prox`.
- **Entrada:**  
  - `no_statement_list`: nó com `op="statementList"` ou `None`.
- **Saída:**  
  - Nenhuma obrigatória.
- **Chama:**  
  - `analisar_statement(no_statement_list.get("statement"))` para cada nó.
  - Recursivamente `analisar_statement_list(no_statement_list.get("prox"))`.

---

#### `analisar_statement(no_statement: NoInterno)`
- **Responsabilidade:**  
  - Identificar o tipo de statement, com base em `no_statement.op` e seu conteúdo.
  - Direcionar para a função adequada de análise.
- **Entrada:**  
  - `no_statement`: nó representando um statement.
- **Saída:**  
  - Nenhuma.
- **Chama:** (conforme o caso)
  - `analisar_variable_declaration(...)`
  - `analisar_assignment_statement(...)`
  - `analisar_if_statement(...)`
  - `analisar_repeat_statement(...)` (para `repeatStatement` / `whileStatement`)
  - `analisar_return_statement(...)`
  - Para chamadas de função em nível de statement: delega para **Pessoa B**, ex:
    - `analisar_core_function(...)`
    - `analisar_session_function(...)`
    - `analisar_exercise_function(...)`

---

### 4. Declaração de Variáveis

#### `analisar_variable_declaration(no_var_decl: NoInterno)`
- **Responsabilidade:**  
  - Validar declarações de variáveis (`op="variableDeclaration"`).
  - Criar entrada na tabela de símbolos para o identificador.
  - Validar a expressão de inicialização com o tipo declarado.
- **Entrada:**  
  - `no_var_decl` com campos:
    - `tipo`: `NoFolha` (`TIPO_NUMERO`, `TIPO_TEXTO`, etc.).
    - `id`: `NoFolha` do identificador.
    - `expressao`: subárvore da expressão.
- **Saída:**  
  - Nenhuma.
- **Chama:**  
  - `tipo_declarado = mapear_tipo(no_var_decl.get("tipo"))` (função simples local).
  - `inserir_simbolo(nome, NoTabela(valor=nome, tipo=tipo_declarado, ...))`
  - De Pessoa B: `tipo_expr = inferir_tipo_expressao(no_var_decl.get("expressao"))`
  - De Pessoa B: `tipos_sao_compatíveis(tipo_declarado, tipo_expr)` (para validar).

---

### 5. Atribuição

#### `analisar_assignment_statement(no_assignment: NoInterno)`
- **Responsabilidade:**  
  - Validar atribuições (`op="assignmentStatement"`).
  - Verificar se variável foi declarada.
  - Verificar compatibilidade de tipo entre variável e expressão atribuída.
- **Entrada:**  
  - `no_assignment` com campos:
    - `id`: `NoFolha` do identificador.
    - `expressao`: expressão atribuída.
- **Saída:**  
  - Nenhuma.
- **Chama:**  
  - `simbolo = buscar_simbolo(id.valor)`
  - De Pessoa B: `tipo_expr = inferir_tipo_expressao(no_assignment.get("expressao"))`
  - De Pessoa B: `tipos_sao_compatíveis(simbolo.tipo, tipo_expr)`

---

### 6. Estruturas de Controle (`if`, `repita`, `repita enquanto`)

#### `analisar_if_statement(no_if: NoInterno)`
- **Responsabilidade:**  
  - Validar semanticamente o `ifStatement`.
  - Verificar tipo da condição.
  - Analisar blocos `then` e `else` em escopos próprios.
- **Entrada:**  
  - `no_if` com campos:
    - `expression`: condição.
    - `statementList`: bloco `then`.
    - `elsePart`: bloco `else` (pode ser `None`).
- **Saída:**  
  - Nenhuma.
- **Chama:**  
  - De Pessoa B: `tipo_cond = inferir_tipo_expressao(no_if.get("expression"))`
  - De Pessoa B: validação se tipo condicional é lógico (`tipos_sao_compatíveis("logico", tipo_cond)`).
  - `abrir_escopo()`, `analisar_statement_list(no_if.get("statementList"))`, `fechar_escopo()`
  - Se existir else: `abrir_escopo()`, `analisar_statement_list(no_if.get("elsePart"))`, `fechar_escopo()`

---

#### `analisar_repeat_statement(no_repeat: NoInterno)`
- **Responsabilidade:**  
  - Tratar tanto:
    - `op="repeatStatement"` (repita com contagem), quanto
    - `op="whileStatement"` (repita enquanto), se forem armazenados da mesma forma ou por funções separadas.
- **Entrada:**  
  - `no_repeat` com campos:
    - `expression`: expressão de contagem ou condição.
    - `statementList`: corpo do laço.
- **Saída:**  
  - Nenhuma.
- **Chama (para laço de contagem):**  
  - De Pessoa B: `tipo_expr = inferir_tipo_expressao(no_repeat.get("expression"))`  
  - Validar se tipo é numérico.
  - `abrir_escopo()`, `analisar_statement_list(no_repeat.get("statementList"))`, `fechar_escopo()`

---

#### `analisar_while_statement(no_while: NoInterno)`
*(se quiser separar explicitamente do `repeatStatement`)*

- **Responsabilidade:**  
  - Validar `whileStatement` (repita enquanto).
- **Entrada:**  
  - `no_while` com campos:
    - `expression`: condição lógica.
    - `statementList`: corpo do laço.
- **Saída:**  
  - Nenhuma.
- **Chama:**  
  - De Pessoa B: `tipo_cond = inferir_tipo_expressao(no_while.get("expression"))`
  - Validar tipo lógico.
  - `abrir_escopo()`, `analisar_statement_list(no_while.get("statementList"))`, `fechar_escopo()`

---

### 7. `returnStatement`

#### `analisar_return_statement(no_return: NoInterno)`
- **Responsabilidade:**  
  - Validar o uso de `returnStatement`.
  - Se a linguagem tiver escopos de função, verificar contexto (se é permitido retornar ali).
  - Verificar tipo do valor retornado, caso exista.
- **Entrada:**  
  - `no_return` com campo opcional `expressao`.
- **Saída:**  
  - Nenhuma direta (pode atualizar contexto de função, se existir).
- **Chama:**  
  - Se `expressao` não for `None`:
    - De Pessoa B: `tipo_ret = inferir_tipo_expressao(no_return.get("expressao"))`
  - Comparar `tipo_ret` com tipo de retorno esperado do contexto (sessão/função).

---

## PESSOA B – Funções e Responsabilidades

### 1. Ponto de Entrada para Expressões

#### `inferir_tipo_expressao(no_expr: NoInterno | NoFolha) -> str`
- **Responsabilidade:**  
  - Receber qualquer subárvore de expressão e devolver o **tipo resultante**.
  - Fazer o “dispatch” baseado em `op`/tipo do nó:
    - `binaryOp`
    - `unaryOp`
    - `coreFunction`, `sessionFunction`, `exerciseFunction`
    - Literais, identificadores, parênteses.
- **Entrada:**  
  - `no_expr`: nó de expressão.
- **Saída:**  
  - Uma string (ou enum) representando o tipo (`"numero"`, `"texto"`, `"logico"`, `"dedo"`, etc.).

---

### 2. Expressões Aritméticas e Relacionais

#### `analisar_sum_expression(no_sum: NoInterno) -> str`
- **Responsabilidade:**  
  - Processar estrutura equivalente a `<sum_expression>` (`+`, `-` se for binário).
  - Determinar tipo resultante da cadeia de somas.
- **Entrada:**  
  - Nó interno com `op="binaryOp"` envolvendo `OP_SUM`, ou estrutura de soma definida pelo AST.
- **Saída:**  
  - Tipo resultante da expressão.

---

#### `analisar_mult_expression(no_mult: NoInterno) -> str`
- **Responsabilidade:**  
  - Processar multiplicações (`OP_MULT`).
- **Entrada:**  
  - Nó com `op="binaryOp"` para `OP_MULT`.
- **Saída:**  
  - Tipo resultante.

---

#### `analisar_relational_expression(no_rel: NoInterno) -> str`
- **Responsabilidade:**  
  - Processar comparações (`IGUAL`, `DIFERENTE`, `MAIOR`, `MENOR`).
- **Entrada:**  
  - Nó com `op="binaryOp"` representando operação relacional.
- **Saída:**  
  - Tipo resultante (normalmente `"logico"`).

---

#### `analisar_unary_expression(no_unary: NoInterno) -> str`
- **Responsabilidade:**  
  - Processar expressão unária (`OP_SUM` como + ou - unário).
- **Entrada:**  
  - Nó com `op="unaryOp"`.
- **Saída:**  
  - Tipo resultante (ex.: numérico se operandos forem numéricos).

---

### 3. Expressões Primárias

#### `analisar_primary_expression(no_primary: NoInterno | NoFolha) -> str`
- **Responsabilidade:**  
  - Determinar tipo de:
    - Literais: `T_INT_LITERAL`, `T_FLOAT_LITERAL`, `T_STRING_LITERAL`, `LOGICO_LITERAL`, `DEDO_LITERAL`.
    - Identificadores: `T_IDENTIFICADOR` (consultando Pessoa A).
    - Chamadas de função: delegar para as funções adequadas.
    - Expressão pai (parênteses): chamar `inferir_tipo_expressao` na subexpressão.
- **Entrada:**  
  - Nó primário.
- **Saída:**  
  - Tipo resultante.

---

### 4. Literais e Identificadores

#### `tipo_de_literal(no_folha: NoFolha) -> str`
- **Responsabilidade:**  
  - Converter o tipo lexicográfico do literal (ex.: `T_INT_LITERAL`) em tipo semântico (`"numero"` etc.).
- **Entrada:**  
  - `no_folha` representando um literal.
- **Saída:**  
  - String representando tipo semântico.

---

#### `tipo_de_identificador(no_id: NoFolha, buscar_simbolo) -> str`
- **Responsabilidade:**  
  - Determinar o tipo de um identificador a partir da tabela de símbolos.
- **Entrada:**  
  - `no_id`: nó folha do identificador.
  - `buscar_simbolo`: função fornecida por Pessoa A.
- **Saída:**  
  - Tipo semântico do identificador.
- **Pode:**  
  - Acionar erro se variável não declarada ou não inicializada.

---

### 5. Lista de Argumentos

#### `analisar_argument_list(no_argument_list: NoInterno | None) -> list[str]`
- **Responsabilidade:**  
  - Percorrer estruturas `argumentList` (`expression`, `prox`).
  - Coletar tipos de cada argumento.
- **Entrada:**  
  - Raiz da lista de argumentos (ou `None`).
- **Saída:**  
  - Lista de tipos (`["numero", "texto", ...]`).

---

### 6. Chamadas de Função – Core

#### `analisar_core_function(no_core: NoInterno) -> str`
- **Responsabilidade:**  
  - Verificar chamadas a:
    - `FUNC_MOSTRAR`
    - `FUNC_ESPERAR`
    - `FUNC_ENTRADA`
  - Conferir número e tipo de argumentos conforme regras definidas.
  - Retornar tipo de retorno da função.
- **Entrada:**  
  - `no_core` com campos:
    - `funcao`: `NoFolha` indicando qual função (`FUNC_MOSTRAR`, etc.).
    - `argumentList`: nó de lista de argumentos ou `None`.
- **Saída:**  
  - Tipo resultante da chamada (ex.: `"vazio"`, `"texto"`, etc., a combinar).

---

### 7. Chamadas de Função – Sessão

#### `analisar_session_function(no_session_func: NoInterno) -> str`
- **Responsabilidade:**  
  - Verificar chamadas a:
    - `FUNC_CONECTAR_LUVA`
    - `FUNC_ADICIONAR_LUVA`
    - `FUNC_CALIBRAR_LUVA`
  - Conferir número/tipo de argumentos.
  - Opcionalmente atualizar estado semântico de sessão (via `inserir_simbolo`/estrutura compartilhada).
- **Entrada:**  
  - `no_session_func` com `funcao` e `argumentList`.
- **Saída:**  
  - Tipo de retorno da função (ex.: `"logico"`, `"sessao_luva"`, etc.).

---

### 8. Chamadas de Função – Exercícios

#### `analisar_exercise_function(no_exercise_func: NoInterno) -> str`
- **Responsabilidade:**  
  - Verificar chamadas a:
    - `FUNC_CRIAR_EXERCICIO`
    - `FUNC_CONFIG_EX_FORCA`
    - `FUNC_CONFIG_EX_TEMPO`
    - `FUNC_CONFIG_FORCA_ALVO`
    - `FUNC_LER_FORCA`
    - `FUNC_EXECUTAR_EXERCICIO`
  - Validar número e tipo de argumentos conforme regra de negócio.
  - Definir tipo de retorno:
    - Ex.: `"exercicio"`, `"numero"`, `"logico"`, etc.
  - Opcionalmente, registrar exercícios criados/configurados na tabela de símbolos (via Pessoa A).
- **Entrada:**  
  - `no_exercise_func` com `funcao` e `argumentList`.
- **Saída:**  
  - Tipo semântico da chamada.

---

### 9. Compatibilidade de Tipos

#### `tipos_sao_compatíveis(tipo_alvo: str, tipo_expr: str) -> bool`
- **Responsabilidade:**  
  - Verificar se valor de tipo `tipo_expr` pode ser atribuído a uma variável de tipo `tipo_alvo`.
  - Considerar coerções implícitas permitidas.
- **Entrada:**  
  - `tipo_alvo`, `tipo_expr`.
- **Saída:**  
  - `True`/`False`.

---

#### `tipo_resultante_operacao_binaria(operador: str, tipo_esq: str, tipo_dir: str) -> str`
- **Responsabilidade:**  
  - Determinar tipo resultante de operações binárias (`+`, `*`, `IGUAL`, etc.).
  - Lançar erro se combinação de tipos for inválida.
- **Entrada:**  
  - `operador`: ex.: `"OP_SUM"`, `"OP_MULT"`, `"IGUAL"`.
  - `tipo_esq`, `tipo_dir`: tipos dos operandos.
- **Saída:**  
  - Tipo resultante.

---

#### `tipo_resultante_operacao_unaria(operador: str, tipo_op: str) -> str`
- **Responsabilidade:**  
  - Determinar tipo da operação unária (`+expr`, `-expr`).
- **Entrada:**  
  - `operador`: ex.: `"OP_SUM"`.
  - `tipo_op`: tipo do operando.
- **Saída:**  
  - Tipo resultante.

---

### 10. Apoio ao `returnStatement`

#### `analisar_expressao_return(no_return: NoInterno) -> str | None`
- **Responsabilidade:**  
  - Se `return` tiver expressão, inferir seu tipo.
  - Se não tiver, indicar retorno sem valor.
- **Entrada:**  
  - `no_return` com campo opcional `expressao`.
- **Saída:**  
  - Tipo da expressão retornada ou `None` se não houver expressão.

---

## Resumo Rápido (Quem faz o quê?)

- **Pessoa A**
  - Escopos: `inicializar_contexto`, `abrir_escopo`, `fechar_escopo`.
  - Tabela de símbolos: `inserir_simbolo`, `buscar_simbolo`.
  - Erros semânticos: `registrar_erro_semantico`.
  - Estrutura do programa: `analisar_programa`, `analisar_sessao`.
  - Statements: `analisar_statement_list`, `analisar_statement`.
  - Declaração: `analisar_variable_declaration`.
  - Atribuição: `analisar_assignment_statement`.
  - Controle: `analisar_if_statement`, `analisar_repeat_statement`, `analisar_while_statement`.
  - Retorno: `analisar_return_statement`.

- **Pessoa B**
  - Expressões: `inferir_tipo_expressao`, `analisar_sum_expression`, `analisar_mult_expression`, `analisar_relational_expression`, `analisar_unary_expression`, `analisar_primary_expression`.
  - Literais/IDs: `tipo_de_literal`, `tipo_de_identificador`.
  - Argumentos: `analisar_argument_list`.
  - Funções: `analisar_core_function`, `analisar_session_function`, `analisar_exercise_function`.
  - Tipagem: `tipos_sao_compatíveis`, `tipo_resultante_operacao_binaria`, `tipo_resultante_operacao_unaria`.
  - Return: `analisar_expressao_return`.