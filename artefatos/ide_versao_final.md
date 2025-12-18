# IDE – Versão Final

## 1. Visão Geral da IDE

A versão final da IDE da linguagem TOYA consolida o projeto Rehab Sense como um ambiente integrado, estável e funcional para a criação, validação e execução de exercícios terapêuticos mediados por dispositivos sensoriais. Diferentemente das versões anteriores, esta entrega representa o fechamento do ciclo completo de desenvolvimento da IDE, incorporando correções de usabilidade, refinamentos de acessibilidade, integração técnica plena com o compilador e suporte à execução controlada de aplicações completas.

Nesta etapa, a IDE deixa de ser apenas uma interface de autoria de exercícios e passa a se comportar como um ambiente de execução terapêutica completo, capaz de demonstrar, de forma contínua e auditável, o fluxo entrada → análise léxica, sintática e semântica → geração de código → execução → saída, seja por meio de simulação ou pela integração com dispositivos físicos, como a luva sensorizada.

<div align="center">
<sub>Figura 1 – Visão geral da IDE do Rehab Sense</sub>

![Visão geral da IDE](/artefatos/assets/ide_versao_final/visao_geral_ide.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>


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

<div align="center">
<sub>Figura 2 – Ajustes de usabilidade e affordance na versão final da IDE</sub>

![Melhorias de usabilidade](/artefatos/assets/ide_versao_final/melhorias_usabilidade.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>

Em termos de acessibilidade, a IDE manteve e refinou recursos já presentes, como alto contraste e aumento de fonte, garantindo maior consistência visual entre telas e melhor legibilidade. Ajustes de padronização foram realizados para manter coerência de cores, hierarquia tipográfica e identificação clara de componentes interativos, alinhando a plataforma aos princípios de acessibilidade e boas práticas compatíveis com WCAG 2.1.

No eixo técnico, a principal evolução desta sprint foi a introdução do Código Runner, uma interface dedicada a desenvolvedores que oferece acesso direto aos artefatos internos do compilador (tokens, AST e tabela de símbolos) e ao ambiente de execução de programas completos. Essa separação explícita entre um ambiente clínico e um ambiente de depuração fortalece a arquitetura do sistema, pois preserva a simplicidade necessária ao terapeuta e, simultaneamente, oferece ferramentas avançadas para validação, teste e manutenção da linguagem TOYA. Com isso, a versão final consolida a IDE como um ambiente estável e utilizável, capaz de demonstrar de forma consistente o pipeline completo de compilação e execução integrado aos dispositivos sensoriais, seja em tempo real ou por simulação controlada.

## **2. Arquitetura Geral da Solução**

A arquitetura geral da solução foi concebida para sustentar um fluxo integrado, modular e extensível, capaz de atender simultaneamente às demandas clínicas da prática terapêutica e às exigências técnicas de validação formal da linguagem TOYA. O sistema foi estruturado em camadas bem definidas, com responsabilidades claras e comunicação desacoplada, garantindo estabilidade, manutenibilidade e facilidade de evolução.

No nível de interação com o usuário, a Interface Web da IDE concentra os principais pontos de contato com o sistema. Essa camada engloba o Dashboard, responsável por apresentar uma visão geral da atividade clínica; a Programação de Exercícios, onde terapeutas constroem rotinas terapêuticas por blocos visuais ou código; o módulo de Minigames, voltado a atividades lúdicas de coordenação motora; e o Código Runner, ambiente técnico dedicado à execução e depuração de aplicações TOYA. Embora compartilhem a mesma base visual e de navegação, esses módulos atendem a perfis distintos de usuários, permitindo que terapeutas e desenvolvedores utilizem a plataforma sem interferência mútua.

A camada central da arquitetura é composta pelo Compilador da Linguagem TOYA, implementado como um serviço independente. Esse módulo executa o pipeline completo de compilação sempre que um exercício ou aplicação é criada ou modificada. A análise léxica é responsável por transformar o código fonte em tokens válidos; a análise sintática constrói a árvore sintática abstrata (AST), validando a estrutura do programa; a análise semântica assegura coerência de tipos, escopos, declarações e uso correto das funções nativas; e a geração de código transpila o programa TOYA para JavaScript intermediário, preparado para execução controlada. Essa separação formal garante que apenas programas semanticamente válidos possam avançar para a etapa de execução, reforçando a segurança e previsibilidade do sistema.

Acima do compilador, encontra-se a camada de execução, responsável por interpretar o código JavaScript gerado e coordenar a execução das sessões terapêuticas. Essa camada gerencia o ciclo de vida da aplicação, incluindo inicialização da sessão, execução de exercícios, controle de estados (iniciar, pausar, retomar e finalizar) e registro de eventos. O monitoramento de progresso e a coleta de dados de execução são integrados à interface da IDE, permitindo acompanhamento em tempo real ou em modo simulado.

A integração com dispositivos sensoriais, como a luva instrumentada, ocorre por meio dessa mesma camada de execução. O sistema foi projetado para operar tanto com hardware real quanto em modo de simulação, garantindo que testes, validações e demonstrações possam ser realizadas mesmo na ausência do dispositivo físico. Leituras de sensores são tratadas de forma padronizada, possibilitando que exercícios, minigames e aplicações completas utilizem as mesmas interfaces de dados, independentemente da origem da informação. Essa abordagem assegura consistência entre desenvolvimento, teste e uso clínico, além de facilitar futuras expansões para novos dispositivos ou sensores.

Em conjunto, essa arquitetura estabelece uma base sólida para a IDE final, promovendo a integração contínua entre interface, compilador e execução, ao mesmo tempo em que mantém isolamento entre camadas e clareza de responsabilidades. O resultado é um sistema coerente, auditável e alinhado aos objetivos do projeto, capaz de demonstrar, de forma prática e confiável, a aplicação da linguagem TOYA em um contexto real de reabilitação.

<div align="center">
<sub>Figura 3 – Arquitetura geral da solução e integração entre módulos</sub>

![Arquitetura da solução](/artefatos/assets/ide_versao_final/arquitetura_geral.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>


## Parte A – Experiência do Terapeuta (Usabilidade e Acessibilidade)

### 3. Correções e Melhorias Implementadas (Sprint 4 → Versão Final)

Esta seção apresenta as principais correções e melhorias implementadas na IDE ao longo da transição da Sprint 4 para a versão final, com foco direto na experiência do terapeuta e na acessibilidade da plataforma. As alterações descritas a seguir foram fundamentadas nos resultados dos testes de usabilidade, nos feedbacks de docentes e profissionais da saúde, e na necessidade de consolidar a IDE como um ambiente estável, claro e adequado ao uso clínico.

As melhorias priorizaram a fluidez dos fluxos de interação, a redução da carga cognitiva, a clareza das mensagens e a adequação da interface a diferentes perfis de usuários, respeitando princípios de acessibilidade e boas práticas de usabilidade. Dessa forma, esta parte evidencia o fechamento de um ciclo de melhoria contínua, demonstrando como os problemas identificados nas sprints anteriores foram tratados e incorporados à versão final do sistema.

#### **3.1. Correções de Usabilidade**

As correções de usabilidade implementadas na transição da Sprint 4 para a versão final da IDE tiveram como foco principal a redução da carga cognitiva do terapeuta e a melhoria da fluidez nos fluxos clínicos mais recorrentes. As alterações realizadas partiram diretamente das evidências coletadas nos testes de usabilidade e dos feedbacks docentes, priorizando ajustes que impactassem positivamente a clareza das ações, a navegabilidade e a previsibilidade da interface.

Um dos principais avanços foi a simplificação do fluxo de criação de exercícios. A tela de Programação de Exercícios foi reorganizada para tornar mais evidente a sequência lógica de ações esperadas do usuário: seleção do paciente, escolha do modo de criação (Blocos ou Código), configuração dos parâmetros e salvamento da programação. Elementos redundantes foram removidos ou reagrupados, e textos de apoio passaram a orientar o terapeuta sobre o próximo passo esperado, reduzindo hesitações observadas nas versões anteriores.

<div align="center">
<sub>Figura 4 – Tela de Programação de Exercícios com fluxo simplificado</sub>

![Programação de exercícios](/artefatos/assets/ide_versao_final/programacao_exercicios.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>

Outro ponto central foi a separação explícita entre a interface do terapeuta e a interface técnica. A introdução do Código Runner como um módulo independente permitiu isolar funcionalidades avançadas — como visualização de tokens, árvore sintática e tabela de símbolos — do ambiente clínico principal. Com isso, o terapeuta permanece exposto apenas às informações necessárias para a condução da sessão, enquanto desenvolvedores e usuários avançados dispõem de um espaço próprio para testes e depuração, evitando sobrecarga informacional e confusão conceitual.

<div align="center">
<sub>Figura 5 – Código Runner como ambiente técnico separado da interface clínica</sub>

![Código Runner](/artefatos/assets/ide_versao_final/codigo_runner.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>

Também foi realizada uma redução deliberada de telas sobrecarregadas, por meio da reorganização visual dos componentes e da priorização de informações essenciais. Painéis excessivamente densos foram simplificados, e o uso de estados vazios, mensagens orientativas e agrupamento de ações contribuiu para uma leitura mais clara das telas, especialmente durante a execução de sessões e configuração de exercícios.

Por fim, o Dashboard passou a exercer um papel mais ativo como ponto de entrada da plataforma, oferecendo acesso rápido às funcionalidades principais. Atalhos visuais para gerenciamento de pacientes, visualização de sessões e criação de novas programações foram destacados, permitindo que o terapeuta alcance as tarefas mais frequentes com menos cliques e menor tempo de navegação. Essa reorganização fortalece o caráter operacional da IDE, alinhando a interface ao ritmo e às necessidades do cotidiano clínico.

<div align="center">
<sub>Figura 6 – Dashboard da IDE com acesso rápido às principais funcionalidades</sub>

![Dashboard da IDE](/artefatos/assets/ide_versao_final/dashboard.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>

#### **3.2. Clareza de Mensagens e Feedbacks**

A versão final da IDE incorporou melhorias significativas na forma como mensagens, alertas e feedbacks são apresentados ao usuário, com o objetivo de tornar o comportamento do sistema mais previsível e compreensível para o terapeuta, independentemente de seu nível de familiaridade técnica. As mudanças implementadas buscaram eliminar ambiguidades observadas nas sprints anteriores, especialmente em situações de erro, validação ou transição de estados durante a execução das sessões.

As **mensagens de erro** passaram a ser formuladas em linguagem direta e contextualizada, evitando termos técnicos desnecessários. Em casos como falha de conexão com a luva sensorizada, erro de compilação ou inconsistência de dados, a IDE informa claramente o que ocorreu, por que a ação não pôde ser concluída e quais passos o usuário pode tomar para prosseguir. Essa abordagem reduz frustrações e evita que o terapeuta precise interpretar mensagens técnicas oriundas do compilador ou da camada de execução.

Além disso, foram implementados **feedbacks visuais explícitos de sucesso**, principalmente nas etapas de validação e compilação dos exercícios. Ao concluir a compilação sem erros, o sistema sinaliza visualmente o estado de sucesso, reforçando ao usuário que o exercício está pronto para ser salvo ou executado. Esse retorno imediato contribui para maior confiança no uso da plataforma e diminui tentativas repetidas de ações já concluídas corretamente.

A IDE também passou a apresentar uma **indicação clara e consistente dos estados do sistema**, especialmente durante a execução de sessões terapêuticas. Estados como *Compilado*, *Em execução*, *Pausado* e *Finalizado* são comunicados por meio de combinações de texto, cor e iconografia, permitindo que o terapeuta compreenda rapidamente em que fase a aplicação se encontra. Essa sinalização é fundamental para evitar dúvidas sobre quando iniciar, pausar ou encerrar uma sessão, problema recorrente identificado nos testes de usabilidade da Sprint 4.

<div align="center">
<sub>Figura X – Feedback visual de compilação e estados do sistema</sub>

![Feedback de compilação e execução](/artefatos/assets/ide_versao_final/feedback_execucao.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

> Tela de compilação bem-sucedida, execução em andamento ou mensagem clara de erro (ex.: luva desconectada).

#### **3.3. Acessibilidade (WCAG 2.1)**

As melhorias de acessibilidade implementadas na versão final da IDE reforçam o compromisso do projeto com uma experiência inclusiva, alinhada aos princípios das diretrizes WCAG 2.1. O foco principal foi garantir que a plataforma pudesse ser utilizada de forma confortável e compreensível por terapeutas com diferentes perfis, limitações visuais ou preferências de interação, sem exigir conhecimento técnico prévio.

O **uso consistente de cores e contraste** foi priorizado em todas as telas da IDE, assegurando boa distinção entre elementos interativos, estados do sistema e informações de apoio. Ajustes finos foram realizados para manter coerência visual entre modos normais e modos de alto contraste, evitando inconsistências que pudessem confundir o usuário. A paleta adotada privilegia legibilidade e reforça a hierarquia das ações disponíveis em cada contexto.

A **tipografia** foi revisada para garantir leitura confortável, com tamanhos adequados, espaçamentos consistentes e boa distinção entre títulos, textos explicativos e rótulos de botões. Elementos clicáveis passaram a apresentar **rótulos claros e descritivos**, reduzindo ambiguidades e melhorando a compreensão imediata da ação associada a cada componente da interface.

No que diz respeito à interação, a IDE mantém uma **navegação simples e direta**, baseada em clique ou toque, sem exigir combinações complexas de comandos ou ações técnicas. Fluxos críticos foram pensados para funcionar de maneira sequencial e guiada, minimizando erros e facilitando o aprendizado progressivo da plataforma. Importante destacar que os resultados apresentados ao terapeuta — como status da sessão, desempenho do paciente ou validação de exercícios — são sempre exibidos de forma interpretável, sem a necessidade de compreender conceitos de programação ou compilação.

<div align="center">
<sub>Figura Y – Recursos de acessibilidade: alto contraste e tipografia ampliada</sub>

![Recursos de acessibilidade](/artefatos/assets/ide_versao_final/acessibilidade.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

> Tela da IDE com modo de alto contraste ativado, aumento de fonte ou destaque de botões com rótulos claros.

### **4. Manual do Terapeuta**

O Manual do Terapeuta foi revisado e atualizado para refletir a versão final da IDE, incorporando as correções de usabilidade, os refinamentos de acessibilidade e as novas funcionalidades introduzidas ao longo desta sprint. Esse artefato tem como objetivo orientar profissionais da saúde no uso cotidiano da plataforma, apresentando os fluxos clínicos de forma clara, sequencial e independente de conhecimentos técnicos prévios.

O documento está disponível no diretório:

```
/artefatos/documentacao-usuario.md
```

O manual descreve de maneira detalhada e acessível os principais fluxos de interação do terapeuta com a IDE, incluindo o acesso inicial à plataforma, a criação e o gerenciamento de pacientes, a montagem de programações terapêuticas por meio de blocos visuais, a execução e o acompanhamento das sessões de terapia e o uso dos minigames terapêuticos como ferramentas complementares de estímulo motor e engajamento. Além disso, o material orienta o profissional na interpretação dos resultados gerados durante as sessões, apresentando indicadores de desempenho e feedbacks de forma compreensível e alinhada à prática clínica.

Dessa forma, o Manual do Terapeuta atua como um suporte importante para a adoção da plataforma, garantindo que a IDE possa ser utilizada de forma autônoma, segura e consistente no contexto clínico, ao mesmo tempo em que consolida a separação entre o uso terapêutico da ferramenta e seus aspectos técnicos internos.

## Parte B – Execução Técnica e Integração Completa

### 5. Execução Completa de Aplicações

Esta seção apresenta a validação prática da IDE por meio da execução completa de aplicações desenvolvidas na linguagem TOYA, demonstrando a integração efetiva entre interface, compilador, camada de execução e dispositivos sensoriais. O objetivo desta etapa é evidenciar que a IDE não apenas compila corretamente os programas, mas também é capaz de executá-los de forma estável, reproduzível e alinhada ao uso terapêutico real.

As aplicações demonstradas foram escolhidas por explorarem diferentes aspectos da linguagem e do sistema, incluindo leitura de sensores, controle de fluxo, lógica condicional e repetição. Em todos os casos, o fluxo completo é respeitado: o código é escrito ou carregado na IDE, processado pelo compilador (análises léxica, sintática e semântica), transpilado para JavaScript e, por fim, executado na camada de execução, com integração direta aos dispositivos sensoriais ou à simulação controlada.

A demonstração dessas aplicações foi registrada em vídeo, priorizando a clareza do uso prático da IDE e a visualização do comportamento do sistema durante a execução das sessões, conforme as orientações da entrega final.

5.1. Aplicações Demonstradas

Para a validação da execução completa do sistema, foram demonstradas duas aplicações distintas, ambas desenvolvidas em TOYA e executadas integralmente pela IDE.

A Aplicação 1 consiste em um exercício focado em treino de força e coordenação motora, utilizando leituras contínuas de sensores. Nesse cenário, o código TOYA define parâmetros de repetição, tempo e intensidade, além de comandos de leitura dos dispositivos. A aplicação percorre todo o pipeline do compilador, gerando tokens, árvore sintática e tabela de símbolos, antes de ser convertida automaticamente em código JavaScript. Durante a execução, a IDE controla o início e o término da sessão, monitora os dados do sensor em tempo real (ou por simulação) e apresenta feedback visual contínuo ao terapeuta.

A Aplicação 2 explora estruturas mais complexas da linguagem, como lógica condicional e laços de repetição, associadas à leitura de sensores. O programa utiliza comandos de decisão para alterar o comportamento da execução conforme os valores capturados, demonstrando a capacidade da linguagem TOYA de expressar regras terapêuticas dinâmicas. Assim como na primeira aplicação, todo o processo de análise léxica, sintática e semântica é realizado antes da geração automática do código JavaScript, garantindo que apenas programas semanticamente válidos sejam executados. A execução evidencia a interação entre lógica de controle e dados sensoriais, validando a robustez do sistema.

Em ambas as aplicações, a IDE demonstra de forma integrada:

- a escrita e validação do código TOYA;

- a execução do pipeline completo do compilador;

- a geração automática de código JavaScript intermediário;

- a execução controlada da aplicação com integração aos sensores ou ao modo de simulação.

A gravação em vídeo dessas execuções está disponível no [**Vídeo Versão Final da IDE**](https://youtu.be/T36iQX24BMo)



O vídeo apresenta o fluxo completo de uso da IDE, com narração explicativa e foco na experiência prática, servindo como evidência da estabilidade e da integração técnica do sistema na versão final.

### 6. Código Runner (Ambiente Técnico para Programadores)

A versão final da IDE introduz o Código Runner como um ambiente técnico especializado, projetado para apoiar desenvolvedores, pesquisadores e usuários avançados no teste, validação e depuração de aplicações escritas na linguagem TOYA. Diferentemente das interfaces clínicas da plataforma, o Código Runner não tem como objetivo a condução direta de sessões terapêuticas, mas sim a exposição controlada dos mecanismos internos do compilador e da camada de execução.

Essa separação explícita entre ambiente clínico e ambiente técnico reforça a robustez da arquitetura do sistema, pois permite que a complexidade inerente ao processo de compilação seja acessada apenas quando necessário, sem comprometer a simplicidade e a clareza exigidas pela prática terapêutica. Dessa forma, o Código Runner atua como uma ferramenta fundamental para validação formal da linguagem, testes automatizados, reprodução de cenários e evolução futura da IDE.

#### 6.1. Objetivo do Código Runner

O principal objetivo do Código Runner é oferecer um espaço dedicado à inspeção detalhada do pipeline de compilação da linguagem TOYA, possibilitando a análise explícita de cada etapa do processo — desde a escrita do código até sua execução integrada com sensores. Por meio dessa interface, desenvolvedores podem compreender, validar e depurar o comportamento do compilador sem interferir nos fluxos clínicos utilizados pelos terapeutas.

Além de apoiar o desenvolvimento da linguagem, o Código Runner também desempenha um papel importante no contexto acadêmico do projeto, pois permite demonstrar de forma transparente e auditável a execução das análises léxica, sintática e semântica, bem como a geração automática de código JavaScript. Essa transparência contribui para a reprodutibilidade dos experimentos, a verificação de corretude dos programas e a documentação técnica do sistema como um todo.

#### 6.2. Funcionalidades Disponíveis

O Código Runner disponibiliza um conjunto de funcionalidades técnicas que permitem acompanhar detalhadamente o comportamento de uma aplicação TOYA ao longo de todo o seu ciclo de vida. O ambiente inclui um editor de código TOYA, no qual o usuário pode escrever, editar ou carregar programas completos de forma manual, sem dependência de interfaces visuais ou geração automática por IA.

A compilação pode ser acionada manualmente, permitindo que o desenvolvedor observe explicitamente os resultados de cada etapa do compilador. Após a compilação, o sistema exibe os tokens gerados pela análise léxica, a árvore sintática abstrata (AST) construída na análise sintática e a tabela de símbolos produzida durante a validação semântica. Esses artefatos são apresentados de forma estruturada, facilitando a identificação de erros, inconsistências ou comportamentos inesperados da linguagem.

O ambiente também permite a execução passo a passo das aplicações, possibilitando acompanhar a evolução do programa durante a execução e observar como decisões lógicas, laços de repetição e leituras de sensores afetam o fluxo da sessão. Durante essa execução, o Código Runner oferece monitoramento dos sensores, seja por meio de hardware real ou por simulação controlada, garantindo consistência com o comportamento observado na interface clínica.

Complementarmente, o sistema disponibiliza um console de saída, no qual são exibidas mensagens, valores e eventos gerados durante a execução, bem como um log de eventos que registra ações relevantes do compilador e da camada de execução. Esses registros permitem auditoria, depuração e análise posterior, reforçando o caráter técnico e reprodutível do ambiente.

Em conjunto, essas funcionalidades consolidam o Código Runner como uma ferramenta essencial para o desenvolvimento, validação e manutenção da linguagem TOYA e da IDE, assegurando que o sistema final não apenas funcione corretamente do ponto de vista clínico, mas também seja tecnicamente sólido, transparente e extensível.

<div align="center">
<sub>Figura X – Código Runner da IDE com visualização dos artefatos do compilador</sub>

![Código Runner com tokens, AST e tabela de símbolos](/artefatos/assets/ide_versao_final/codigo_runner.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>
</div>


#### **6.3. Importância para Validação do Compilador**

O Código Runner auxilia na validação técnica do compilador da linguagem TOYA, ao oferecer um ambiente controlado no qual é possível observar e analisar explicitamente cada etapa do pipeline de compilação. Ao permitir a execução isolada de aplicações e o acesso direto aos artefatos gerados, o módulo facilita significativamente os processos de teste e depuração, tornando mais simples a identificação de erros léxicos, sintáticos ou semânticos durante o desenvolvimento da linguagem.

A possibilidade de visualizar tokens, árvore sintática abstrata e tabela de símbolos garante transparência total do funcionamento interno do compilador, permitindo que desenvolvedores acompanhem como o código fonte é interpretado, validado e transformado ao longo das diferentes fases. Essa transparência é essencial tanto para fins acadêmicos quanto para a confiabilidade do sistema, pois assegura que o comportamento observado na execução seja consistente com as regras formais definidas pela linguagem.

Além disso, o Código Runner permite a validação semântica explícita das regras da linguagem TOYA, possibilitando verificar, de forma prática, o correto tratamento de tipos, escopos, estruturas de controle e funções nativas. Ao isolar essas verificações em um ambiente técnico, evita-se que inconsistências ou erros de linguagem impactem diretamente o uso clínico da plataforma, reforçando a separação entre desenvolvimento e aplicação terapêutica.

Por fim, o Código Runner se estabelece como uma ferramenta estratégica de apoio ao desenvolvimento e à manutenção futura da IDE. Sua existência facilita a evolução incremental da linguagem, a introdução de novos comandos e a correção de comportamentos inesperados, ao mesmo tempo em que contribui para a reprodutibilidade dos testes e para a documentação técnica do sistema. Dessa forma, o módulo fortalece a sustentabilidade técnica do projeto a longo prazo.

### **7. Estabilidade e Integração Final**

A versão final da IDE foi submetida a um processo de consolidação técnica com foco na estabilidade e na integração completa entre seus módulos principais. Essa etapa teve como objetivo assegurar que a comunicação entre a interface da IDE, o compilador da linguagem TOYA e a camada de execução ocorra de forma contínua, previsível e livre de falhas críticas durante o uso da plataforma.

A integração entre a IDE e o compilador foi validada por meio da execução repetida de aplicações completas, garantindo que requisições de compilação sejam tratadas corretamente e que as respostas retornadas — incluindo tokens, AST, tabela de símbolos, código gerado e mensagens de erro — sejam processadas de forma consistente pela interface. Esse fluxo integrado assegura que qualquer exercício criado ou modificado passe obrigatoriamente pelo pipeline formal de validação antes de sua execução.

Durante a execução das aplicações, o sistema demonstrou execução contínua e estável, sem interrupções críticas que comprometessem o andamento das sessões terapêuticas. Mecanismos de tratamento de erros e entradas inválidas foram implementados para lidar com situações como código malformado, falhas de compilação ou inconsistências nos dados, garantindo que o usuário receba feedback claro e que o sistema mantenha um estado seguro.

A camada de execução também foi projetada para suportar simulação de sensores quando o hardware físico não está disponível. Esse recurso permite testar, validar e demonstrar o funcionamento da IDE mesmo em ambientes sem acesso à luva sensorizada, assegurando reprodutibilidade, continuidade de desenvolvimento e validação funcional da plataforma. Quando o hardware está conectado, o sistema alterna automaticamente para leituras reais, mantendo o mesmo fluxo de execução.

Todo o processo de execução, integração e testes foi devidamente documentado no artefato técnico:

```
/artefatos/documentacao-ide.md
```

Esse documento descreve os procedimentos adotados, os cenários testados e as evidências de funcionamento estável da IDE, consolidando esta sprint como o fechamento técnico do projeto e validando a integração entre compilador, interface e dispositivos sensoriais na versão final do sistema.

### **8. Controle de Versões e Changelog**

O histórico de evolução da IDE foi sistematicamente registrado ao longo do projeto por meio de um arquivo de controle de versões, garantindo rastreabilidade das decisões técnicas, correções implementadas e refinamentos realizados a cada sprint. Esse registro permite acompanhar de forma clara a maturação da plataforma desde suas versões iniciais até a consolidação da versão final apresentada nesta entrega.

O arquivo de changelog está disponível no diretório:

```
/artefatos/changelog.md
```

Nesse documento, estão descritas as principais alterações realizadas entre as versões, com destaque para a correção de bugs identificados nos testes de usabilidade, os refinamentos de interface e experiência do usuário, a evolução dos fluxos clínicos e a estabilização da integração entre os módulos do sistema. Também são registradas a inclusão do Código Runner como ambiente técnico dedicado e os ajustes finais de integração entre IDE, compilador e camada de execução.

A manutenção contínua do changelog reforça a organização do projeto e evidencia um processo estruturado de desenvolvimento, permitindo que futuras evoluções da IDE sejam realizadas de forma incremental, documentada e auditável.

## **9. Considerações Finais**

A versão final da IDE da linguagem TOYA consolida o projeto Rehab Sense como um ecossistema integrado que conecta, de forma consistente, a definição formal de uma linguagem específica de domínio, seu compilador e uma aplicação real voltada à prática clínica. Ao longo desta sprint, foi possível validar não apenas a corretude técnica do pipeline de compilação, mas também sua aplicação prática em um contexto de reabilitação, por meio da execução de exercícios terapêuticos mediados por dispositivos sensoriais.

Os resultados obtidos demonstram a viabilidade técnica da solução, evidenciada pela integração estável entre interface, compilador e camada de execução, bem como a usabilidade clínica da IDE, validada por testes com profissionais da área da saúde e pela incorporação sistemática de seus feedbacks. A separação clara entre ambiente clínico e ambiente técnico, aliada à introdução do Código Runner, reforça o caráter extensível e sustentável da plataforma, permitindo sua evolução contínua sem comprometer a experiência do terapeuta.

Dessa forma, a IDE final apresentada nesta entrega constitui uma evidência concreta de integração entre linguagem, compilador e aplicação real, atendendo aos objetivos propostos desde as sprints iniciais do projeto. Este fechamento técnico e funcional serve como base direta para a Sprint 5.