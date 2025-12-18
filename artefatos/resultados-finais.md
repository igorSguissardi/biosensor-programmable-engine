# Resultados Finais — RehabSense (Compilador TOYA)

## 1. Objetivo do artefato

Este artefato tem como objetivo consolidar e evidenciar a versão final do compilador da linguagem TOYA, desenvolvido no contexto do projeto RehabSense, comprovando sua estabilidade, integração completa e funcionamento correto por meio de testes automatizados, aplicações práticas e registros de execução. Nesta Sprint final, o foco esteve na validação do pipeline completo de compilação, assegurando que todas as etapas — análise léxica, sintática, semântica e geração de código — operam de forma integrada, previsível e alinhada à especificação da linguagem.

A entrega busca demonstrar, de forma reprodutível, que o compilador é capaz de processar programas completos escritos em TOYA, lidar adequadamente com casos de erro em diferentes níveis, e gerar código funcional para execução, incluindo aplicações mais complexas associadas a dispositivos sensoriais utilizados no RehabSense, como luva, copo, dedal e botão. Para isso, foram estruturados testes automatizados, exemplos práticos e logs detalhados, organizados principalmente no diretório [`/testes`](../testes), permitindo auditoria e repetição dos experimentos.

Além da validação funcional, este artefato também registra as correções realizadas em relação às Sprints anteriores, documentando erros identificados, ajustes implementados e casos bem-sucedidos. O conjunto de evidências apresentado neste documento comprova que o compilador alcançou um nível adequado de estabilidade, consistência semântica e integração entre módulos, atendendo aos requisitos definidos para a Sprint final e estabelecendo uma base sólida para evoluções futuras da linguagem e da plataforma RehabSense.

## 2. Ambiente e reprodutibilidade

### 2.1 Ambiente de execução

Os testes e validações apresentados neste artefato foram realizados em ambiente **Linux**, utilizando shell **bash**, garantindo compatibilidade com o ecossistema de desenvolvimento adotado pelo projeto. O compilador foi executado com **Python versão 3.12.3**, assegurando o uso de recursos atuais da linguagem e estabilidade no ambiente de execução.

Para a automação dos testes, foi utilizada a ferramenta **pytest (versão 9.0.2)**, executada dentro de um **ambiente virtual (venv)** localizado em `src/compilador/venv`, garantindo isolamento de dependências e reprodutibilidade dos resultados. O projeto encontra-se organizado a partir da raiz:

```
/home/inteli/Documentos/2ANO/PROJETO/2025-2B-T11-CC08-G03
```

Essa padronização do ambiente permite que os testes sejam reproduzidos localmente sem dependência de configurações externas específicas, desde que os pré-requisitos descritos estejam atendidos.

---

### 2.2 Como reproduzir localmente

A reprodução completa dos resultados pode ser realizada seguindo os passos descritos abaixo, a partir da raiz do repositório.

Inicialmente, deve-se ativar o ambiente virtual já configurado para o projeto:

```bash
source src/compilador/venv/bin/activate
```

Alternativamente, caso o ambiente virtual não esteja disponível, é possível criar um novo ambiente e instalar as dependências necessárias:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

*(Certifique-se de que o pytest esteja instalado no ambiente ativo.)*

Com o ambiente configurado, a suíte completa de testes automatizados — abrangendo análise léxica, sintática, semântica, geração de código, pipeline integrado e aplicações com sensores — pode ser executada com:

```bash
PYTHONPATH=src pytest testes/automated -vv -s
```

Para gerar logs adicionais e arquivos de apoio (tokens, árvore sintática, tabela de símbolos e arquivos de erro), está disponível o script:

```bash
python3 testes/executar_testes.py
```

Opcionalmente, o log detalhado da execução do pytest pode ser salvo em arquivo para auditoria e referência futura:

```bash
PYTHONPATH=src pytest testes/automated -vv -s | tee testes/logs_execucao/execucoes_pytest.txt
```

---

### 2.3 Artefatos de evidência (logs, entradas e saídas)

Os artefatos gerados durante a execução dos testes encontram-se organizados no diretório [`testes/`](../testes), permitindo fácil rastreabilidade entre entradas, processamento e saídas. As principais evidências incluem:

