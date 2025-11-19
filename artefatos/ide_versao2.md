# Documentação da Aplicação - Versão 2.0

**Nota Importante:** Este documento apresenta as melhorias e aprimoramentos implementados no **frontend** da IDE RehabSense durante a **Sprint 3**. Para informações completas sobre o **backend**, **compilador** e **funcionalidades base** da aplicação, consulte a [**Documentação da Versão 1.0 (ide_versao1.md)**](./ide_versao1.md).

---

## Sobre esta Versão

Esta documentação complementa a [versão anterior](./ide_versao1.md) e foca exclusivamente nas **melhorias de acessibilidade e experiência do usuário** implementadas no frontend. O backend mantêm a mesma estrutura documentada na versão 1.0, portanto, não serão repetidos aqui.

### O que há de novo na Versão 2.0

A **Sprint 3** trouxe melhorias significativas focadas em tornar a IDE RehabSense mais **inclusiva** e **acessível** para todos os usuários, especialmente pessoas com deficiências visuais, motoras ou cognitivas. Todas as melhorias foram implementadas seguindo as diretrizes **WCAG 2.1 (Web Content Accessibility Guidelines)**. As principais melhorias implementadas incluem a conformidade total com o requisito **RNF06 - Acessibilidade WCAG 2.1 Nível AA**, a introdução de um modo de **alto contraste** com paleta de cores otimizada, a funcionalidade de **ajuste de tamanho de fonte** em três níveis, suporte completo para **navegação por teclado**, a implementação de **skip links** para navegação rápida.

---

## Estrutura da Documentação

### Seções Mantidas da Versão 1.0

As seções que descrevem o **Backend Completo** (incluindo Autenticação, gestão de Usuários, Pacientes, Planos Terapêuticos, Agendamentos, Sessões, Dispositivos, Telemetria, Relatórios e Arquivos) e o **Compilador e Analisador Léxico** (Linguagem RehabSense, Analisador Léxico, API e integração com o frontend) permanecem **inalteradas** e podem ser consultadas na [documentação anterior](./ide_versao1.md).

### Seções Atualizadas nesta Versão

Esta documentação apresenta detalhes sobre as melhorias de acessibilidade no **Frontend**, os requisitos funcionais aprimorados com esses recursos e a nova **documentação de testes** de acessibilidade.

---

## Frontend - Melhorias de Acessibilidade (Sprint 3)

### Contexto e Arquitetura Base

O frontend da IDE RehabSense, construído como uma aplicação **Electron + React + Vite**, mantém sua arquitetura original documentada na [versão 1.0](./ide_versao1.md), utilizando **Material UI 7**, **Styled Components** e **Tailwind CSS**. A estrutura de roteamento protegido, layout responsivo, serviços REST com refresh automático de token e processos Electron para integração com o sistema operacional continuam sendo a base da aplicação.

### Visão Geral das Melhorias

Na **Sprint 3**, o frontend recebeu melhorias significativas em **acessibilidade**, elevando a conformidade com as diretrizes **WCAG 2.1 Nível AA** e implementando parcialmente o **Nível AAA**. Estas melhorias garantem que a aplicação seja utilizável por pessoas com diferentes necessidades, seguindo os princípios de ser **perceptível, operável, compreensível e robusta**.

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

#### Exemplos Visuais das Melhorias de Acessibilidade

<div align="center">
<sub>Figura 1 - Menu de Acessibilidade e Alto Contraste</sub>

