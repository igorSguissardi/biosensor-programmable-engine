# Documentação da Aplicação - Versão 2.0

**Nota Importante:** Este documento apresenta as melhorias e aprimoramentos implementados no **frontend** da IDE RehabSense durante a **Sprint 2**. Para informações completas sobre o **backend**, **compilador** e **funcionalidades base** da aplicação, consulte a [**Documentação da Versão 1.0 (ide_versao1.md)**](./ide_versao1.md).

---

## Sobre esta Versão

Esta documentação complementa a [versão anterior](./ide_versao1.md) e foca exclusivamente nas **melhorias de acessibilidade e experiência do usuário** implementadas no frontend. O backend e o compilador mantêm a mesma estrutura documentada na versão 1.0, portanto, não serão repetidos aqui.

### O que há de novo na Versão 2.0

A **Sprint 2** trouxe melhorias significativas focadas em tornar a IDE RehabSense mais **inclusiva** e **acessível** para todos os usuários, especialmente pessoas com deficiências visuais, motoras ou cognitivas. Todas as melhorias foram implementadas seguindo as diretrizes **WCAG 2.1 (Web Content Accessibility Guidelines)**. As principais melhorias implementadas incluem a conformidade total com o requisito **RNF06 - Acessibilidade WCAG 2.1 Nível AA**, a introdução de um modo de **alto contraste** com paleta de cores otimizada, a funcionalidade de **ajuste de tamanho de fonte** em três níveis, suporte completo para **navegação por teclado**, a implementação de **skip links** para navegação rápida.

---

## Estrutura da Documentação

### Seções Mantidas da Versão 1.0

As seções que descrevem o **Backend Completo** (incluindo Autenticação, gestão de Usuários, Pacientes, Planos Terapêuticos, Agendamentos, Sessões, Dispositivos, Telemetria, Relatórios e Arquivos) e o **Compilador e Analisador Léxico** (Linguagem RehabSense, Analisador Léxico, API e integração com o frontend) permanecem **inalteradas** e podem ser consultadas na [documentação anterior](./ide_versao1.md).

### Seções Atualizadas nesta Versão

Esta documentação apresenta detalhes sobre as melhorias de acessibilidade no **Frontend**, os requisitos funcionais aprimorados com esses recursos e a nova **documentação de testes** de acessibilidade.

---

## Frontend - Melhorias de Acessibilidade (Sprint 2)

### Contexto e Arquitetura Base

O frontend da IDE RehabSense, construído como uma aplicação **Electron + React + Vite**, mantém sua arquitetura original documentada na [versão 1.0](./ide_versao1.md), utilizando **Material UI 7**, **Styled Components** e **Tailwind CSS**. A estrutura de roteamento protegido, layout responsivo, serviços REST com refresh automático de token e processos Electron para integração com o sistema operacional continuam sendo a base da aplicação.

### Visão Geral das Melhorias

Na **Sprint 2**, o frontend recebeu melhorias significativas em **acessibilidade**, elevando a conformidade com as diretrizes **WCAG 2.1 Nível AA** e implementando parcialmente o **Nível AAA**. Estas melhorias garantem que a aplicação seja utilizável por pessoas com diferentes necessidades, seguindo os princípios de ser **perceptível, operável, compreensível e robusta**.

### Arquitetura de Acessibilidade

A implementação de acessibilidade foi estruturada em três camadas: uma **camada de contexto** para gerenciamento global de preferências, uma **camada de componentes** reutilizáveis com suporte a acessibilidade e uma **camada de aplicação** que integra esses recursos em todas as páginas.

#### 1. Context de Acessibilidade (`AccessibilityContext.tsx`)

O sistema de acessibilidade é um contexto React, localizado em `src/frontend/src/renderer/context/AccessibilityContext.tsx`. Ele gerencia de forma centralizada o estado global de acessibilidade, como o modo de alto contraste e o tamanho da fonte. Suas responsabilidades incluem persistir as preferências do usuário no `localStorage` do navegador, aplicar essas configurações automaticamente em toda a aplicação e fornecer hooks para que os componentes filhos possam consumir e modificar esses estados. As preferências são salvas com as chaves `rehabsense-high-contrast` e `rehabsense-font-size` e aplicadas dinamicamente ao elemento `<html>` através de atributos `data-`, permitindo que estilos CSS globais ajustem a aparência da interface em tempo real.

#### 2. Menu de Acessibilidade (`AccessibilityMenu.tsx`)

