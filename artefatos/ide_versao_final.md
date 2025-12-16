# IDE – Versão Final

## 1. Visão Geral da IDE

A versão final da IDE da linguagem TOYA consolida o projeto Rehab Sense como um ambiente integrado, estável e funcional para a criação, validação e execução de exercícios terapêuticos mediados por dispositivos sensoriais. Diferentemente das versões anteriores, esta entrega representa o fechamento do ciclo completo de desenvolvimento da IDE, incorporando correções de usabilidade, refinamentos de acessibilidade, integração técnica plena com o compilador e suporte à execução controlada de aplicações completas.

Nesta etapa, a IDE deixa de ser apenas uma interface de autoria de exercícios e passa a se comportar como um ambiente de execução terapêutica completo, capaz de demonstrar, de forma contínua e auditável, o fluxo entrada → análise léxica, sintática e semântica → geração de código → execução → saída, seja por meio de simulação ou pela integração com dispositivos físicos, como a luva sensorizada.

Do ponto de vista do terapeuta, a plataforma mantém uma experiência guiada, visual e acessível, permitindo a criação de programações de exercícios por meio de interfaces intuitivas, minigames terapêuticos e fluxos clínicos bem definidos. As melhorias implementadas após os testes de usabilidade da Sprint 4 garantem maior clareza nos estados do sistema, melhor disposição dos botões de ação, mensagens compreensíveis e redução significativa da carga cognitiva durante a execução das sessões.

Paralelamente, a versão final introduz uma separação de responsabilidades entre uso clínico e uso técnico, materializada pela criação do Código Runner. Esse módulo oferece um ambiente dedicado para programadores e desenvolvedores testarem aplicações escritas em TOYA, com acesso direto aos artefatos internos do compilador, como tokens, árvore sintática abstrata (AST) e tabela de símbolos. Essa abordagem preserva a simplicidade da experiência clínica enquanto expõe, de forma controlada, a complexidade técnica necessária para validação, depuração e evolução da linguagem.

A IDE final integra de maneira coesa três camadas fundamentais do sistema:
(i) a interface gráfica orientada ao terapeuta,
(ii) o compilador da linguagem TOYA, responsável pelas análises formais e geração de código, e
(iii) a camada de execução, que conecta o código gerado aos dispositivos sensoriais e ao monitoramento em tempo real da sessão.

Essa integração garante que qualquer exercício criado, seja por blocos visuais, código manual ou geração via inteligência artificial, seja obrigatoriamente validado semanticamente antes de sua execução, assegurando previsibilidade, segurança e consistência clínica.

Dessa forma, a versão final da IDE representa não apenas a maturação técnica do projeto, mas também a consolidação de uma proposta de valor clara: aproximar a prática terapêutica de um ambiente computacional seguro, auditável e extensível, sem exigir do profissional da saúde conhecimentos técnicos avançados, ao mesmo tempo em que fornece à equipe de desenvolvimento um ecossistema robusto para testes, manutenção e evolução contínua da plataforma.

### **1.1. Melhorias Implementadas na Versão Final**

A versão final da IDE incorpora um conjunto de melhorias resultantes do ciclo de testes de usabilidade da Sprint 4, feedbacks docentes e refinamentos técnicos necessários para estabilizar o fluxo completo de execução de aplicações. As alterações realizadas tiveram como objetivo aumentar a clareza operacional para o terapeuta, aprimorar a acessibilidade da interface e garantir maior confiabilidade na integração entre IDE, compilador e dispositivos sensoriais.

Do ponto de vista de usabilidade, foram implementadas correções de affordance em botões e ações críticas, especialmente nos fluxos de execução, reduzindo ambiguidades sobre o estado de interação (ativo, disponível, bloqueado). Além disso, formulários e rotinas clínicas passaram a apresentar sinalização mais clara de campos obrigatórios, validações consistentes e mensagens de erro mais objetivas, reduzindo fricções observadas nos testes com terapeutas. Também foram aplicadas melhorias de navegação e organização de conteúdo para tornar o uso da plataforma mais fluido, mantendo o foco em uma experiência guiada e não-técnica.

Em termos de acessibilidade, a IDE manteve e refinou recursos já presentes, como alto contraste e aumento de fonte, garantindo maior consistência visual entre telas e melhor legibilidade. Ajustes de padronização foram realizados para manter coerência de cores, hierarquia tipográfica e identificação clara de componentes interativos, alinhando a plataforma aos princípios de acessibilidade e boas práticas compatíveis com WCAG 2.1.