![Menu de Acessibilidade](/artefatos/assets/ide_versao2/acessibilidade1.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 1 demonstra o menu de acessibilidade flutuante posicionado no canto superior esquerdo da interface. O menu oferece controles para ativar o modo de alto contraste e ajustar o tamanho da fonte entre três níveis (pequeno, médio e grande). A interface do menu é totalmente acessível via teclado e possui labels ARIA adequados.

<div align="center">
<sub>Figura 2 - Aplicação com Alto Contraste Ativado</sub>

![Alto Contraste Ativado](/artefatos/assets/ide_versao2/acessibilidade2.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 2 ilustra a aplicação com o modo de alto contraste ativado, demonstrando a paleta de cores otimizada com contraste de 21:1. A interface utiliza preto puro para fundos, branco para textos, e amarelo e ciano vibrantes para elementos interativos, garantindo legibilidade máxima para usuários com deficiências visuais.

### Conformidade WCAG 2.1

A aplicação atinge conformidade com todos os critérios de Nível A e AA da WCAG 2.1 abordados, como contraste mínimo, redimensionamento de texto, navegação por teclado, ordem de foco, foco visível e uso de ARIA. Além disso, atinge parcialmente o Nível AAA com a implementação de um modo de alto contraste com relação de 21:1.



---

## Agente de IA para Geração de Código (Sprint 3)


Durante a Sprint 3, foi implementado um sistema de geração assistida de código que utiliza inteligência artificial para auxiliar terapeutas na criação de programas de exercícios na linguagem TOYA. O agente de IA funciona como um **copiloto de programação**, permitindo que profissionais de saúde descrevam exercícios em linguagem natural e recebam código TOYA sintaticamente correto, pronto para ser compilado e executado.

Esta funcionalidade visa reduzir a curva de aprendizado da linguagem TOYA, acelerar o processo de criação de programas terapêuticos e minimizar erros de sintaxe, permitindo que o terapeuta foque no conteúdo clínico dos exercícios ao invés de detalhes técnicos da linguagem.

### Arquitetura do Sistema

O sistema de geração de código é estruturado em três camadas principais: **Frontend (Interface de Programação )**, **Backend (Agent Service)** e **Provedor de IA (OpenAI API)**. Cada camada tem responsabilidades bem definidas e se comunica através de APIs REST seguras.

#### Fluxo de Dados

```
1. Terapeuta escreve descrição em linguagem natural no editor
   ↓
2. Frontend envia requisição POST para /agent/generate-code
   ↓
3. Backend (NestJS) valida, autentica e aplica rate limiting
   ↓
4. AgentService constrói prompt estruturado e chama OpenAI API
   ↓
5. OpenAI processa e retorna código TOYA gerado
   ↓
6. Backend extrai código do markdown e retorna ao frontend
   ↓
7. Frontend substitui o conteúdo do editor com código gerado
   ↓
8. Terapeuta pode editar manualmente antes de compilar
```

### Backend - Agent Module

#### 1. Agent Controller (`src/backend/src/agent/agent.controller.ts`)

O controller expõe o endpoint REST para geração de código e implementa as camadas de segurança necessárias.

**Endpoint principal:**
- **Rota:** `POST /agent/generate-code`
- **Autenticação:** JWT Bearer Token (obrigatório)
- **Autorização:** Apenas usuários com roles `THERAPIST` ou `ADMIN`
- **Rate Limiting:** 10 requisições por minuto por usuário
- **Documentação:** Swagger/OpenAPI integrado

**Guards aplicados:**
1. **JwtAuthGuard** - Valida token de acesso JWT
2. **RolesGuard** - Verifica permissões do usuário
3. **AgentRateLimitGuard** - Controla taxa de requisições

**Exemplo de requisição:**
```typescript
POST /agent/generate-code
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "prompt": "Criar exercício de preensão palmar com força de 70% durante 15 segundos, repetir 5 vezes",
  "language": "custom",
  "context": "Gere código na linguagem customizada para exercícios de reabilitação manual. O código deve seguir a sintaxe da linguagem de terapia ocupacional.",
  "temperature": 0.3
}
```

**Exemplo de resposta:**
```json
{
  "provider": "openai",
  "model": "gpt-4o-mini",
  "code": "INICIA_SESSAO \"Treino de Preensão Palmar\" {\n  numero forca = 70\n  numero duracao = 15\n  numero repeticoes = 5\n  \n  criar_exercicio(\"Preensão Palmar\")\n  configurar_forca_alvo(forca)\n  configurar_exercicio_tempo(duracao)\n  \n  repita(repeticoes) {\n    executar_exercicio()\n    esperar(2)\n  }\n}\nFINALIZA_SESSAO",
  "raw": "```toya\nINICIA_SESSAO \"Treino de Preensão Palmar\" {\n  ...\n}\nFINALIZA_SESSAO\n```",
  "usage": {
    "prompt_tokens": 120,
    "completion_tokens": 85,
    "total_tokens": 205
  }
}
```

#### 2. Agent Service (`src/backend/src/agent/agent.service.ts`)

O serviço implementa a lógica de negócio para interação com a API da OpenAI, incluindo construção de prompts, processamento de respostas e tratamento de erros.

**Responsabilidades principais:**

**a) Construção de Prompt Estruturado**

O serviço transforma a requisição do usuário em um prompt otimizado para geração de código:

```
### Tarefa
{prompt do usuário}

### Linguagem alvo
custom (linguagem TOYA)

### Contexto do projeto
Gere código na linguagem customizada para exercícios de reabilitação manual.
O código deve seguir a sintaxe da linguagem de terapia ocupacional.

### Instruções
- Retorne apenas o código essencial em um bloco markdown.
- Evite explicações longas, foque no snippet pronto para uso.
```

**b) System Prompt**

O serviço configura um system prompt especializado:
```
"You are an AI pair programmer that only produces runnable code snippets
and short explanations when necessary."
```

**c) Parâmetros da OpenAI API**
- **Modelo:** `gpt-4o-mini` (configurável via `OPENAI_MODEL`)
- **Temperature:** 0.2-0.3 (baixa criatividade, maior determinismo)
- **Endpoint:** `https://api.openai.com/v1/chat/completions`

**d) Extração de Código**