Um componente de menu, localizado em `src/frontend/src/renderer/components/AccessibilityMenu.tsx`, oferece uma interface visual para o usuário ajustar suas preferências. Ele se manifesta como um **botão flutuante** com um ícone de acessibilidade, sempre visível no canto inferior direito da tela. Ao ser clicado, um menu dropdown exibe as opções, incluindo um **toggle para o modo de alto contraste** e um **seletor de tamanho de fonte** com três níveis. O próprio menu é totalmente acessível, com labels ARIA, navegação por teclado e indicadores de foco. Ele consome o contexto de acessibilidade para ler e atualizar as preferências do usuário.

#### 3. Skip Link (`SkipLink.tsx`)

Para facilitar a navegação por teclado, um componente de "skip link" foi implementado em `src/frontend/src/renderer/components/SkipLink.tsx`. Este link, invisível por padrão, torna-se visível ao receber foco via Tab e permite que usuários de leitores de tela ou teclado pulem diretamente para a área de conteúdo principal da página, identificada pelo `id="main-content"`. Isso evita a necessidade de navegar repetitivamente por menus e barras laterais a cada mudança de página. O link é estilizado para ter alto contraste e um z-index elevado, garantindo sua visibilidade quando focado.

### Estilos de Alto Contraste

Um arquivo CSS dedicado, `src/frontend/src/renderer/styles/accessibility.css`, define todas as regras de estilo para o modo de alto contraste. Seguindo as diretrizes WCAG 2.1 Nível AAA, foi criada uma paleta de cores com contraste de 21:1, utilizando preto puro para o fundo, branco para o texto, e amarelo e ciano vibrantes para elementos primários, bordas e indicadores de foco. Os estilos são aplicados globalmente usando um seletor de atributo (`html[data-high-contrast="true"]`) e a diretiva `!important` para sobrescrever os estilos do Material UI, garantindo que o modo de alto contraste tenha sempre precedência sobre a aparência padrão.

### Estilos de Tamanho de Fonte

O ajuste do tamanho da fonte é controlado por uma escala multiplicadora no elemento raiz `<html>`. São oferecidos três tamanhos: "pequeno" (87.5% do tamanho base), "médio" (100%, o padrão) e "grande" (125%). Como todos os componentes da aplicação utilizam unidades relativas como `rem` e `em`, a mudança no `font-size` da raiz escala proporcionalmente todos os textos e elementos da interface, mantendo a harmonia do layout.

### Navegação por Teclado

Foi realizada uma auditoria completa para garantir que todos os elementos interativos sejam acessíveis por teclado. Elementos nativos como botões e links funcionam por padrão, enquanto componentes customizados receberam um `tabIndex={0}` e handlers de eventos para as teclas "Enter" e "Espaço". A ordem de foco segue a estrutura lógica do DOM, e modais foram configurados para "prender" o foco, impedindo a navegação para elementos fora deles enquanto estiverem abertos. Por exemplo, botões customizados foram implementados com o `role="button"` e um evento `onKeyDown` que dispara a ação do botão ao pressionar "Enter" ou "Espaço".

### Feedback Visual Aprimorado

Os indicadores de foco foram aprimorados para serem mais visíveis, com um contorno de 3 pixels que se destaca tanto no modo padrão quanto no de alto contraste. As interações com o mouse também receberam feedback visual claro, com mudanças de cor e transformações sutis em estados de `hover` e `active`. As transições de estado, como a seleção de um item, são animadas suavemente para fornecer um feedback claro da ação do usuário.

### Integração com Componentes Existentes

As melhorias de acessibilidade foram integradas em todas as páginas existentes. O `Dashboard.tsx` agora possui um container de conteúdo principal identificado para o skip link e labels ARIA nos cards de KPI. As telas de `Pacientes.tsx` e `NovoPaciente.tsx` tiveram seus formulários e tabelas adaptados com labels e validação acessível. A página `Programacao.tsx` recebeu roles e estados ARIA nos padrões SHAP, sliders com `aria-valuetext` e feedback de compilação acessível. A sessão de reabilitação e a barra lateral também foram atualizadas para anunciar status e indicar a página atual corretamente.

### Conformidade WCAG 2.1

A aplicação atinge conformidade com todos os critérios de Nível A e AA da WCAG 2.1 abordados, como contraste mínimo, redimensionamento de texto, navegação por teclado, ordem de foco, foco visível e uso de ARIA. Além disso, atinge parcialmente o Nível AAA com a implementação de um modo de alto contraste com relação de 21:1.

### Melhorias Futuras