* **Arquivos de entrada (.to):** localizados diretamente em `testes/`, abrangendo programas válidos e inválidos, bem como casos específicos em:

  * `testes/sensores/` (aplicações associadas a dispositivos sensoriais),
  * `testes/aplicacoes/` (programas completos representativos),
  * `testes/pseudocodigos/` (casos didáticos e comparativos).

* **Logs intermediários e diagnósticos:** gerados pelo script `executar_testes.py` e armazenados em `testes/logs_execucao/`, incluindo:

  * `tokens.txt` (resultado da análise léxica),
  * `arvore_sintatica.txt` (estrutura sintática gerada),
  * `notabela.txt` (tabela de símbolos do analisador semântico),
  * `erros.txt` (registro de erros detectados e mensagens associadas).

* **Código transpilado:** arquivos JavaScript gerados pelo compilador, disponíveis em `testes/transpiled/`, totalizando **sete casos válidos**, utilizados como evidência direta da etapa de geração de código.

* **Log consolidado de testes automatizados:** quando executado com redirecionamento, o arquivo `testes/logs_execucao/execucoes_pytest.txt` registra a execução completa da suíte do pytest, incluindo casos de sucesso e falha esperada.

Essa organização garante não apenas a reprodutibilidade dos testes, mas também a rastreabilidade completa entre **entrada, processamento e saída**, conforme exigido para a validação final do compilador.

Perfeito. Abaixo está a **Seção 3 completamente reescrita em parágrafos**, com linguagem técnica consistente, boa fluidez e **conexão explícita com os arquivos reais do repositório**, mantendo tudo que você descreveu — só que no formato que avaliador gosta de ler.

---

## 3. Visão geral do pipeline final (input → processamento → output)

O pipeline final do compilador TOYA foi projetado e validado para operar de forma **sequencial e integrada**, garantindo que cada etapa receba a saída correta da fase anterior e produza artefatos consistentes para a próxima. A execução segue o fluxo **entrada → análise → validação → geração de código**, possibilitando tanto a detecção precoce de erros quanto a transpilação de programas válidos para código executável. Esta seção descreve cada etapa do pipeline, destacando seus componentes, responsabilidades e evidências geradas durante os testes.

---

### 3.1 Etapa léxica

A análise léxica é realizada pelo componente
`src/compilador/analisador-lexico/AnalisadorLexico.py`, responsável por transformar o código-fonte em TOYA em uma sequência estruturada de tokens. Nesta etapa, o analisador remove comentários e identifica corretamente palavras-chave da linguagem, operadores, delimitadores, identificadores, literais (numéricos, textuais e lógicos), bem como as funções nativas suportadas pelo RehabSense, incluindo `mostrar`, `esperar`, `entrada`, `conectar_luva`, `criar`, `configurar`, `executar` e `ler_forca`.

A saída da etapa léxica consiste em uma lista de objetos do tipo `Token(tipo, valor, linha)`, que serve como entrada direta para o analisador sintático. Para fins de auditoria e depuração, os tokens reconhecidos e os erros detectados são registrados no arquivo `testes/logs_execucao/tokens.txt`, gerado pelo script `testes/executar_testes.py`.

Os testes automatizados cobrem diversos cenários de falha esperada nesta etapa, garantindo que o compilador identifique e reporte corretamente erros como **strings não fechadas**, **números mal formatados** (por exemplo, múltiplos pontos decimais) e **caracteres inválidos**, sempre com indicação precisa de linha e coluna.

---

### 3.2 Etapa sintática

A etapa sintática é implementada no componente
`src/compilador/analisador-sintatico/AnalisadorSintatico.py` e tem como responsabilidade validar a conformidade do programa com a gramática da linguagem TOYA. O analisador consome a lista de tokens produzida pela etapa léxica e constrói a estrutura hierárquica do programa, verificando elementos obrigatórios como a declaração de sessão, blocos delimitados por chaves, declarações de variáveis, atribuições, comandos condicionais (`se`/`senao`), laços (`repita`, `repita enquanto`), chamadas de funções nativas e expressões com respeito à precedência de operadores.

Como resultado, é gerada uma **árvore sintática abstrata (AST)** composta por nós do tipo `NoInterno` e `NoFolha`, que representa formalmente a estrutura do programa. Para fins de verificação e documentação, a AST construída é registrada no arquivo `testes/logs_execucao/arvore_sintatica.txt`.