O serviço automaticamente extrai código de blocos markdown usando regex:
```typescript
const codeBlock = content.match(/```\s*[a-zA-Z0-9+\-_.]*\s*\n([\s\S]*?)```/);
return codeBlock ? codeBlock[1].trim() : content.trim();
```

Isso garante que apenas o código puro seja retornado ao frontend, sem formatação markdown.




### Frontend - Integração na Página de Programação

#### 1. Agent Service (`src/frontend/src/renderer/services/agentService.ts`)

Cliente HTTP que encapsula a comunicação com o backend:

```typescript
class AgentService {
  async generateCode(data: GenerateCodeRequest): Promise<GenerateCodeResponse> {
    const response = await this.api.post(API_ENDPOINTS.AGENT.GENERATE_CODE, data);
    return response.data;
  }
}
```

O serviço utiliza a instância Axios configurada com:
- Autenticação automática via interceptor (adiciona Bearer token)
- Refresh automático de token em caso de 401
- Tratamento de erros padronizado

#### 2. Integração na Programação de Exercícios (`src/frontend/src/renderer/pages/Programacao.tsx`)

A página de programação possui dois modos de trabalho:

**a) Modo Blocos** - Interface visual com padrões de preensão SHAP
**b) Modo Código** - Editor com suporte a IA

**Modo Código - Interface:**

1. **Toggle Debug** - Switch para exibir tokens e AST após compilação
2. **Editor de Texto** - Campo multilinha para descrição ou código
3. **Botão "Gerar com IA"** - Dispara geração assistida (cor vermelha/rosa)
4. **Botão "Buildar"** - Compila o código via `/compile` do compilador TOYA (cor azul/ciano)
5. **Área de Resultado** - Exibe sucesso, erros ou informações de debug

**Função `generateCodeWithAI()` (linhas 601-640):**

```typescript
const generateCodeWithAI = async () => {
  // 1. Validação
  if (!customCode.trim()) {
    setSnackbarMessage("Por favor, escreva a descrição do exercício antes de gerar");
    return;
  }

  setIsGenerating(true);
  setCompileResult(null);
  setCompileError(null);

  try {
    // 2. Chamada ao backend
    const response = await agentService.generateCode({
      prompt: customCode,
      language: "custom",
      context: "Gere código na linguagem customizada para exercícios de reabilitação manual. O código deve seguir a sintaxe da linguagem de terapia ocupacional.",
      temperature: 0.3,
    });

    // 3. Substituição do conteúdo
    setCustomCode(response.code);

    // 4. Feedback ao usuário
    setSnackbarMessage("Código gerado com sucesso! Você pode editá-lo antes de buildar.");
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Erro ao gerar código com IA";
    setSnackbarMessage(errorMessage);
    setSnackbarSeverity("error");
    setSnackbarOpen(true);
  } finally {
    setIsGenerating(false);
  }
};
```