Os próximos passos para aprimorar ainda mais a acessibilidade incluem a implementação de `FocusTrap` em todos os modais, a adição de texto alternativo em todas as imagens, o suporte ao modo de animações reduzidas (`prefers-reduced-motion`), a criação de um tema escuro nativo, a documentação de atalhos de teclado e a implementação de um modo de leitura simplificado para relatórios.

---

## Compilador TOYA - Melhorias e Arquitetura Completa (Sprint 2)

### Arquitetura do Compilador

O compilador TOYA é estruturado em três camadas principais: a **API REST**, o **Analisador Léxico** e o **Analisador Sintático**. Cada camada tem responsabilidades bem definidas e trabalha em conjunto para transformar código-fonte TOYA em uma estrutura de dados processável.

#### 1. API REST (FastAPI)

**Localização:** `src/compilador/api/main.py`

A API fornece endpoints HTTP para que o frontend da IDE possa compilar código TOYA. Construída com **FastAPI**, oferece documentação automática via Swagger e tratamento robusto de erros.

**Características principais:**
- **Versão:** 2.0.0
- **Porta:** 8000
- **CORS:** Habilitado para todas as origens (desenvolvimento)
- **Validação:** Aceita apenas arquivos com extensão `.to`

**Endpoints disponíveis:**

| Endpoint | Método | Descrição | Retorno |
|----------|--------|-----------|---------|
| `/` | GET | Informações sobre a API | Mensagem de boas-vindas e lista de endpoints |
| `/health` | GET | Verifica saúde do serviço | Status dos componentes (léxico e sintático) |
| `/analyze` | POST | Análise léxica | Lista de tokens em JSON ou texto |
| `/parse` | POST | Análise sintática | Árvore Sintática Abstrata (AST) |
| `/compile` | POST | Análise completa (léxica + sintática) | Tokens e AST combinados |

**Formato de resposta para `/analyze` (JSON):**
```json
{
  "success": true,
  "filename": "exemplo.to",
  "total_tokens": 42,
  "tokens": [
    {"tipo": "INICIA_SESSAO", "valor": "INICIA_SESSAO", "linha": 1},
    {"tipo": "T_STRING_LITERAL", "valor": "\"Treino\"", "linha": 1}
  ]
}
```

**Formato de resposta para `/parse` (JSON):**
```json
{
  "success": true,
  "filename": "exemplo.to",
  "ast": {
    "tipo": "NoInterno",
    "op": "sessao",
    "filhos": {
      "nome": {"tipo": "NoFolha", "op": "T_STRING_LITERAL", "valor": "\"Treino\"", "linha": 1},
      "statementList": { ... }
    }
  }
}
```

**Tratamento de erros:**

A API retorna códigos HTTP apropriados e mensagens detalhadas para diferentes tipos de erro:

- **415 Unsupported Media Type:** Arquivo não possui extensão `.to`
- **400 Bad Request:** Erros léxicos ou sintáticos, com detalhes de linha, coluna e caractere
- **500 Internal Server Error:** Erros inesperados do servidor

Exemplo de erro léxico:
```json
{
  "error": "Erro Léxico",
  "message": "Símbolo '@' inválido",
  "linha": 5,
  "coluna": 12,
  "caractere": "@",
  "arquivo": "exemplo.to",
  "full_message": "Arquivo 'exemplo.to' - linha 5 - coluna 12 - caractere '@': Símbolo '@' inválido"
}
```

#### 2. Analisador Léxico

**Localização:** `src/compilador/analisador-lexico/`

**Arquivos:**
- `AnalisadorLexico.py` - Classe principal do analisador
- `ClassesAuxiliares.py` - Classes `Token` e `LexicalException`

**Responsabilidades:**
- Ler código-fonte e transformá-lo em uma sequência de tokens
- Remover comentários (de linha `//` e de bloco `/* */`)
- Identificar palavras-chave, operadores, literais e identificadores
- Validar caracteres e detectar erros léxicos

**Tokens reconhecidos:**

A linguagem TOYA possui os seguintes tipos de tokens:

**Estrutura de sessão:**
- `INICIA_SESSAO`, `FINALIZA_SESSAO`

**Estrutura de controle:**
- `se`, `senao`, `repita`, `retorna`

**Tipos de dados:**
- `numero`, `texto`, `logico`, `dedo`

**Funções nativas:**
- **Sessão:** `mostrar`, `esperar`
- **Luva:** `conectar_luva`, `adicionar_luva`, `calibrar_luva`
- **Exercícios:** `criar_exercicio`, `configurar_exercicio_forca`, `configurar_exercicio_tempo`, `configurar_forca_alvo`, `ler_forca`, `executar_exercicio`