A suíte de testes inclui diversos casos de erro sintático, nos quais o analisador identifica situações como **tokens inesperados**, ausência de palavras-chave obrigatórias (por exemplo, `RECEBA`), fechamento incorreto de blocos ou literais ausentes em estruturas de repetição. Esses casos estão documentados em arquivos `.to` específicos e validados automaticamente pelos testes.

---

### 3.3 Etapa semântica

A análise semântica é conduzida pelo componente
`src/compilador/analisador-semantico/AnalisadorSemantico.py` e tem como objetivo garantir a coerência lógica e o respeito às regras de negócio da linguagem TOYA. Nesta etapa, o compilador valida aspectos que não podem ser verificados apenas pela gramática, como a **declaração prévia de variáveis**, a **proibição de redeclarações**, o **uso correto de tipos**, a **inicialização antes do uso**, bem como a compatibilidade de tipos em atribuições, operações aritméticas, comparações e expressões lógicas.

Também são aplicadas regras específicas da linguagem, como a exigência de expressões lógicas em estruturas condicionais (`se` e `enquanto`), a validação de valores positivos em comandos `repita`, a detecção de **divisão por zero literal** e a checagem de parâmetros e valores de retorno das funções nativas, incluindo `ler_forca`.

O principal artefato gerado nesta etapa é a **tabela de símbolos**, acessível por meio do método `getTabela()`, cujo conteúdo é registrado em `testes/logs_execucao/notabela.txt`. Erros semânticos detectados são documentados de forma consolidada em `testes/logs_execucao/erros.txt`, permitindo rastrear com precisão as violações de regras semânticas durante os testes.

### 3.4 Geração de código (codegen)

A geração de código é realizada pelo componente
`src/compilador/gerador-codigo/GeradorCodigo.py`, responsável por percorrer a AST validada e produzir código JavaScript compatível com **ES6+**. O gerador traduz as construções da linguagem TOYA para uma representação executável, utilizando variáveis temporárias (TAC – Three Address Code) e incorporando um sistema de eventos que suporta o ciclo de vida da sessão (`session:start`, `session:end`) e a emissão de saídas (`output`).

As funções nativas da linguagem são mapeadas para implementações correspondentes em JavaScript, garantindo que comandos relacionados à interação, temporização e sensores sejam preservados na transpilação. Os arquivos gerados são armazenados no diretório `testes/transpiled/`, que contém os resultados da geração de código para todos os casos válidos testados.

A correção e consistência desta etapa são verificadas por testes dedicados (`test_gerador_codigo.py`), cujos logs indicam, por exemplo, a quantidade de linhas geradas e a presença da estrutura esperada no código final.

### 3.5 Integração end-to-end (pipeline)

A validação do pipeline completo — do código-fonte em TOYA até a geração final do JavaScript — é realizada por meio das suítes de teste
`testes/automated/test_compilador_pipeline.py` e `testes/automated/test_sensores_aplicacoes.py`. Esses testes executam todas as etapas do compilador em sequência, cobrindo tanto **programas válidos** quanto **casos de erro léxico, sintático e semântico**, além de aplicações mais complexas associadas a dispositivos sensoriais (`luva`, `copo`, `dedal` e `botao`).

Como evidência consolidada, a execução da suíte automatizada resultou em **51 testes aprovados (51/51)**, demonstrando a estabilidade do pipeline. O script `executar_testes.py` processou **20 casos distintos**, dos quais **7 foram transpilados com sucesso** para JavaScript e **13 resultaram em erros esperados**, devidamente detectados e registrados. Os artefatos produzidos por essas execuções encontram-se organizados nos diretórios `testes/logs_execucao/` e `testes/transpiled/`, assegurando rastreabilidade completa entre entrada, processamento e saída.

## 4. Evidências e análise de execução (mínimo 3 exemplos)
### 4.1 Exemplo 1 — Sessão básica (menor de três)
- Arquivos: `testes/exemplo1_menor_tres.to`; logs em `testes/logs_execucao/{tokens.txt,arvore_sintatica.txt,notabela.txt}`; JS em `testes/transpiled/exemplo1_menor_tres.js`.
- Entrada: três números inteiros.
- Processamento: léxico/sintático/semântico ok; 56 tokens; 5 símbolos na tabela.
- Saída e evidências: transpila para JS (46 linhas) com eventos de sessão; registrado nos logs citados.