No eixo técnico, a principal evolução desta sprint foi a introdução do Código Runner, uma interface dedicada a desenvolvedores que oferece acesso direto aos artefatos internos do compilador (tokens, AST e tabela de símbolos) e ao ambiente de execução de programas completos. Essa separação explícita entre um ambiente clínico e um ambiente de depuração fortalece a arquitetura do sistema, pois preserva a simplicidade necessária ao terapeuta e, simultaneamente, oferece ferramentas avançadas para validação, teste e manutenção da linguagem TOYA. Com isso, a versão final consolida a IDE como um ambiente estável e utilizável, capaz de demonstrar de forma consistente o pipeline completo de compilação e execução integrado aos dispositivos sensoriais, seja em tempo real ou por simulação controlada.

## **2. Arquitetura Geral da Solução**

A arquitetura geral da solução foi concebida para sustentar um fluxo integrado, modular e extensível, capaz de atender simultaneamente às demandas clínicas da prática terapêutica e às exigências técnicas de validação formal da linguagem TOYA. O sistema foi estruturado em camadas bem definidas, com responsabilidades claras e comunicação desacoplada, garantindo estabilidade, manutenibilidade e facilidade de evolução.

No nível de interação com o usuário, a Interface Web da IDE concentra os principais pontos de contato com o sistema. Essa camada engloba o Dashboard, responsável por apresentar uma visão geral da atividade clínica; a Programação de Exercícios, onde terapeutas constroem rotinas terapêuticas por blocos visuais ou código; o módulo de Minigames, voltado a atividades lúdicas de coordenação motora; e o Código Runner, ambiente técnico dedicado à execução e depuração de aplicações TOYA. Embora compartilhem a mesma base visual e de navegação, esses módulos atendem a perfis distintos de usuários, permitindo que terapeutas e desenvolvedores utilizem a plataforma sem interferência mútua.

A camada central da arquitetura é composta pelo Compilador da Linguagem TOYA, implementado como um serviço independente. Esse módulo executa o pipeline completo de compilação sempre que um exercício ou aplicação é criada ou modificada. A análise léxica é responsável por transformar o código fonte em tokens válidos; a análise sintática constrói a árvore sintática abstrata (AST), validando a estrutura do programa; a análise semântica assegura coerência de tipos, escopos, declarações e uso correto das funções nativas; e a geração de código transpila o programa TOYA para JavaScript intermediário, preparado para execução controlada. Essa separação formal garante que apenas programas semanticamente válidos possam avançar para a etapa de execução, reforçando a segurança e previsibilidade do sistema.

Acima do compilador, encontra-se a camada de execução, responsável por interpretar o código JavaScript gerado e coordenar a execução das sessões terapêuticas. Essa camada gerencia o ciclo de vida da aplicação, incluindo inicialização da sessão, execução de exercícios, controle de estados (iniciar, pausar, retomar e finalizar) e registro de eventos. O monitoramento de progresso e a coleta de dados de execução são integrados à interface da IDE, permitindo acompanhamento em tempo real ou em modo simulado.

A integração com dispositivos sensoriais, como a luva instrumentada, ocorre por meio dessa mesma camada de execução. O sistema foi projetado para operar tanto com hardware real quanto em modo de simulação, garantindo que testes, validações e demonstrações possam ser realizadas mesmo na ausência do dispositivo físico. Leituras de sensores são tratadas de forma padronizada, possibilitando que exercícios, minigames e aplicações completas utilizem as mesmas interfaces de dados, independentemente da origem da informação. Essa abordagem assegura consistência entre desenvolvimento, teste e uso clínico, além de facilitar futuras expansões para novos dispositivos ou sensores.

Em conjunto, essa arquitetura estabelece uma base sólida para a IDE final, promovendo a integração contínua entre interface, compilador e execução, ao mesmo tempo em que mantém isolamento entre camadas e clareza de responsabilidades. O resultado é um sistema coerente, auditável e alinhado aos objetivos do projeto, capaz de demonstrar, de forma prática e confiável, a aplicação da linguagem TOYA em um contexto real de reabilitação.


## Parte A – Experiência do Terapeuta (Usabilidade e Acessibilidade)