**Literais:**
- **Lógicos:** `verdadeiro`, `falso`
- **Dedos:** `polegar`, `indicador`, `medio`, `anelar`, `minimo`
- **Números:** Inteiros (`42`) e decimais (`3.14`)
- **Strings:** Delimitadas por aspas simples ou duplas (`"texto"`, `'texto'`)

**Operadores:**
- **Aritméticos:** `+`, `-`, `*`, `/`, `//`, `%`
- **Lógicos:** `e`, `E`, `ou`, `OU`
- **Relacionais:** `==`, `!=`, `>`, `<`
- **Atribuição:** `=`

**Delimitadores:**
- `{`, `}`, `(`, `)`, `,`

**Processo de análise léxica:**

1. **Pré-processamento:** Remove comentários preservando números de linha
2. **Tokenização:** Percorre o código caractere por caractere
3. **Identificação:** Classifica cada lexema em um tipo de token
4. **Validação:** Detecta caracteres inválidos e formatos incorretos
5. **Retorno:** Lista de objetos `Token` com tipo, valor e linha

**Tratamento de strings:**
- Suporta aspas simples e duplas
- Detecta strings não fechadas
- Preserva quebras de linha dentro de strings

**Tratamento de números:**
- Diferencia inteiros de decimais
- Valida formato (evita múltiplos pontos decimais)
- Distingue pontos decimais de operadores de range (`1..10`)

**Detecção de erros:**

O analisador léxico lança exceções do tipo `LexicalException` quando encontra:
- Caracteres inválidos (`@`, `#`, `$`, etc.)
- Strings não fechadas
- Números mal formatados
- Caracteres não imprimíveis

#### 3. Analisador Sintático

**Localização:** `src/compilador/analisador-sintatico/`

**Arquivos:**
- `AnalisadorSintatico.py` - Classe principal do parser
- `ClassesAuxiliares.py` - Classes `NoInterno`, `NoFolha`, `SyntaxException`, `Token`

**Responsabilidades:**
- Analisar a sequência de tokens seguindo a gramática TOYA
- Construir uma Árvore Sintática Abstrata (AST)
- Validar a estrutura sintática do programa
- Detectar e reportar erros sintáticos

**Estratégia de parsing:**

O analisador utiliza a técnica de **parsing descendente recursivo (top-down)**, onde cada regra da gramática é implementada como um método da classe. A estrutura é predictiva com lookahead de 1 token.

**Gramática TOYA (simplificada):**

```
<programa> ::= <sessao>

<sessao> ::= INICIA_SESSAO T_STRING_LITERAL ABRE_CHAVES <statement_list> FECHA_CHAVES FINALIZA_SESSAO

<statement_list> ::= <statement> <statement_list> | ε

<statement> ::= <variable_declaration>
              | <assignment_statement>
              | <if_statement>
              | <repeat_statement>
              | <return_statement>
              | <function_call_statement>

<variable_declaration> ::= <type> T_IDENTIFICADOR RECEBA <expression>

<assignment_statement> ::= T_IDENTIFICADOR RECEBA <expression>

<if_statement> ::= SE ABRE_PARENTESES <expression> FECHA_PARENTESES
                   ABRE_CHAVES <statement_list> FECHA_CHAVES [<else_part>]

<repeat_statement> ::= REPITA ABRE_PARENTESES <expression> FECHA_PARENTESES
                       ABRE_CHAVES <statement_list> FECHA_CHAVES

<expression> ::= <sum_expression>
<sum_expression> ::= <mult_expression> <sum_tail>
<mult_expression> ::= <relational_expression> <mult_tail>
<relational_expression> ::= <unary_expression> [<relational_operator> <unary_expression>]
<primary_expression> ::= T_IDENTIFICADOR | literal | <function_call> | ( <expression> )
```

**Estrutura da AST:**

A AST é composta por dois tipos de nós:

**NoFolha:** Representa tokens terminais (literais, identificadores, operadores)
```python
NoFolha(op="T_INT_LITERAL", valor="42", linha=5)
```

**NoInterno:** Representa construções sintáticas (declarações, expressões, comandos)
```python
NoInterno(
    op="variableDeclaration",
    tipo=NoFolha(op="TIPO_NUMERO", valor="numero", linha=3),
    id=NoFolha(op="T_IDENTIFICADOR", valor="forca", linha=3),
    expressao=NoFolha(op="T_INT_LITERAL", valor="50", linha=3)
)
```

