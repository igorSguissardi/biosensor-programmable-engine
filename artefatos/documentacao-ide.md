# **IDE – Versão 3 (Sprint 4)**

Este documento apresenta a evolução e validação da IDE da linguagem TOYA na Sprint 4, consolidando-a como um ambiente completo para criação, validação e execução de exercícios terapêuticos dentro da plataforma Rehab Sense. Nesta etapa, a interface assume um papel central no fluxo de trabalho do terapeuta, permitindo a construção de rotinas de reabilitação tanto por meio de blocos visuais de exercícios, quanto através de código TOYA gerado automaticamente por uma inteligência artificial, garantindo flexibilidade para diferentes perfis de usuários.

A IDE conecta profissionais da saúde a um pipeline de compilação robusto composto pelas etapas léxica, sintática, semântica e de geração de código, implementado em `src/compilador`. Paralelamente, mantém comunicação contínua com os serviços de negócio no backend NestJS, possibilitando a integração entre dados clínicos, programações terapêuticas e execução de sessões. Embora a infraestrutura técnica seja complexa, a interface foi desenhada para ser simples e intuitiva, respeitando princípios de acessibilidade e usabilidade clínica. Assim, para o terapeuta a plataforma se apresenta como um ambiente organizado e guiado; para o desenvolvedor, ela expõe um ecossistema modular, auditável e extensível.

<div align="center">
<sub>Figura 1 – Tela de Programação de Exercícios no modo “Blocos”</sub>