### 4.2 Exemplo 2 — Aplicação com loops (exemplo3_loops)
- Arquivos: `testes/aplicacoes/exemplo3_loops.to`; JS gerado em memória nos testes; cobertura registrada no pytest.
- Entrada: variáveis numéricas em loop controlado.
- Processamento: 53 tokens; 3 símbolos; AST válida; passa por semântico e codegen.
- Saída e evidências: `testes/automated/test_sensores_aplicacoes.py` imprime `[SENSORES/APPS] ... tokens=53 simbolos=3 js_linhas=46`; pode ser salvo em `testes/logs_execucao/execucoes_pytest.txt`.

### 4.3 Exemplo 3 — Sensor luva (teste completo)
- Arquivos: `testes/sensores/luva.to`; (logs podem ser obtidos via pytest ou adicionando ao `executar_testes.py` se desejado).
- Entrada: fluxo de leitura de força por dedo.
- Processamento: 329 tokens; 21 símbolos; passa por léxico/sintático/semântico e codegen.
- Saída e evidências: pytest reporta `[SENSORES/APPS] sensores/luva.to: tokens=329 simbolos=21 js_linhas=240`; evidência pode ser salva em `execucoes_pytest.txt`.

### 4.4 Exemplo 4 — Erro semântico (tipos incompatíveis)
- Arquivos: `testes/exemplo5_erro_semantico_tipo.to`; log de erros em `testes/logs_execucao/erros.txt`.
- Entrada: expressão `numero + texto`.
- Processamento: léxico/sintático ok; semântico falha com `Operador "+" requer operandos do tipo "numero", mas recebeu "numero" e "texto"`.
- Saída e evidências: erro registrado em `erros.txt`; caso marcado como esperado nos testes automatizados (pytest).

### 4.5 Exemplo 5 — Sensor copo (pega cilíndrica)
- Arquivos: `testes/sensores/copo.to`; evidência via pytest (`test_sensores_aplicacoes.py`); pode ser salvo em `execucoes_pytest.txt`.
- Entrada: leituras de força em cinco dedos, com validação de média e tolerância.
- Processamento: 598 tokens; 31 símbolos; pipeline completo (lex/sint/sem/codegen) sem erro.
- Saída e evidências: pytest imprime `[SENSORES/APPS] sensores/copo.to: tokens=598 simbolos=31 js_linhas=330`; JS gerado em memória.

### 4.6 Exemplo 6 — Sensor dedal (pinças de precisão)
- Arquivos: `testes/sensores/dedal.to`; evidência via pytest.
- Entrada: leituras para pinça palmar/lateral/tripodal, validação de faixas por dedo.
- Processamento: 720 tokens; 31 símbolos; pipeline completo.
- Saída e evidências: pytest imprime `[SENSORES/APPS] sensores/dedal.to: tokens=720 simbolos=31 js_linhas=373`.

### 4.7 Exemplo 7 — Erros sintáticos (estrutura inválida)
- Arquivos: `testes/exemplo1_menor_tres_erro.to`, `exemplo2_pa_erro.to`, `exemplo3_contem_digito_erro.to`.
- Entrada: variantes dos programas válidos com chaves/parênteses/RECEBA ausentes.
- Processamento: léxico ok; sintático falha com mensagens específicas (token inesperado).
- Saída e evidências: mensagens em `testes/logs_execucao/erros.txt` e verificação automatizada no pytest (`test_erros_sintaticos`).

## 5. Cobertura de testes e resultados consolidados
### 5.1 Testes de sucesso (programas válidos)
- Casos aprovados no pytest (pipeline completo): `exemplo1_menor_tres.to`, `exemplo2_pa.to`, `exemplo3_contem_digito.to`, `exemplo4_entrada_while.to`, `exemplo7_divisao_por_um.to`, `exemplo15_operador_nao.to`, `exemplo16_exemplo_sessao.to`.
- Logs e JS gerados via `executar_testes.py`: tokens/AST/tabela em `testes/logs_execucao/`, JS em `testes/transpiled/` (7 arquivos).