**Exemplo de AST para um programa completo:**

Código TOYA:
```toya
INICIA_SESSAO "Treino de Força" {
    numero forca = 50
    mostrar(forca)
}
FINALIZA_SESSAO
```

AST gerada:
```python
NoInterno(
    op="sessao",
    nome=NoFolha(op="T_STRING_LITERAL", valor='"Treino de Força"', linha=1),
    statementList=NoInterno(
        op="statementList",
        statement=NoInterno(
            op="variableDeclaration",
            tipo=NoFolha(op="TIPO_NUMERO", valor="numero", linha=2),
            id=NoFolha(op="T_IDENTIFICADOR", valor="forca", linha=2),
            expressao=NoFolha(op="T_INT_LITERAL", valor="50", linha=2)
        ),
        prox=NoInterno(
            op="statementList",
            statement=NoInterno(
                op="coreFunction",
                funcao=NoFolha(op="FUNC_MOSTRAR", valor="mostrar", linha=3),
                argumentList=NoInterno(
                    op="argumentList",
                    expression=NoFolha(op="T_IDENTIFICADOR", valor="forca", linha=3),
                    prox=None
                )
            ),
            prox=None
        )
    )
)
```

**Métodos principais do parser:**

- `programa()` - Ponto de entrada da análise
- `sessao()` - Analisa a estrutura da sessão
- `statement()` - Despacha para o tipo correto de comando
- `expression()` - Analisa expressões aritméticas e lógicas
- `functionCall()` - Processa chamadas de funções nativas
- `comparar(tipo)` - Valida e consome o token esperado

**Tratamento de precedência de operadores:**

A precedência é garantida pela ordem de análise:
1. **Relacionais** (`==`, `!=`, `>`, `<`) - menor precedência
2. **Soma/Lógicos OR** (`+`, `-`, `ou`)
3. **Multiplicação/Lógicos AND** (`*`, `/`, `//`, `%`, `e`) - maior precedência
4. **Unários** (`-`, `+`)
5. **Primários** (literais, identificadores, parênteses)

**Detecção de erros:**

O analisador sintático lança exceções do tipo `SyntaxException` quando encontra:
- Tokens inesperados
- Estruturas sintáticas malformadas
- Fim de arquivo prematuro
- Parênteses ou chaves desbalanceados

Exemplo de erro sintático:
```
Token inesperado "T_IDENTIFICADOR" na linha 5, tipo esperado: "FECHA_PARENTESES"
```

### Integração com o Frontend

O frontend da IDE se comunica com o compilador através de requisições HTTP:

1. **Edição de código:** O usuário escreve código TOYA no editor Monaco
2. **Compilação:** Ao salvar ou compilar, o código é enviado via POST para `/compile`
3. **Feedback:** A API retorna tokens e AST ou mensagens de erro detalhadas
4. **Visualização:** O frontend exibe os resultados ou destaca os erros no editor

**Fluxo de compilação completo:**

```
Código TOYA (.to)
    ↓
[API REST] - Recebe arquivo
    ↓
[Analisador Léxico] - Gera tokens
    ↓
[Analisador Sintático] - Gera AST
    ↓
[API REST] - Retorna JSON
    ↓
[Frontend] - Exibe resultado
```

### Melhorias Implementadas na Sprint 2

Durante a Sprint 2, o compilador recebeu as seguintes melhorias:

1. **API unificada:** Consolidação dos endpoints `/analyze`, `/parse` e `/compile`
2. **Validação aprimorada:** Tratamento de erros mais robusto com mensagens detalhadas
3. **Formato de resposta padronizado:** Estruturas JSON consistentes
4. **Health check:** Endpoint `/health` para monitoramento
5. **Documentação Swagger:** Geração automática via FastAPI
6. **Importação dinâmica:** Uso de `importlib` para modularidade

### Exemplo de Uso da API

**Analisar tokens (formato JSON):**
```bash
curl -X POST "http://localhost:8000/analyze?format=json" \
  -F "file=@exemplo.to"
```

**Analisar tokens (formato texto):**
```bash
curl -X POST "http://localhost:8000/analyze?format=text" \
  -F "file=@exemplo.to"
```

**Obter AST:**
```bash
curl -X POST "http://localhost:8000/parse" \
  -F "file=@exemplo.to"
```

**Compilação completa:**
```bash
curl -X POST "http://localhost:8000/compile" \
  -F "file=@exemplo.to"
```

**Verificar saúde:**
```bash
curl http://localhost:8000/health
```