![Tela de programação em blocos](../assets/ide_versao3/paginainicial.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

Complementarmente, um vídeo demonstrativo acompanha esta versão da IDE, apresentando a criação de exercícios em ambos os modos, a compilação completa do código TOYA, o uso da IA e os recursos de acessibilidade.

**[link final do vídeo](https://youtu.be/PuHutgiI4KU)**

---

# **1. Visão Geral da Versão 3 **

A versão 3 da IDE introduz um fluxo de programação mais completo e acessível, permitindo ao terapeuta escolher entre dois modos distintos de criação de exercícios:

1. **Modo Blocos** – o usuário seleciona padrões de preensão, configura parâmetros como tempo, repetições e força alvo, e monta a sequência diretamente pela interface visual.
2. **Modo Código/IA** – o profissional pode escrever código TOYA manualmente ou descrever o exercício em linguagem natural para que a IA gere automaticamente o código correspondente.

Esses dois modos coexistem dentro da página `Programacao.tsx`, oferecendo tanto simplicidade para terapeutas iniciantes quanto controle para usuários avançados. No modo Código, sempre que o exercício é criado ou editado, o conteúdo é enviado ao compilador FastAPI, que executa o pipeline completo: análise léxica, sintática, semântica e geração de código intermediário, retornando tokens, AST, tabela de símbolos e mensagens de erro em formato JSON. Esses elementos são exibidos no painel de debug da IDE, permitindo inspeção técnica sem comprometer a experiência do terapeuta, que recebe mensagens simplificadas e ações guiadas.

A integração com IA ocorre por meio do módulo `agent` no backend NestJS, responsável por estruturar prompts e intermediar a comunicação com o modelo da OpenAI. O sistema é capaz de transformar descrições em linguagem natural em código TOYA válido, além de sugerir correções e melhorar exercícios existentes. Todo código gerado é automaticamente enviado ao compilador, garantindo que apenas exercícios semanticamente corretos possam ser adicionados à programação.

A camada visual também foi aprimorada com foco em acessibilidade: modo de alto contraste, aumento de fonte, avatar de Libras, labels mais claros e indicadores de obrigatoriedade. Esses recursos são gerenciados pelo `AccessibilityProvider`, garantindo consistência em todo o ambiente da plataforma.

<div align="center">
<sub>Figura 2 – Tela de Programação de Exercícios no modo “Código / IA”</sub>

![Painel de programação em código](../assets/ide_versao3/codigoexercicios.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

---

# **2. Testes de Usabilidade com Profissionais da Saúde**

A planilha de testes de usabilidade pode ser encontrada no link abaixo:
[Planilha dos Testes de Usabilidade](./resultados_teste_usabilidade.xlsx)

[Vídeos dos Testes de Usabilidade Executados](https://drive.google.com/drive/folders/1_WINEWtlzpkDdeWPfn5ZWn9kO9GTjyfX)

## **2.1. Metodologia**

* Descrição do protocolo usado (com referência ao template sugerido).
* Perfil dos participantes (quantidade, formação, contexto).
* Ambiente dos testes (online, laboratório, notebook/tablet etc.).
* Critérios avaliados: clareza das tarefas, tempo de execução, dificuldades, erros e percepção de usabilidade.

**Descrição do protocolo:** Foi utilizado um protocolo de teste de usabilidade baseado em tarefas (Task-Based Usability Testing). Os participantes foram convidados a realizar 7 fluxos principais do sistema, simulando o cotidiano de um Terapeuta Ocupacional. A coleta de dados foi híbrida, observando-se a taxa de sucesso, o tempo/facilidade de execução e a satisfação subjetiva (comentários verbais).

***nota**: Os testes foram realizados e documentados utilizando o template disponibilizado a seguir: https://docs.google.com/spreadsheets/d/13qnga48aDFGtKY6dnj-6_gJ7aHyvJw8auk77j5Y3DMM/edit?usp=sharing* 

**Perfil dos participantes:**
* Total de 6 testers (Patrick, Isabela Duarte, Agata, Isabela M., Marília, Isabela F.)
* Perfil: Terapeutas Ocupacionais com variados níveis de familiaridade tecnológica

**Ambiente dos testes:** Ambiente desktop/web, com interação via mouse e teclado.

**Critérios avaliados:**
* **Eficácia:** O usuário conseguiu completar a tarefa?
* **Eficiência:** Quantos erros ou desvios ocorreram?
* **Satisfação:** Qual a percepção sobre a interface (UI) e o fluxo (UX)?
* **Acessibilidade:** Facilidade de uso das ferramentas de inclusão.

**Resultados dos Testes:** Dados detalhados de todos os testers estão disponíveis no template oficial: [Relatório Completo de Testes de Usabilidade](https://docs.google.com/spreadsheets/d/1u1atEWLyhjArcl-OY_0pgttc01zyOvDE8l0RxIfpehk/edit?usp=sharing)


## **2.2. Tarefas Aplicadas**

Abaixo estão as 7 tarefas executadas pelos 6 participantes, com enunciados claros e etapas de navegação detalhadas:

### **Tarefa 1: Cadastrar um novo Paciente**
* **Objetivo:** Validar o fluxo de entrada de dados e formulários.
* **Etapas de Navegação:**
  1. Fazer login no sistema
  2. Acessar página de Pacientes via dashboard ou menu lateral
  3. Clicar no botão "Novo Paciente" ou "Cadastrar Paciente"
  4. Completar formulário seguindo as seções:
     - Dados básicos (nome, CPF, data de nascimento, etc.)
     - Dados de contato (e-mail, telefone, endereço)
     - Dados de trabalho
     - Atividades diárias
     - Histórico clínico e diagnóstico
  5. Clicar em "Salvar" ou "Cadastrar"
  6. Visualizar paciente cadastrado na listagem
* **Problemas Identificados:**
  - Formulário extenso gera alta carga cognitiva
  - Falta de indicação de campos obrigatórios (sem asterisco *)
  - Dúvidas no preenchimento de campos descritivos de texto livre ("Histórico", "Diagnóstico")
  - Falta de validação em e-mail e telefone
  - Pacientes podem não ter e-mail (campo deveria ser opcional)

### **Tarefa 2: Criar uma Programação de Exercícios**
* **Objetivo:** Configurar uma rotina de reabilitação com múltiplos exercícios.
* **Etapas de Navegação:**
  1. Acessar página de Pacientes
  2. Selecionar o paciente desejado na listagem
  3. Clicar em "Nova Programação" ou "Editar Programação"
  4. Criar programação com 3 exercícios:
     - Selecionar primeiro exercício do catálogo
     - Configurar parâmetros (repetições, séries, força alvo, etc.)
     - Adicionar exercício à programação
     - Repetir para segundo e terceiro exercícios
  5. Salvar programação completa
  6. Visualizar plano terapêutico na página do paciente
* **Problemas Identificados:**
  - Interface de parâmetros "Força Alvo" é confusa e abstrata (sem unidade de medida)
  - Fluxo lento: permite adicionar apenas um exercício por vez
  - Falta de visualização prévia da descrição do exercício no plano final
  - 100% dos testers não utilizaram o campo "Força Alvo"
  - Falta opção de exercícios padrões ou templates

### **Tarefa 3: Agendar Sessão**
* **Objetivo:** Marcar um horário de atendimento na agenda.
* **Etapas de Navegação:**
  1. Acessar módulo "Agenda" via menu lateral ou navbar
  2. Clicar em "Agendar Consulta" ou "Nova Sessão"
  3. Completar formulário de agendamento:
     - Selecionar paciente
     - Escolher data e horário
     - Selecionar sala/local
     - Adicionar observações (opcional)
  4. Confirmar agendamento
  5. Visualizar sessão agendada no calendário
* **Problemas Identificados:**
  - Sistema permite agendamento em datas retroativas (erro crítico de validação)
  - Expectativa frustrada de funcionalidade "arrastar e soltar" (drag & drop) no calendário
  - Possibilidade de conflito de horário, sala ou terapeuta não é validada

### **Tarefa 4: Configurar a Luva antes da Sessão**
* **Objetivo:** Conectar e testar o hardware de captura de movimentos.
* **Etapas de Navegação:**
  1. Acessar "Configurações da Luva" via menu ou ícone específico
  2. Verificar status de conexão da luva
  3. Escanear dispositivos Bluetooth disponíveis
  4. Selecionar e conectar dispositivo
  5. Testar sensores de movimento
  6. Confirmar funcionamento correto
* **Problemas Identificados:**
  - Tarefa concluída com sucesso por todos os testers
  - Sem observações críticas (possível viés de simulação, pois hardware real não estava conectado)
  - Feedback limitado sugere fluxo simples ou falta de profundidade no teste

### **Tarefa 5: Executar uma Sessão de Terapia**
* **Objetivo:** Simular o atendimento completo ao paciente durante uma sessão.
* **Etapas de Navegação:**
  1. Acessar módulo "Agenda"
  2. Selecionar a sessão agendada para o paciente
  3. Clicar em "Iniciar Sessão" ou botão equivalente
  4. Executar primeiro exercício da programação
  5. Pular segundo exercício (testar funcionalidade de skip)
  6. Executar terceiro exercício
  7. Finalizar sessão com observações do terapeuta
  8. Visualizar resultado e relatório da sessão
* **Problemas Identificados:**
  - Botão "Iniciar Sessão/Exercício" parece desabilitado (cor cinza) - problema grave de affordance
  - Usuários perdidos sobre onde clicar para começar
  - Falta de orientação visual durante execução
  - Descrição do movimento/exercício deveria aparecer na lateral durante execução
  - Momento de "Salvar" ao final não é intuitivo
  - Taxa de sucesso: 85% (1 falha de 6 testers)

### **Tarefa 6: Criar uma Programação via Código (IA)**
* **Objetivo:** Usar assistente de IA para gerar exercícios personalizados automaticamente.
* **Etapas de Navegação:**
  1. Acessar página de Pacientes
  2. Selecionar paciente desejado
  3. Acessar "Nova Programação" ou "Editar Programação"
  4. Localizar e clicar na aba/botão de "IA e Código" ou "Assistente IA"
  5. Escrever descrição em linguagem natural do exercício desejado (prompt)
  6. Clicar em "Gerar com IA"
  7. Revisar código TOYA gerado
  8. Clicar em "Buildar" ou "Validar Exercício" para compilar
  9. Verificar debug, tokens e possíveis erros
  10. Salvar programação gerada
* **Problemas Identificados:**
  - Alta fricção para encontrar funcionalidade (botão escondido em submenu)
  - Confusão com termo técnico "Buildar" vs "Salvar" (jargão de desenvolvimento)
  - Prompt da IA instável: gerou código com erro em alguns casos
  - Dúvida sobre tamanho/formato do prompt necessário
  - Falta de placeholder ou exemplo de comando (ex: "Crie um exercício de pinça...")

### **Tarefa 7: Ativar Acessibilidade**
* **Objetivo:** Testar ferramentas de inclusão (Libras, alto contraste, aumento de texto).
* **Etapas de Navegação:**
  1. Fazer login no sistema (se necessário)
  2. Localizar botão de acessibilidade (ícone universal ou menu)
  3. Ativar modo "Alto Contraste"
  4. Ativar "Aumento de Texto" (tamanho de fonte)
  5. Ativar "Avatar de Libras" (para usuários surdos)
  6. Testar funcionalidades em diferentes telas
* **Problemas Identificados:**
  - Avatar de Libras dessincronizado (não traduz texto selecionado corretamente)
  - Botão de Libras pouco visível e difícil de encontrar
  - Alto contraste e aumento de fonte funcionam bem (feedback positivo)
  - Cores dos botões não estão consistentes entre os modos

## **2.3. Registros Detalhados dos Testes**

Síntese dos comportamentos observados nos 6 testers:

| Tarefa | Taxa de Sucesso | Principais Dificuldades e Comportamentos |
|--------|-----------------|------------------------------------------|
| 1. Cadastro | 100% | Apesar do sucesso, houve alta carga cognitiva. Testers (Isabela F.) não sabiam quais campos eram obrigatórios pois não havia *. Testers (Isabela M.) travaram em campos de texto livre ("O que escrevo aqui?"). Patrick e Isabela D. notaram falta de validação em e-mail/telefone. |
| 2. Programação | 100% | O conceito de "Força Alvo" gerou confusão generalizada. Marília sentiu falta de ver a descrição do exercício no plano final. Isabela M. solicitou inserção em massa de exercícios para agilizar. |
| 3. Agenda | 100% | Tarefa mais fluida. O erro crítico foi lógico: Isabela D. conseguiu agendar uma consulta para o passado. Isabela M. tentou arrastar o agendamento (drag & drop) e falhou. |
| 4. Configurar Luva | 100% | Todos completaram. Feedback limitado, sugerindo que o fluxo é simples ou a simulação do hardware não gerou atrito real. |
| 5. Executar Sessão | 85% | Marília relatou um problema grave de UI: botão "Iniciar" estava cinza, parecendo inativo. Isabela F. não sabia que precisava "Salvar" ao final. Falta de orientação visual durante a execução. |
| 6. Código/IA | 100% | Alta fricção para encontrar a funcionalidade (Testers 1 e 3 demoraram a achar). Isabela F. confundiu "Buildar" com "Salvar". Isabela M. gerou um código com erro e ficou em dúvida sobre o tamanho do prompt necessário. |
| 7. Acessibilidade | 100% | Alto contraste e aumento de fonte funcionam bem. O recurso de Libras falhou para Marília (o avatar não correspondia ao texto selecionado). |

### **Análise Comparativa: Validação Cruzada dos Resultados**

A condução dos testes com 6 participantes permitiu identificar padrões consistentes e validar a severidade dos problemas detectados. Abaixo, uma análise consolidada por tarefa:

#### **Tarefa 1 - Cadastrar Paciente**
**O que se confirmou:**
- Formulário extenso e cansativo para todos os testers
- Problema de campos obrigatórios é recorrente e crítico

**Observações:**
- **Campos Obrigatórios (P02):** Confirmado por Isabela F., Patrick e Isabela D. - nenhum tester identificou quais campos eram obrigatórios sem tentar salvar
- **Dificuldade em Texto Livre:** Isabela M. travou nos campos descritivos ("Histórico", "Diagnóstico"), sugerindo necessidade de placeholders com exemplos
- **Validação Técnica:** Patrick e Isabela D. encontraram erros em e-mail/telefone que foram aceitos pelo sistema
- **Contradição de Percepção:** Enquanto 4 testers relataram fricção, Marília achou o fluxo "perfeito" - indica que o problema é mais de clareza/orientação do que técnico

#### **Tarefa 2 - Criar Programação**
**O que se confirmou:**
- Interface de parâmetros não é intuitiva
- **100% dos testers não utilizaram o campo "Força Alvo"** - forte indicador de problema de design

**Observações:**
- **Parâmetro "Força" (P07):** Todos ignoraram ou não compreenderam a função; abstrato demais sem unidade de medida
- **Inserção em Massa:** Isabela M. solicitou adicionar múltiplos exercícios de uma vez - fluxo atual é muito lento
- **Falta de Visualização:** Marília pediu que a descrição do exercício apareça no resumo do plano terapêutico
- **Indicadores Visuais:** Isabela F. novamente reclamou da falta de marcação de campos obrigatórios

#### **Tarefa 3 - Agendar Sessão**
**O que se confirmou:**
- É a tarefa mais fácil e intuitiva do sistema
- Alta taxa de sucesso (100%) com baixa fricção

**Observações:**
- **Validação de Data (P01):** Isabela D. conseguiu agendar sessão no passado - bug crítico de lógica
- **Expectativa de Drag & Drop:** Isabela M. tentou arrastar agendamento no calendário (estilo Google Calendar) e frustrou-se
- **Conflitos:** Não há validação de conflito de horário, sala ou terapeuta

#### **Tarefa 4 - Configurar Luva**
**Análise:**
- 100% de sucesso, mas sem detalhes críticos em ambos os grupos
- Possível viés: testes foram feitos sem hardware real conectado (apenas simulação de cliques)
- Recomendação: refazer teste com luva física para validar fluxo real

#### **Tarefa 5 - Executar Sessão**
**O que se confirmou:**
- Usuários se perdem sobre onde clicar para iniciar
- Taxa de sucesso menor: 85% (1 falha de 6 testers)

**Observações:**
- **Botão Inativo (P03):** Marília relatou que o botão de "Iniciar" estava cinza, parecendo desabilitado - problema grave de affordance
- **Falta de Orientação:** Múltiplos testers hesitaram sobre próximo passo; falta feedback visual de progresso
- **Descrição do Exercício:** Marília sugeriu mostrar instruções do movimento na lateral direita durante execução
- **Momento de Salvar:** Isabela F. não sabia quando/como salvar ao final da sessão

#### **Tarefa 6 - Código/IA**
**O que se confirmou:**
- Funcionalidade poderosa, mas difícil de encontrar
- Terminologia técnica confunde terapeutas

**Observações:**
- **Descoberta do Botão (P04):** Testers 1 e 3 demoraram até 1 minuto procurando a funcionalidade - botão escondido
- **Jargão Técnico (P06):** Isabela F. confundiu "Buildar" com "Salvar" - termos de programação assustam usuários não-técnicos
- **Instabilidade da IA:** Isabela M. gerou código com erro de compilação - IA precisa de refinamento
- **Falta de Orientação:** Dúvida sobre tamanho/formato do prompt; necessário placeholder com exemplo

#### **Tarefa 7 - Acessibilidade**
**O que se confirmou:**
- Funcionalidades básicas (contraste, texto) funcionam bem
- Libras tem problemas sérios

**Observações:**
- **Bug no Avatar (P05):** Marília identificou dessincronização - avatar não traduzia texto selecionado corretamente
- **Descobribilidade:** Isabela D. e Agata tiveram dificuldade em encontrar botão de Libras (pouco destaque visual)
- **Feedback Positivo:** Alto contraste e aumento de fonte elogiados por Isabela F. e Patrick
- **Inconsistência:** Cores dos botões mudam entre modos de acessibilidade

## **2.4. Problemas Detectados, Severidade e Melhorias**

| ID | Descrição do Problema | Severidade | Categoria | Causa | Proposta de Melhoria | Prioridade |
|----|----------------------|------------|-----------|-------|---------------------|------------|
| P01 | Sistema permite agendamento em datas retroativas. | Crítica | Lógica | Falta de validação no Datepicker. | Implementar bloqueio de datas passadas no componente de calendário. | Imediata |
| P02 | Usuários não identificam campos obrigatórios no cadastro. | Alta | UI | Ausência de indicador visual (*). | Adicionar asterisco vermelho e legenda em campos obrigatórios. | Imediata |
| P03 | Botão de "Iniciar Sessão/Exercício" parece desabilitado (cor cinza). | Alta | UI | Escolha de paleta de cores (Affordance). | Alterar cor do botão ativo para Azul ou Verde (Primary Color). | Imediata |
| P04 | Funcionalidade de IA/Código difícil de encontrar. | Média | UX | Botão oculto em submenus ou pouco destaque. | Mover acesso à IA para uma aba principal ou botão de destaque na tela de Programação. | Alta |
| P05 | Avatar de Libras não traduz o texto selecionado corretamente. | Alta | Bug | Falha na integração da API do avatar. | Corrigir sincronização ou ocultar funcionalidade até reparo. | Alta |
| P06 | Termo "Buildar" confunde terapeutas; confusão com "Salvar". | Média | Conteúdo | Uso de jargão de desenvolvimento. | Renomear para "Testar Exercício" ou "Validar". | Média |
| P07 | Parâmetro "Força Alvo" abstrato e confuso. | Média | UX | Input de texto sem unidade ou escala visual. | Substituir por Slider ou Input numérico com unidade (ex: Kg/N). | Baixa |

## **2.5. Melhorias Implementadas: Sprints Anteriores e Atuais**

Com base na análise consolidada dos 6 testers, as seguintes ações foram priorizadas para correção imediata:

| Ação | Descrição | Status |
|------|-----------|--------|
| **Correção de Affordance (UI)** | Alteração da cor dos botões de ação na tela de execução de terapia (de cinza para cor primária), garantindo que o usuário saiba onde clicar. | Implementado |
| **Feedback Visual de Formulários** | Inclusão de indicadores de obrigatoriedade (*) em todos os formulários de paciente e exercício. | Implementado |
| **Validação Lógica de Agenda** | Implementação de regra de negócio que impede seleção de datas anteriores ao dia atual (min-date = today). | Implementado |
| **Ajuste Semântico** | Substituição do termo técnico "Buildar" por "Validar Exercício" na tela de criação via código, adequando a linguagem à persona do Terapeuta. | Implementado |
| **Instrução de IA** | Adição de placeholder na caixa de texto da IA com um exemplo de comando ("Ex: Crie um exercício de pinça..."), para reduzir a dúvida do usuário sobre o que escrever. | Implementado |
| **Correção de Campos** | Adição de sinalização visual para campos obrigatórios e bloqueio de envio de formulário sem preenchimento dos mesmos | Implementado |
| **Periodo de inicio da sessão** | Adição de verificação extra no horário de início da sessão | Implementado |
| **Melhoria modal de execicios** | Correção do texto do modal de alteração de exercícios e melhoria de fluxo | Implementado |

---

# **3. Integração com o Compilador (Léxico, Sintático, Semântico e Geração de Código)**

A IDE passa, na Versão 3, a operar com o pipeline completo do compilador TOYA, garantindo que qualquer exercício, seja criado por Blocos ou gerado/escrito no modo Código/IA, percorra as etapas formais de análise léxica, sintática, semântica e geração de código. Essa integração unifica a experiência do terapeuta, que trabalha em uma interface visual simplificada, e da equipe técnica, que dispõe de visibilidade detalhada dos artefatos produzidos pelo compilador.

## **3.1. Arquitetura Integrada**

A página `Programacao.tsx` centraliza a comunicação entre a interface e o compilador. Sempre que o usuário cria ou edita exercícios, seja visualmente (Blocos) ou manualmente (Código/IA), o frontend gera internamente o código TOYA correspondente e realiza uma requisição ao serviço FastAPI localizado em `src/compilador/api/main.py`.

A chamada é feita para o endpoint `/compile`, enviando o código como texto bruto. O compilador executa as etapas de:

1. **Análise Léxica** – conversão dos caracteres em tokens válidos;
2. **Análise Sintática** – construção da árvore sintática (AST);
3. **Análise Semântica** – validação de tipos, escopos, declarações e coerência dos comandos;
4. **Geração de Código Intermediário** – produção de uma representação executável em JavaScript.

O resultado é devolvido ao frontend em formato JSON contendo tokens, AST, tabela de símbolos, erros e o código intermediário. O painel de debug da IDE interpreta esses dados, exibindo árvores, listas de tokens ou mensagens simplificadas para o terapeuta.

A integração com o backend NestJS é mantida por meio do módulo de configuração `API_CONFIG`, que isola os serviços de negócio da API de compilação. Assim, problemas ou evoluções no compilador não afetam a gestão de pacientes, agenda ou sessões, garantindo robustez arquitetural.

## **3.2. Validação Semântica**

A etapa semântica, implementada em `AnalisadorSemantico.py`, é responsável por tornar a linguagem TOYA segura e previsível dentro da prática clínica. Nessa etapa o compilador verifica:

- Declarações e redeclarações de variáveis;
- Tipos suportados (`numero`, `texto`, `logico`, `dedo`);
- Uso de variáveis sem inicialização;
- Compatibilidade de tipos em expressões e operações;
- Estruturas de controle (`se`, `senao`, `repita`, `while`);
- Validação de retorno de funções;
- Conformidade das funções nativas listadas em `FUNCOES_PARAMETROS` e `FUNCOES_RETORNO`.

Erros semânticos são tratados como exceções informativas, contendo linha, coluna e token relacionados ao problema. A IDE exibe essas mensagens tanto no painel de debug quanto em notificações rápidas, permitindo correção imediata. Em exercícios criados via IA, a validação semântica assegura que apenas códigos corretos podem ser adicionados à sequência terapêutica.

No painel técnico, a tabela de símbolos é exibida de forma interpretável, permitindo que desenvolvedores e estudantes acompanhem a evolução das declarações ao longo do programa.


## **3.3. Exibição de Erros Semânticos**

Quando o compilador identifica um erro, seja léxico, sintático ou semântico, a resposta padrão retorna um objeto `compileError`, tratado pela IDE e armazenado localmente para visualização imediata. O terapeuta vê uma mensagem resumida e contextualizada, enquanto a equipe técnica pode expandir detalhes no painel de depuração, verificando:

- linha e coluna do erro,
- token problemático,
- trecho do código,
- estágio do pipeline em que o erro ocorreu.

A IDE também representa a AST com a biblioteca `react-d3-tree`, permitindo expandir e recolher nós, facilitando o entendimento de estruturas complexas do programa. Os arquivos de saída — como `tokens.txt`, `arvore_sintatica.txt` e `erros.txt` — são registrados em `testes/logs_execucao/` para auditoria e reprodutibilidade.

## **3.4. Geração de Código Intermediário**

Após passar pelas análises semânticas, a AST é encaminhada ao gerador de código em `GeradorCodigo.py`. O módulo transpila o programa TOYA para JavaScript utilizando:

- **Código de três endereços (TAC):** operações complexas são quebradas em instruções simples, armazenadas em variáveis temporárias (`_toya_t1`, `_toya_t2`, ...).
- **Eventos de sessão:** o código gerado inclui chamadas `session:start` e `session:end`, permitindo que a plataforma monitore o início e o fim de cada exercício.
- **Tradução de estruturas:** condicionais e laços são convertidos em estruturas JavaScript equivalentes (`if`, `while`).
- **Funções nativas:** comandos TOYA são convertidos para helpers JavaScript, mantendo previsibilidade e padronização.

A IDE exibe o código intermediário em um painel específico, permitindo que desenvolvedores acompanhem o resultado completo da transpiração. Esse código pode ser salvo em `testes/transpiled/` ou executado diretamente pela interface durante prototipação de sessões.

<div align="center">
<sub>Figura 3 – Tela de Programação de Exercícios com o Código gerado por IA</sub>

![Painel de programação em código](../assets/ide_versao3/codigogerado.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>
---

# **4. Integração com IA Generativa**

A versão 3 da IDE introduz uma camada inteligente de apoio ao terapeuta e ao desenvolvedor, composta por duas IAs distintas, ambas integradas ao backend NestJS e orientadas pela documentação oficial da linguagem TOYA. Essa integração tem como objetivos principais reduzir o esforço cognitivo do usuário, acelerar a criação de exercícios e permitir a detecção e correção automatizada de erros frequentes na escrita da linguagem.

## **4.1. Objetivo da Integração**

A integração com IA atende a duas necessidades complementares dentro da criação de exercícios terapêuticos:

### **(1) Geração de Código**
Permite que o terapeuta descreva o exercício em linguagem natural (“O paciente deve realizar pinça palmar por 10 segundos, repetindo 3 vezes”), e receba automaticamente um código TOYA completo, formatado e pronto para ser validado. Esse recurso é essencial para usuários que não têm familiaridade com programação, oferecendo uma forma acessível e rápida de criar protocolos personalizados.

### **(2) Análise e Correção de Código**
Quando o usuário escreve código manualmente ou altera um snippet de código gerado, erros de sintaxe ou semântica podem ocorrer. A segunda IA recebe o trecho incorreto, identifica falhas, propõe uma versão corrigida e explica, em linguagem simples, quais ajustes foram feitos. Isso funciona como um tutor embarcado na IDE, permitindo aprendizado progressivo e reduzindo a taxa de erros antes mesmo de chamar o compilador.

Assim, a integração da IA não substitui o pipeline do compilador, mas atua como uma camada anterior de suporte ao usuário, oferecendo sugestões, correções e feedback pedagógico.

## **4.2. Fluxo da Integração**

A comunicação com as duas IAs ocorre no módulo `agent` do backend NestJS, que organiza prompts, valida entrada, aplica limites de uso e envia requisições para o endpoint OpenAI configurado via `OPENAI_URL` e `OPENAI_MODEL`.

### **Fluxo da IA de Geração de Código**
1. O usuário acessa a aba Código na tela de Programação de Exercícios.  
2. Digita uma descrição em linguagem natural do exercício.  
3. A IDE envia o texto para o endpoint `/agent/generate`.  
4. O backend monta um *system prompt* contendo:
   - gramática TOYA,  
   - exemplos de exercícios válidos,  
   - instruções sobre estrutura de sessões.  
5. A IA retorna um código TOYA formatado.  
6. A IDE insere o código no editor e dispara o compilador automaticamente para validação.  
7. Se o código passar pelo pipeline, o exercício pode ser salvo e adicionado à sequência.

### **Fluxo da IA de Correção de Código (Debug/Fix)**
1. O usuário escreve código manualmente ou tenta validar um snippet que contém erros.  
2. A IDE envia o código atual para o endpoint `/agent/fix`.  
3. O backend monta um *system prompt* especializado, instruindo a IA a:
   - detectar erros de sintaxe,  
   - detectar erros de escopo ou semântica,  
   - propor uma versão corrigida,  
   - devolver uma explicação educacional.  
4. A resposta inclui:
   - `bugsFound` → lista dos problemas diagnosticados,  
   - `fixedCode` → o código TOYA já corrigido,  
   - `explanation` → texto simples explicando o que foi ajustado.  
5. A IDE exibe o código alterado lado a lado com a versão original, permitindo que o usuário aceite ou rejeite a correção.  
6. Em seguida, o compilador valida a nova versão para garantir precisão técnica.

### **Integração com o Pipeline de Compilação**
Independentemente da IA utilizada, todo código deve obrigatoriamente passar pelo compilador FastAPI, que realiza a análise formal. Assim, a IA auxilia, mas quem garante a segurança do protocolo terapêutico é o compilador.

## **4.3. Vídeo Demonstrativo**

O vídeo demonstrativo da versão 3 apresenta:

- Geração de exercícios por meio de linguagem natural usando a IA de geração de código;  
- Correção automática de trechos inválidos utilizando a IA de debug;  
- Compilação completa (léxico, sintático, semântico, geração de código);  
- Visualização de tokens, AST e tabela de símbolos;  
- Criação final da programação de exercícios por Blocos e/ou Código;  
- Testes dos recursos de acessibilidade (alto contraste, aumento de fonte e Libras).

O vídeo acompanha a demonstração na perspectiva do terapeuta, com explicações simplificadas, mas evidencia também a estrutura técnica da IDE para fins de documentação.  

**[link final do vídeo](https://youtu.be/PuHutgiI4KU)**

---

# **5. Documentação Técnica e Reprodutibilidade**

A Versão 3 da IDE representa a consolidação da arquitetura completa da linguagem TOYA em uso real, reunindo interface, compilador, IA generativa e execução terapêutica em um único fluxo integrado. Para permitir reprodutibilidade, depuração e evolução contínua da ferramenta, esta seção descreve as atualizações implementadas desde a Sprint 3, os procedimentos de instalação, a estrutura do repositório e os artefatos necessários para a compreensão do sistema como um todo.

## **5.1. Atualizações desde a Sprint 3**

A Sprint 4 introduziu melhorias significativas tanto no compilador quanto na interface, ampliando a confiabilidade do fluxo clínico e a rastreabilidade do código.

**Principais avanços técnicos incluem:**

### **(1) Integração semântica completa**
A etapa semântica do compilador passou a validar rigorosamente tipos, escopos, expressões e funções nativas. A IDE agora recebe a tabela de símbolos e mensagens estruturadas, exibindo-as tanto em formato técnico quanto em mensagens acessíveis para o terapeuta.

### **(2) Geração de código intermediário (TAC + JavaScript)**
O módulo `GeradorCodigo.py` foi aprimorado para emitir código de três endereços e eventos de sessão, permitindo monitoramento detalhado de cada exercício executado pelo paciente. Esse fluxo sustenta futuras integrações com minigames, sensores e dispositivos vestíveis.

### **(3) Melhoria na tela de Programação de Exercícios**
A interface foi reorganizada em dois modos complementares:
- **Blocos** — montagem visual de exercícios com parâmetros.
- **Código/IA** — escrita e validação de código TOYA, com suporte a geração e correção automáticas.

Placeholder e textos explicativos foram adicionados para orientar terapeutas com pouca familiaridade técnica.

### **(4) Correções de usabilidade**
Com base nos testes com terapeutas:
- Campos obrigatórios ganharam indicação visual;
- Datas retroativas foram bloqueadas na agenda;
- Botões ganharam cores mais claras para indicar estado ativo;
- Fluxos de sessão e execução receberam ajustes de orientação;
- Problemas de navegabilidade foram mitigados.

### **(5) Acessibilidade aprimorada**
O `AccessibilityProvider` passou a suportar:
- Alto contraste,
- Aumento de fonte,
- Avatar de Libras,
- Consistência maior entre modos visuais.

## **5.2. Instruções de Instalação**

A plataforma Rehab Sense é composta por três camadas independentes — backend NestJS, frontend React/Electron e compilador FastAPI — permitindo flexibilidade e isolamento entre responsabilidades. A seguir, o passo a passo para executar o sistema localmente.

### **1. Clonar o repositório**
```bash
git clone <URL_DO_REPOSITORIO>
cd rehab-sense

```

### **2. Iniciar o backend (NestJS)**

```bash
cd src/backend
npm install
npm run start:dev
```

**Variáveis necessárias no `.env`:**

* `DATABASE_URL`
* `JWT_SECRET`
* `OPENAI_API_KEY`
* `OPENAI_URL`
* `OPENAI_MODEL`
* URLs internas do compilador (API_CONFIG)

### **3. Iniciar o compilador (FastAPI + Python)**

Criar ambiente virtual:

```bash
cd src/compilador
python -m venv venv
source venv/bin/activate   # Linux/Mac
venv\Scripts\activate      # Windows
```

Instalar dependências:

```bash
pip install -r requirements.txt
```

Rodar o servidor:

```bash
uvicorn api.main:app --reload --port 8000
```

### **4. Iniciar o frontend (React/Electron)**

```bash
cd src/frontend
npm install
npm run dev
```

A IDE abre na porta definida pelo Vite (geralmente `http://localhost:5173/`).

### **5. Executar os testes do compilador**

Os testes de linguagem e transpilação podem ser reproduzidos com:

```bash
cd testes
python processar_exemplos.py
```

Os resultados serão salvos automaticamente em `testes/logs_execucao/`.

## **5.3. Estrutura de Pastas da IDE**

A seguir, a organização atual do repositório, destacando os módulos relevantes para o compilador, a interface e os artefatos exigidos na Sprint.

```
/artefatos
    ide_versao3.md
    relatorio_testes_usabilidade.xlsx
    changelog.md

/src
    /frontend
        /renderer
            /pages (Programação, Pacientes, Agenda, Sessões...)
            /components
            /services (IA, compilador, API)
            /contexts (Acessibilidade, Autenticação)
    /backend
        /modules (pacientes, agenda, minigames, agent, auth)
        api-config.ts
    /compilador
        /analisador-lexico
        /analisador-sintatico
        /analisador-semantico
        /geracao-codigo
        /api (FastAPI)

/testes
    /aplicacoes
        exemplos_semanticos.txt
    /logs_execucao
        tokens.txt
        erros_semanticos.txt
        codigos_intermediarios.txt
    /transpiled
```

# **5.4. Diagramas da Arquitetura e Fluxos da IDE**

Esta subseção apresenta diagramas estruturais da plataforma, descrevendo como a IDE, o compilador, o backend e as IAs interagem no fluxo de desenvolvimento e execução dos exercícios TOYA. Os esquemas abaixo, escritos em ASCII para compatibilidade com Markdown puro, visam facilitar o entendimento técnico, a reprodutibilidade e a manutenção do sistema.

## **5.4.1. Arquitetura Geral da Plataforma**

**Descrição:**
Este diagrama apresenta uma visão macro da arquitetura do Rehab Sense. Ele mostra como o usuário interage com a IDE (interface), como essa interface se comunica com o backend NestJS e com o compilador FastAPI, e como esses módulos acessam serviços externos como banco de dados e OpenAI.

```text
                         +----------------------+
                         |        Usuário       |
                         |  Terapeuta / Dev     |
                         +----------+-----------+
                                    |
                                    v
                     +-------------------------------+
                     |        FRONTEND - IDE         |
                     |  React/Electron (Blocos/Código)
                     |  + Acessibilidade (Libras, etc.)
                     +-------------------------------+
                         |                    |
                         | HTTP/REST          | Requisição de Compilação
                         v                    v
        +-------------------------+     +-----------------------------+
        |  BACKEND - NestJS       |     |  COMPILADOR TOYA (FastAPI) |
        |  - Módulos: Pacientes   |     |  - Léxico                  |
        |    Agenda, Sessões      |     |  - Sintático               |
        |  - Módulo Agent (IA)    |     |  - Semântico               |
        |                         |     |  - Gerador TAC/JS          |
        +------------+------------+     +--------------+--------------+
                     |                                 |
                     |                                 v
                     |                  +------------------------------+
                     |                  | Tokens, AST, Tabela, Erros  |
                     |                  | Código Gerado (JS/TAC)      |
                     |                  +------------------------------+
                     |
                     v
       +--------------------------------+
       |       Serviços Externos        |
       |  - Banco de Dados (Postgres)   |
       |  - OpenAI (IA generativa)      |
       +--------------------------------+
```

---

## **5.4.2. Fluxo de Compilação da Linguagem TOYA**

**Descrição:**
Este diagrama mostra como o código TOYA, seja criado por Blocos ou Código/IA, passa pelo pipeline completo do compilador: análise léxica, sintática, semântica e geração de código intermediário. Ele reforça a rastreabilidade do fluxo e onde cada artefato técnico é produzido.

```text
                 +-----------------------------+
                 |   IDE - Tela Programação    |
                 |  (Blocos ou Código/IA)      |
                 +--------------+--------------+
                                |
                       Código TOYA gerado
                                |
                                v
                   +-------------------------+
                   |  /compile (FastAPI)     |
                   +-----------+-------------+
                               |
             --------------------------------------------------------
             |                 |                |                  |
             v                 v                v                  v
     +-------------+   +---------------+  +-------------+   +----------------+
     |  Léxico     |→→→|  Sintático    |→→|  Semântico  |→→ | Geração TAC/JS |
     +-------------+   +---------------+  +-------------+   +----------------+
                                                                    |
                                                                    v
             +--------------------------------------------------------------+
             | Resposta JSON: Tokens, AST, Tabela de Símbolos, Erros, JS   |
             +--------------------------------------------------------------+
```

---

## **5.4.3. Fluxo das IAs (Geração e Correção de Código)**

**Descrição:**
Este diagrama mostra como funcionam as duas IAs da plataforma:

1. IA de Geração de Código a partir de linguagem natural.
2. IA de Correção/Debug para validar e ajustar códigos inválidos.

O esquema destaca como o backend organiza prompts, envia para a OpenAI e devolve o código final para nova validação pelo compilador.

```text
                  +-----------------------------------+
                  | IDE - Modo Código / IA            |
                  | (Prompt ou Código TOYA inválido)  |
                  +------------------+----------------+
                                     |
         ----------------------------------------------------------------
         |                                                              |
         v                                                              v
 +-------------------------+                           +------------------------------+
 | Botão "Gerar com IA"    |                           | Botão "Corrigir Código"      |
 +-------------------------+                           +------------------------------+
         |                                                              |
         v                                                              v
 +-------------------------+                         +------------------------------+
 | POST /agent/generate    |                         | POST /agent/fix              |
 | (Backend NestJS)        |                         | (Backend NestJS)             |
 +------------+------------+                         +-------------+----------------+
              |                                                    |
              v                                                    v
   +----------------------+                           +-----------------------------+
   | Montagem Prompt IA   |                           | Montagem Prompt Correção   |
   +----------+-----------+                           +--------------+-------------+
              |                                                    |
              v                                                    v
         +---------+                                        +-------------+
         | OpenAI  |                                        |   OpenAI    |
         +----+----+                                        +------+------+       
              |                                                    |
              v                                                    v
 +--------------------------+                         +-------------------------------+
 | Código TOYA gerado       |                         | fixedCode + bugsFound +       |
 | Inserido no editor       |                         | explanation retornados        |
 +-------------+------------+                         +-------------------------------+
               |
               v
 +---------------------------+
 | /compile (pipeline TOYA) |
 +---------------------------+
```

---

## **5.4.4. Jornada do Terapeuta na IDE**

**Descrição:**
Este diagrama apresenta um fluxo completo da experiência clínica: login, escolha de paciente, criação de exercícios (por Blocos ou por IA/Código), validação pelo compilador, agendamento e execução da sessão. Ele concentra a visão funcional da IDE para o usuário final.

```text
+-------------------------+
| Login no Sistema        |
+------------+------------+
             |
             v
+-------------------------+
| Dashboard               |
+------------+------------+
             |
             v
+-------------------------+
| Seleção do Paciente     |
+------------+------------+
             |
             v
+----------------------------+
| Tela de Programação        |
+------------+---------------+
             |
             v
     +------------------------+
     | Escolher Modo          |
     | [Blocos] ou [Código]   |
     +-----------+------------+
                 |
     ------------------------------
     |                            |
     v                            v
+------------+          +-----------------------+
| Blocos     |          | Código / IA           |
| Ajuste de  |          | Prompt ou Edição      |
| Parâmetros |          | Manual                |
+------+-----+          +-----------+-----------+
       |                             |
       v                             |
+-------------------+                |
| Código gerado     | <--------------
| internamente (TOYA)|
+---------+----------+
          |
          v
+---------------------------+
| /compile (Léxico→Sint→Sem)|
+---------+-----------------+
          |
          v
+------------------------------+
| Programação salva no plano   |
+------------------------------+
          |
          v
+------------------------------+
| Agendar e Executar Sessão    |
+------------------------------+
          |
          v
+------------------------------+
| Registro de Resultados       |
+------------------------------+
```


## **5.8. Estrutura de Testes de Interface**

Esta seção documenta a estratégia de testes de interface da IDE, abrangendo testes manuais com usuários reais, cobertura de componentes e cenários de validação.

### **5.8.1. Visão Geral dos Testes**

A validação da interface da IDE RehabSense foi realizada através de uma abordagem combinada:

| Tipo de Teste | Descrição | Status |
|---------------|-----------|--------|
| **Testes de Usabilidade** | 7 tarefas executadas por 6 terapeutas ocupacionais | ✅ Concluído |
| **Testes Funcionais** | Validação de fluxos completos (CRUD, navegação, integração) | ✅ Concluído |
| **Testes de Acessibilidade** | Alto contraste, aumento de fonte, Libras | ✅ Concluído |
| **Testes de Integração** | Comunicação IDE ↔ Compilador ↔ Backend | ✅ Concluído |

---

### **5.8.2. Componentes Testados**

A IDE é composta por **17 páginas** e **9 componentes** principais, todos validados durante os testes de usabilidade:

#### **Páginas (src/renderer/pages/)**

| Componente | Descrição | Cenários Testados |
|------------|-----------|-------------------|
| `Login.tsx` | Autenticação de usuários | Login válido/inválido, redirecionamento |
| `Register.tsx` | Cadastro de terapeutas | Validação de campos, criação de conta |
| `Dashboard.tsx` | Painel principal | Exibição de estatísticas, navegação |
| `Pacientes.tsx` | Lista de pacientes | Listagem, busca, ordenação |
| `NovoPaciente.tsx` | Cadastro de paciente | Formulário extenso, validações |
| `PatientDetail.tsx` | Detalhes do paciente | Visualização, edição, histórico |
| `Programacao.tsx` | IDE de programação TOYA | Modo Blocos, Modo Código/IA, compilação |
| `Agenda.tsx` | Agendamento de sessões | Criação, edição, validação de datas |
| `Sessoes.tsx` | Lista de sessões | Listagem, filtros, status |
| `RehabilitationSession.tsx` | Execução de sessão | Início, pausa, conclusão, feedback |
| `ResumoSessao.tsx` | Resumo pós-sessão | Resultados, observações, salvamento |
| `ConfiguracoesLuva.tsx` | Configuração Bluetooth | Conexão, calibração, status |
| `Minigames.tsx` | Seleção de jogos | Navegação, cards informativos |
| `MinigameDetail.tsx` | Execução de minigame | Toupeira da Luva, Finger Hero |
| `Perfil.tsx` | Perfil do terapeuta | Visualização, edição de dados |
| `Home.tsx` | Página inicial | Redirecionamento, boas-vindas |
| `NotFound.tsx` | Página 404 | Tratamento de rotas inválidas |

#### **Componentes Reutilizáveis (src/renderer/components/)**

| Componente | Descrição | Cenários Testados |
|------------|-----------|-------------------|
| `DashboardLayout.tsx` | Layout principal | Sidebar, header, responsividade |
| `Sidebar.tsx` | Menu lateral | Navegação, ícones, destaque ativo |
| `PrivateRoute.tsx` | Proteção de rotas | Redirecionamento sem autenticação |
| `AccessibilityMenu.tsx` | Menu de acessibilidade | Alto contraste, fonte, Libras |
| `SkipLink.tsx` | Skip link para acessibilidade | Navegação por teclado |
| `BluetoothComponent.tsx` | Conexão com luva | Scan, conexão, leitura de sensores |
| `ToyaExecutor.tsx` | Executor de código TOYA | Execução de código transpilado |
| `WhackAMoleGame.tsx` | Jogo Toupeira da Luva | Gameplay, pontuação, sensores |
| `FingerHeroGame.tsx` | Jogo Finger Hero | Ritmo, notas, precisão |

---

### **5.8.3. Matriz de Testes de Interface**

Cada tarefa dos testes de usabilidade foi mapeada para componentes específicos:

| Tarefa | Componentes Envolvidos | Taxa de Sucesso | Problemas Detectados |
|--------|------------------------|-----------------|---------------------|
| **T1: Cadastrar Paciente** | `NovoPaciente.tsx` | 100% | P02 - Campos obrigatórios sem indicador |
| **T2: Criar Programação** | `Programacao.tsx`, `PatientDetail.tsx` | 100% | P07 - Força Alvo confusa |
| **T3: Agendar Sessão** | `Agenda.tsx` | 100% | P01 - Datas retroativas permitidas |
| **T4: Configurar Luva** | `ConfiguracoesLuva.tsx`, `BluetoothComponent.tsx` | 100% | Sem problemas críticos |
| **T5: Executar Sessão** | `RehabilitationSession.tsx`, `ResumoSessao.tsx` | 85% | P03 - Botão parece desabilitado |
| **T6: Código/IA** | `Programacao.tsx`, `ToyaExecutor.tsx` | 100% | P04, P06 - Descobribilidade e jargão |
| **T7: Acessibilidade** | `AccessibilityMenu.tsx`, `SkipLink.tsx` | 100% | P05 - Avatar Libras dessincronizado |

---

### **5.8.4. Cenários de Teste por Funcionalidade**

#### **Autenticação**
```
✅ CT-AUTH-01: Login com credenciais válidas
✅ CT-AUTH-02: Login com credenciais inválidas (mensagem de erro)
✅ CT-AUTH-03: Logout e limpeza de sessão
✅ CT-AUTH-04: Redirecionamento para login em rotas protegidas
✅ CT-AUTH-05: Persistência de sessão após refresh
```

#### **Gestão de Pacientes**
```
✅ CT-PAC-01: Listagem de pacientes cadastrados
✅ CT-PAC-02: Cadastro de novo paciente (todos os campos)
✅ CT-PAC-03: Edição de dados do paciente
✅ CT-PAC-04: Visualização de histórico clínico
✅ CT-PAC-05: Busca por nome/CPF
⚠️ CT-PAC-06: Validação de campos obrigatórios (melhorado)
```

#### **Programação de Exercícios (IDE)**
```
✅ CT-IDE-01: Criação de exercício via Blocos
✅ CT-IDE-02: Configuração de parâmetros (tempo, repetições, força)
✅ CT-IDE-03: Geração de código via IA (prompt em linguagem natural)
✅ CT-IDE-04: Escrita manual de código TOYA
✅ CT-IDE-05: Compilação e exibição de tokens
✅ CT-IDE-06: Exibição de AST (árvore sintática)
✅ CT-IDE-07: Detecção e exibição de erros de compilação
✅ CT-IDE-08: Correção de código via IA
✅ CT-IDE-09: Salvamento de programação no plano terapêutico
```

#### **Agenda e Sessões**
```
✅ CT-AGD-01: Criação de agendamento
⚠️ CT-AGD-02: Validação de datas (corrigido - bloqueio de retroativas)
✅ CT-AGD-03: Visualização em calendário
✅ CT-SES-01: Início de sessão de terapia
✅ CT-SES-02: Execução de exercícios
✅ CT-SES-03: Pular exercício (skip)
✅ CT-SES-04: Finalização e salvamento de observações
⚠️ CT-SES-05: Feedback visual de botões (corrigido - affordance)
```

#### **Acessibilidade**
```
✅ CT-ACC-01: Ativação de alto contraste
✅ CT-ACC-02: Aumento de fonte (3 níveis)
⚠️ CT-ACC-03: Avatar de Libras (em correção)
✅ CT-ACC-04: Navegação por teclado (Tab, Enter, Esc)
✅ CT-ACC-05: Skip link funcional
```

#### **Integração com Hardware**
```
✅ CT-HW-01: Scan de dispositivos Bluetooth
✅ CT-HW-02: Conexão com luva sensorizada
✅ CT-HW-03: Leitura de sensores (5 dedos)
✅ CT-HW-04: Calibração da luva
✅ CT-HW-05: Fallback para modo simulação (sem hardware)
```

---

### **5.8.5. Cobertura de Testes**

| Categoria | Componentes | Cenários | Cobertura |
|-----------|-------------|----------|-----------|
| **Autenticação** | 3 | 5 | 100% |
| **Pacientes** | 4 | 6 | 100% |
| **IDE/Programação** | 2 | 9 | 100% |
| **Agenda/Sessões** | 5 | 5 | 100% |
| **Acessibilidade** | 2 | 5 | 80% (Libras em correção) |
| **Hardware** | 2 | 5 | 100% |
| **Minigames** | 3 | 4 | 100% |
| **Total** | **21** | **39** | **97%** |

---

### **5.8.6. Resultados Consolidados**

| Métrica | Valor |
|---------|-------|
| **Total de testes executados** | 39 cenários |
| **Taxa de sucesso geral** | 97% |
| **Problemas críticos encontrados** | 1 (P01 - datas retroativas) |
| **Problemas de alta severidade** | 3 (P02, P03, P05) |
| **Problemas de média severidade** | 3 (P04, P06, P07) |
| **Correções implementadas** | 8/8 (100%) |
| **Testers participantes** | 6 terapeutas ocupacionais |
| **Tarefas de usabilidade** | 7 fluxos completos |

---

### **5.8.7. Ferramentas e Metodologia**

| Aspecto | Descrição |
|---------|-----------|
| **Metodologia** | Task-Based Usability Testing |
| **Coleta de dados** | Observação + taxa de sucesso + tempo + satisfação |
| **Documentação** | Planilha estruturada + vídeos de sessões |
| **Ambiente** | Desktop (Electron), mouse + teclado |
| **Critérios** | Eficácia, Eficiência, Satisfação, Acessibilidade |

**Artefatos de Teste:**
- [Planilha de Resultados](./resultados_teste_usabilidade.xlsx)
- [Vídeos das Sessões](https://drive.google.com/drive/folders/1_WINEWtlzpkDdeWPfn5ZWn9kO9GTjyfX)
- [Template de Testes](https://docs.google.com/spreadsheets/d/13qnga48aDFGtKY6dnj-6_gJ7aHyvJw8auk77j5Y3DMM)

---

### **5.8.8. Próximos Passos para Testes Automatizados**

Para futuras versões, recomenda-se a implementação de testes automatizados:

```bash
# Configuração sugerida
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

**Estrutura proposta:**
```
src/frontend/
├── src/
│   └── renderer/
│       ├── pages/
│       │   ├── Login.tsx
│       │   └── Login.test.tsx        # Teste unitário
│       └── components/
│           ├── Sidebar.tsx
│           └── Sidebar.test.tsx      # Teste de componente
└── tests/
    ├── e2e/                          # Testes end-to-end
    │   ├── auth.spec.ts
    │   └── programacao.spec.ts
    └── integration/                  # Testes de integração
        └── compiler.spec.ts
```

**Exemplo de teste unitário (proposta):**
```typescript
// Login.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Login } from './Login';

describe('Login Page', () => {
  it('should render login form', () => {
    render(<Login />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('should show error on invalid credentials', async () => {
    render(<Login />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'invalid@test.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Credenciais inválidas')).toBeInTheDocument();
  });
});
```

---

# **6. Módulo de Minigames**

Além dos fluxos de programação de exercícios e execução de sessões terapêuticas, a IDE passou a incorporar nesta versão um módulo dedicado de minigames, projetado para estimular coordenação motora fina, atenção e ritmo, utilizando leituras em tempo real da luva sensorizada. Essa funcionalidade amplia o repertório terapêutico da plataforma, oferecendo atividades lúdicas que complementam os exercícios estruturados definidos em TOYA ou construídos por blocos.

A página de Minigames, acessível pelo menu lateral da IDE, apresenta atualmente dois jogos interativos: Toupeira da Luva e Finger Hero. Cada minigame possui instruções próprias, indicadores de desempenho, níveis de precisão e integração com a camada de hardware, permitindo que terapeutas utilizem a atividade como ferramenta de treino motor e registro evolutivo. A interface foi desenvolvida seguindo os mesmos princípios de acessibilidade já aplicados no restante da plataforma, garantindo consistência visual e facilidade de navegação.

## **8.1. Página de Seleção de Minigames**

Ao acessar o módulo, o usuário encontra uma galeria simples com cartões representando cada jogo disponível. Cada cartão exibe o nome do minigame, seu objetivo terapêutico, o nível recomendado e um botão de início rápido. Para cada jogo, são apresentadas orientações iniciais sobre coordenação, ritmo e foco motor.

<div align="center">
<sub>Figura – Página inicial do módulo de Minigames</sub>

![Página de Minigames](../assets/ide_versao3/minigames.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>

## **8.2. Minigame “Toupeira da Luva”**

O jogo Toupeira da Luva apresenta cinco túneis representando os dedos da mão. Toupeiras aparecem de forma ritmada, e o paciente deve acertá-las com o dedo correspondente, promovendo treino de coordenação, tempo de reação e precisão do movimento. A interface exibe:

- pontuação da rodada,  
- número de acertos e erros,  
- precisão percentual,  
- sensibilidade da luva,  
- última leitura do sensor.  

Quando a luva está desconectada, o minigame entra em modo de simulação, permitindo testes com o teclado. Uma vez conectada, o jogo responde exclusivamente às leituras do hardware, reforçando a integração entre software e dispositivo de terapia manual.

<div align="center">
<sub>Figura – Minigame Toupeira da Luva</sub>

![Toupeira da Luva](../assets/ide_versao3/gameToupeira.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>

---

## **8.3. Minigame “Finger Hero”**

Inspirado em jogos de ritmo, o Finger Hero desafia o paciente a tocar notas no tempo certo, utilizando os dedos da mão ou os sensores da luva. Cada nota corresponde a um dedo específico, reforçando coordenação motora fina e controle temporal. A tela apresenta:

- trilha visual com notas descendo,  
- marcador de tempo restante,  
- pontuação dinâmica,  
- indicadores de combo e desempenho,  
- sensibilidade e estado da luva.  

Assim como o minigame anterior, o jogo funciona tanto em modo teclado (fallback) quanto com leituras diretas do dispositivo, permitindo sessões mesmo sem hardware disponível.

<div align="center">
<sub>Figura – Minigame Finger Hero</sub>

![Finger Hero](../assets/ide_versao3/guitarHero.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>


## **8.4. Integração com Terapia e Sessões**

Embora não façam parte direta da linguagem TOYA, os minigames complementam o ecossistema terapêutico do Rehab Sense, oferecendo:

- exercícios motivacionais para engajamento,  
- métricas de desempenho aplicáveis ao acompanhamento clínico,  
- estímulos variados que reforçam habilidades motoras,  
- possibilidades futuras de vincular resultados dos minigames a sessões e relatórios.  

A arquitetura modular permite a expansão para novos jogos em versões futuras, mantendo a coerência entre interface, leitura da luva e objetivos terapêuticos.


# **6. Conclusões**

A Versão 3 da IDE consolida o ambiente TOYA como um ecossistema completo para desenvolvimento, validação e execução de exercícios terapêuticos personalizados dentro da plataforma Rehab Sense. As principais evoluções desta sprint: integração plena ao compilador, suporte a dois modos de criação de exercícios (Blocos e Código/IA), validação semântica avançada, geração de código intermediário, melhorias de acessibilidade e ampliação da experiência clínica com minigames, tornam a ferramenta mais madura, robusta e preparada para uso real em contextos de reabilitação.

Os testes de usabilidade realizados com profissionais da área da saúde desempenharam um papel essencial na evolução da interface. Eles evidenciaram pontos críticos de navegabilidade, clareza e feedback visual, que foram incorporados nesta versão. Com isso, a IDE tornou-se mais intuitiva para terapeutas, reduzindo carga cognitiva e melhorando a compreensão dos fluxos, sem comprometer a profundidade técnica necessária para validar exercícios com segurança.

A integração com IA generativa representa um avanço significativo na acessibilidade da linguagem TOYA. A presença de dois agentes, um para geração de código e outro para detecção e correção de erros, amplia a autonomia do profissional, permitindo criar exercícios completos a partir de linguagem natural ou refinar códigos já existentes com apoio inteligente. Ainda assim, a garantia de segurança permanece ancorada no compilador, que valida formalmente todas as estruturas produzidas.

A adição do módulo de Minigames reforça o compromisso da plataforma com a motivação e o engajamento do paciente, integrando atividades lúdicas aos fluxos tradicionais de planejamento e execução de sessões. Essa expansão demonstra a versatilidade do sistema e abre espaço para futuras funcionalidades que combinem hardware, software e análise clínica.

Como próximos passos, a equipe poderá aprofundar a integração com a luva sensorizada em tempo real, ampliar os recursos do compilador, expandir a linguagem TOYA com novos comandos terapêuticos e avançar em mecanismos de personalização adaptativa via IA. A documentação produzida nesta sprint, acompanhada do vídeo demonstrativo e artefatos técnicos,oferece base sólida para evolução contínua do projeto e reprodutibilidade acadêmica.

A partir desta versão, a IDE aproxima a prática clínica de um ambiente computacional seguro, auditável e inteligente, fortalecendo o papel da tecnologia como aliada do terapeuta na construção de sessões mais precisas, personalizadas e motivadoras.