**Fluxo de Uso Típico:**

1. Terapeuta seleciona "Modo Código" no toggle
2. Escreve descrição em linguagem natural no editor:
   ```
   Criar um exercício de preensão palmar onde o paciente deve
   aplicar 70% de força durante 15 segundos, repetir 5 vezes
   com intervalo de 2 segundos entre cada repetição
   ```

<div align="center">
<sub>Figura 3 - Entrada de Prompt em Linguagem Natural</sub>

![Prompt em Linguagem Natural](/artefatos/assets/ide_versao2/prompt_ia.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 3 demonstra o editor de texto onde o terapeuta escreve a descrição do exercício em linguagem natural. O campo aceita descrições detalhadas que serão processadas pelo agente de IA. O botão "Gerar com IA" (destacado em vermelho/rosa) é utilizado para disparar o processo de geração de código. O toggle "Modo Debug" permite habilitar a visualização de tokens e AST após a compilação.

3. Clica em "Gerar com IA"
4. Sistema exibe loading state ("Gerando...")
5. Código TOYA gerado substitui a descrição:
   ```toya
   INICIA_SESSAO "Exercício de Preensão Palmar" {
    numero forca = 50
    numero duracao = 10

    mostrar("Iniciando exercício de preensão palmar")
    criar_exercicio("Preensão Palmar com Martelo")
    configurar_forca_alvo(forca)
    configurar_exercicio_tempo(duracao)
    executar_exercicio()
    mostrar("Exercício concluído")
    } FINALIZA_SESSAO
   ```

<div align="center">
<sub>Figura 4 - Código TOYA Gerado pela IA</sub>

![Código Gerado pela IA](/artefatos/assets/ide_versao2/codigo_ia.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 4 apresenta o código TOYA gerado automaticamente pela inteligência artificial a partir da descrição em linguagem natural. O código segue perfeitamente a sintaxe da linguagem TOYA, iniciando com `INICIA_SESSAO` e finalizando com `FINALIZA_SESSAO`. A IA corretamente interpretou os parâmetros especificados (força de 50%, duração de 10 segundos) e estruturou o código utilizando as funções nativas da linguagem. O terapeuta pode editar manualmente este código antes de compilá-lo.

6. Terapeuta pode editar manualmente o código se necessário
7. Clica em "Buildar" para compilar e validar
8. Sistema exibe tokens e AST se modo debug estiver ativo

<div align="center">
<sub>Figura 5 - Interface Completa de Geração de Código com IA</sub>

![Interface de Geração de Código](/artefatos/assets/ide_versao2/escrever_codigo.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 5 apresenta a interface completa do modo código da página de programação de exercícios. O editor permite ao terapeuta escrever descrições em linguagem natural ou código TOYA diretamente. Os botões "Gerar com IA" (vermelho/rosa) e "Buildar" (azul/ciano) possibilitam a geração assistida e compilação do código, respectivamente. O toggle "Modo Debug" habilita a visualização de tokens e AST após a compilação.

**Estados da Interface:**

- **isGenerating** - Controla loading do botão "Gerar com IA"
- **isCompiling** - Controla loading do botão "Buildar"
- **customCode** - Conteúdo atual do editor
- **compileResult** - Mensagem de sucesso da compilação
- **compileError** - Detalhes de erros léxicos/sintáticos
- **tokens** - Array de tokens para visualização debug
- **ast** - Árvore sintática para visualização debug

#### 3. Visualização Debug

Quando o modo debug está ativo (`isDebugMode: true`), a interface exibe:

**a) Tabela de Tokens** (linhas 1583-1716)
- Número sequencial, tipo, valor e linha de cada token
- Tabela scrollável com altura máxima de 400px
- Cores diferenciadas para melhor leitura

**b) Árvore Sintática Interativa** (linhas 1718-1837)
- Visualização da AST usando biblioteca `react-d3-tree`
- Navegação: arrastar, zoom (scroll), expandir/recolher nós (clique)
- Nós internos em azul ciano (#4ECDC4)
- Nós folha em azul escuro (#1A535C)
- Exibe atributos como tipo, valor e linha

<div align="center">
<sub>Figura 6 - Tabela de Tokens no Modo Debug</sub>

![Tabela de Tokens](/artefatos/assets/ide_versao2/tabela_token.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 6 exibe a tabela de tokens gerada no modo debug após a compilação do código TOYA. A tabela apresenta cada token identificado pelo analisador léxico, incluindo número sequencial, tipo do token (como INICIA_SESSAO, T_STRING_LITERAL, TIPO_NUMERO), valor literal e linha correspondente no código-fonte. Esta visualização é essencial para depuração e compreensão do processo de análise léxica.

### Configuração e Variáveis de Ambiente

**Backend (NestJS):**

```bash
# Obrigatório
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx

# Opcional (com defaults)
OPENAI_MODEL=gpt-4o-mini
OPENAI_URL=https://api.openai.com/v1/chat/completions
```

**Frontend (Vite/Electron):**

O frontend utiliza as configurações existentes de API:
```bash
VITE_API_URL=http://localhost:3000
```

O endpoint do agente é automaticamente construído: `${VITE_API_URL}/agent/generate-code`

---

## Guia Rápido: Como Escrever Código TOYA Manualmente

Esta seção apresenta um guia introdutório para terapeutas que desejam escrever código TOYA manualmente, sem utilizar o agente de IA ou a interface de blocos. O código TOYA é uma linguagem simples, em português, projetada especificamente para descrever rotinas e exercícios terapêuticos.

### Estrutura Básica Obrigatória

Todo código TOYA válido deve seguir esta estrutura obrigatória:

```toya
INICIA_SESSAO "Nome do Paciente" {
    // seu código aqui
} FINALIZA_SESSAO
```

**Importante:** O código sempre começa com `INICIA_SESSAO` seguido do nome do paciente entre aspas, e termina com `FINALIZA_SESSAO`. Todo o código de exercícios deve estar dentro das chaves `{ }`.

### Tipos de Dados

A linguagem TOYA possui quatro tipos básicos:

| Tipo     | Descrição                          | Exemplo                                      |
|----------|-----------------------------------|----------------------------------------------|
| `numero` | Números inteiros ou decimais       | `numero forca = 50` ou `numero tempo = 10.5` |
| `texto`  | Textos entre aspas                 | `texto nome = "Ana"`                         |
| `logico` | Valores verdadeiro ou falso        | `logico ativo = verdadeiro`                  |
| `dedo`   | Dedos da luva sensorial            | `dedo d = polegar`                          |

**Dedos disponíveis:** `polegar`, `indicador`, `medio`, `anelar`, `minimo`

### Funções Essenciais

As funções mais utilizadas para criar exercícios terapêuticos são:

**1. Funções de Comunicação:**
```toya
mostrar("Iniciando exercício")    // Exibe mensagem
esperar(2000)                      // Pausa por 2000 milissegundos (2 segundos)
```

**2. Funções de Luva:**
```toya
conectar_luva()                    // Conecta à luva sensorial
calibrar_luva()                    // Calibra os sensores
```

**3. Funções de Exercício:**
```toya
criar_exercicio("Nome do Exercício")
configurar_forca_alvo(50)          // Define força alvo em porcentagem
configurar_exercicio_tempo(15)     // Define tempo em segundos
executar_exercicio()               // Executa o exercício configurado
ler_forca(polegar)                 // Lê força atual de um dedo
```

**4. Estruturas de Controle:**
```toya
se (forca > 50) {
    mostrar("Ótimo trabalho!")
} senao {
    mostrar("Tente aplicar mais força")
}

repita(5) {
    mostrar("Repetição")
    esperar(1000)
}
```

### Exemplo Prático Completo

Este exemplo demonstra um exercício de preensão palmar com força alvo de 60%, duração de 10 segundos, repetido 3 vezes:

```toya
INICIA_SESSAO "João Silva" {
    numero forca_alvo = 60
    numero duracao = 10
    numero repeticoes = 3

    mostrar("Bem-vindo ao treino de força!")

    conectar_luva()
    calibrar_luva()

    criar_exercicio("Preensão Palmar")
    configurar_forca_alvo(forca_alvo)
    configurar_exercicio_tempo(duracao)

    repita(repeticoes) {
        mostrar("Iniciando repetição")
        executar_exercicio()
        esperar(2000)
        mostrar("Repetição concluída")
    }

    mostrar("Treino finalizado!")
} FINALIZA_SESSAO
```

### Operadores Matemáticos e Lógicos

**Operadores Aritméticos:**
- `+` (soma), `-` (subtração), `*` (multiplicação), `/` (divisão), `%` (resto)

**Operadores Relacionais:**
- `==` (igual), `!=` (diferente), `>` (maior), `<` (menor)

**Operadores Lógicos:**
- `E` ou `e` (conjunção lógica)
- `OU` ou `ou` (disjunção lógica)

**Exemplo:**
```toya
se ((forca > 50) E (tempo < 15)) {
    mostrar("Exercício bem executado!")
}
```

### Dicas Importantes

1. **Sempre declare o tipo da variável na primeira vez:**
   ```toya
   numero forca = 50    // Correto: declara tipo
   forca = 60           // Correto: atribuição posterior
   ```

2. **Use aspas duplas ou simples para textos:**
   ```toya
   mostrar("Olá!")      // Ambos funcionam
   mostrar('Olá!')
   ```

3. **Comentários ajudam a documentar o código:**
   ```toya
   // Comentário de linha única
   /* Comentário
      de múltiplas linhas */
   ```

4. **Não esqueça de fechar as chaves:**
   ```toya
   se (condicao) {
       // código
   }  // <- sempre feche com }
   ```

### Documentação Completa

Para informações detalhadas sobre:
- Todas as funções nativas disponíveis
- Gramática completa da linguagem
- Tokens e estrutura sintática
- Exemplos avançados de código
- Especificações técnicas do analisador léxico e sintático

Consulte a **[Documentação Completa da Linguagem TOYA](./documentacao-linguagem.md)**.

### Testando Seu Código

Após escrever o código manualmente:

1. Cole o código no editor da página de Programação (modo Código)
2. Ative o "Modo Debug" se desejar visualizar tokens e AST
3. Clique no botão "Buildar" para compilar
4. Verifique se há erros sintáticos ou léxicos
5. Corrija eventuais problemas e compile novamente

O compilador fornece mensagens de erro detalhadas indicando linha, coluna e tipo de problema encontrado, facilitando a correção.

---

## Compilador TOYA - Melhorias e Arquitetura Completa (Sprint 3)

### Arquitetura do Compilador

O compilador TOYA é estruturado em três camadas principais: a **API REST**, o **Analisador Léxico** e o **Analisador Sintático**. Cada camada tem responsabilidades bem definidas e trabalha em conjunto para transformar código-fonte TOYA em uma estrutura de dados processável.

#### 1. API REST (FastAPI)

**Localização:** `src/compilador/api/main.py`

A API fornece endpoints HTTP para que o frontend da IDE possa compilar código TOYA. Construída com **FastAPI**, oferece documentação automática via Swagger e tratamento robusto de erros.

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
Token inesperado "T_IDENTIFICADOR" na linha 11, tipo esperado: "FINALIZA_SESSAO"
```

<div align="center">
<sub>Figura 7 - Exibição de Erro Sintático na Interface</sub>

![Erro Sintático](/artefatos/assets/ide_versao2/erro_sintatico.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A Figura 7 demonstra como erros sintáticos são apresentados ao usuário na interface de programação. Quando o código TOYA contém erros de sintaxe, a aplicação exibe uma mensagem detalhada incluindo o tipo de erro, mensagem descritiva, número da linha, coluna e caractere problemático. O feedback visual claro auxilia o terapeuta a identificar e corrigir rapidamente problemas no código.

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

### Melhorias Implementadas na Sprint 3

Durante a Sprint 3, o compilador recebeu as seguintes melhorias:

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