### 3. Correções e Melhorias Implementadas (Sprint 4 → Versão Final)

Esta seção responde diretamente ao item **(1)** da Parte A.

Organize em subtópicos:

#### 3.1 Correções de Usabilidade

* Simplificação do fluxo de criação de exercícios
* Separação clara entre:

  * Interface do terapeuta
  * Interface técnica (Código Runner)
* Redução de telas sobrecarregadas
* Acesso rápido às funcionalidades principais pelo Dashboard

#### 3.2 Clareza de Mensagens e Feedbacks

* Mensagens de erro compreensíveis (ex.: falha de conexão com a luva)
* Feedback visual de sucesso na compilação
* Indicação clara de estados do sistema:

  * Compilado
  * Em execução
  * Pausado
  * Finalizado

#### 3.3 Acessibilidade (WCAG 2.1)

* Uso consistente de contraste e cores
* Tipografia legível
* Botões com rótulos claros
* Navegação simples por clique ou toque
* Não exigir conhecimento técnico para interpretar resultados

---

### 4. Manual do Terapeuta

> **Referência direta ao artefato obrigatório**

Nesta seção você **não repete o manual**, apenas documenta:

* O manual do terapeuta foi atualizado e está disponível em:

  ```
  /artefatos/documentacao-usuario.md
  ```
* O documento descreve:

  * Acesso à plataforma
  * Criação e gerenciamento de pacientes
  * Programação de exercícios por blocos
  * Execução de sessões
  * Uso de minigames terapêuticos
  * Interpretação de resultados

---

## Parte B – Execução Técnica e Integração Completa

### 5. Execução Completa de Aplicações

Aqui você conecta **diretamente com o vídeo**.

#### 5.1 Aplicações Demonstradas

Descrever textualmente:

* Aplicação 1: (exemplo de treino de força / coordenação)
* Aplicação 2: (exemplo com lógica condicional, repetição ou sensores)

Cada aplicação demonstra:

* Escrita do código TOYA
* Análise léxica, sintática e semântica
* Geração automática de código JavaScript
* Execução integrada com sensores

> Link do vídeo:

```
/src/video-ide.md
```

---

### 6. Código Runner (Ambiente Técnico para Programadores)

#### 6.1 Objetivo do Código Runner

O **Código Runner** foi adicionado como uma interface dedicada a programadores e desenvolvedores, permitindo a inspeção detalhada do funcionamento interno do compilador TOYA, sem impactar a experiência do terapeuta.

#### 6.2 Funcionalidades Disponíveis

* Editor de código TOYA
* Compilação manual
* Visualização de:

  * Tokens gerados (Análise Léxica)
  * Árvore Sintática Abstrata (AST)
  * Tabela de Símbolos
* Execução passo a passo
* Monitoramento de sensores
* Console de saída
* Log de eventos

#### 6.3 Importância para Validação do Compilador

Explique que o Código Runner:

* Facilita testes e depuração
* Garante transparência do pipeline do compilador
* Permite validar semanticamente regras da linguagem
* Serve como ferramenta de apoio ao desenvolvimento e manutenção futura

---

### 7. Estabilidade e Integração Final

Responder diretamente ao item **(2)** da Parte B.

* Integração estável entre IDE e compilador
* Execução contínua sem falhas críticas
* Tratamento de erros e entradas inválidas
* Simulação de sensores quando hardware não está disponível

> Processo documentado em:

```
/artefatos/documentacao-ide.md
```

---

### 8. Testes e Evidências de Execução

Descrever os artefatos de teste:

```
/testes/
├── aplicacoes/
├── logs_execucao/
```

* Aplicações completas executadas com sucesso
* Registro de erros corrigidos
* Evidência de funcionamento estável da IDE

---

### 9. Controle de Versões e Changelog

Informar que o histórico de evolução foi mantido em:

```
/artefatos/changelog.md
```

Destacar:

* Correções de bugs
* Refinamentos de usabilidade
* Inclusão do Código Runner
* Ajustes finais de integração

---

## 10. Considerações Finais

Encerrar conectando com o artigo científico:

* A IDE final valida a integração entre linguagem, compilador e aplicação real
* Demonstra viabilidade técnica e usabilidade clínica
* Consolida o projeto como uma solução funcional e extensível
* Evidência concreta para a Sprint 5 (artigo científico)