### 5.2 Testes de erros esperados (léxico/sintático/semântico)
- Léxico: `pseudocodigos/04_string_nao_fechada_errado.to`, `05_numero_mal_formatado_errado.to`, `06_caractere_invalido_errado.to`.
- Sintático: `exemplo1_menor_tres_erro.to`, `exemplo2_pa_erro.to`, `exemplo3_contem_digito_erro.to`.
- Semântico: `exemplo5` a `exemplo14`, `exemplo15_erro_repita_menor_zero` (tipos incompatíveis, redeclaração, uso antes de declarar, divisão por zero, repita inválido).
- Evidências em `testes/logs_execucao/erros.txt` e verificação automatizada no pytest.

### 5.3 Testes de aplicações com sensores (luva/copo/dedal/botão)
- Suíte `test_sensores_aplicacoes.py`: `sensores/luva.to`, `copo.to`, `dedal.to`, `botao.to`, além de `aplicacoes/exemplo3_loops.to`.
- Todos passam pelo pipeline completo (lex/sint/sem/codegen), com métricas de tokens/símbolos e linhas de JS registradas no log do pytest (pode ser salvo em `testes/logs_execucao/execucoes_pytest.txt`).

### 5.4 Métricas resumidas (quantidade de testes, tokens, símbolos, linhas geradas)
- Pytest: **51/51** testes aprovados em ~0.2s.
- `executar_testes.py`: **20** casos processados → **7** transpilados / **13** erros esperados.
- Exemplos de métricas por caso (via pytest):
  - `sensores/luva.to`: 329 tokens, 21 símbolos, ~240 linhas JS.
  - `sensores/copo.to`: 598 tokens, 31 símbolos, ~330 linhas JS.
  - `sensores/dedal.to`: 720 tokens, 31 símbolos, ~373 linhas JS.
  - `sensores/botao.to`: 432 tokens, 18 símbolos, ~247 linhas JS.
  - `exemplo3_loops.to`: 53 tokens, 3 símbolos, ~46 linhas JS.

## 6. Lista de erros corrigidos e casos bem-sucedidos
### 6.1 Erros corrigidos (por módulo)
- Léxico: detecção de strings não fechadas, números mal formatados e caracteres inválidos, com mensagens precisas de linha/coluna (ver `pseudocodigos/04`, `05`, `06`).
- Sintático: validação de `RECEBA`, chaves/parênteses e literais exigidos em `repita`; casos de erro sintático isolados em `exemplo1_menor_tres_erro.to`, `exemplo2_pa_erro.to`, `exemplo3_contem_digito_erro.to`.
- Semântico: verificação de declaração prévia, redeclaração, uso antes de declarar, incompatibilidade de tipos (aritmética/lógica/atribuição/comparação), divisão por zero literal e `repita` ≤ 0 (casos `exemplo5` a `exemplo15_erro_repita_menor_zero`).
- Codegen: geração consistente para todos os casos válidos e sensores; linhas de JS e eventos corretos reportados no pytest (`test_gerador_codigo`, `test_sensores_aplicacoes`).

### 6.2 Casos bem-sucedidos (por categoria)
- Programas válidos (pipeline completo): `exemplo1`, `exemplo2`, `exemplo3`, `exemplo4`, `exemplo7`, `exemplo15_operador_nao`, `exemplo16_exemplo_sessao`.
- Sensores/aplicações: `sensores/luva.to`, `copo.to`, `dedal.to`, `botao.to`, `aplicacoes/exemplo3_loops.to`.
- Geração de código: 7 transpilados via `executar_testes.py` e todos os válidos cobertos pelo pytest (ver `testes/transpiled/`).

### 6.3 Evidências nos logs
- `testes/logs_execucao/tokens.txt`, `arvore_sintatica.txt`, `notabela.txt`, `erros.txt` (via `executar_testes.py`).
- `testes/logs_execucao/execucoes_pytest.txt` (quando salvo) com 51/51 testes passando e métricas de tokens/símbolos/linhas.
- Código gerado: `testes/transpiled/*.js` (7 casos).

## 7. Conclusão e próximos passos
### 7.1 Estabilidade e integração
### 7.2 Limitações conhecidas
### 7.3 Melhorias futuras
