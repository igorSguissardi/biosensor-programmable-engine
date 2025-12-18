# **Manual do Terapeuta – Plataforma Rehab Sense**

[**Vídeo Versão Final da IDE**](https://youtu.be/T36iQX24BMo)

## **1. Introdução**

O Rehab Sense é uma plataforma digital desenvolvida para apoiar o trabalho do terapeuta no planejamento, na execução e no registro de sessões terapêuticas. Seu objetivo principal é facilitar a organização das atividades clínicas, oferecendo um ambiente estruturado, visual e intuitivo para criação de exercícios, acompanhamento de pacientes e registro das sessões realizadas.

Na prática clínica, a ferramenta permite que o terapeuta organize suas intervenções de forma mais clara e consistente, reduzindo o retrabalho, evitando registros dispersos e apoiando a tomada de decisão durante o atendimento. A plataforma pode ser utilizada tanto em tempo real, durante a sessão com o paciente, quanto após o atendimento, para registro e revisão das atividades realizadas.

O Rehab Sense também pode ser integrado a dispositivos sensoriais, como a luva instrumentada, quando disponíveis. Essa integração permite enriquecer a execução dos exercícios, oferecendo feedback visual e acompanhamento mais detalhado dos movimentos realizados pelo paciente. Caso o dispositivo não esteja disponível, a plataforma continua funcionando normalmente em modo de simulação, garantindo flexibilidade de uso.

É importante ressaltar que o Rehab Sense não substitui o julgamento clínico do profissional. A plataforma atua exclusivamente como uma ferramenta de apoio, auxiliando na organização, no registro e na execução das sessões. Todas as decisões relacionadas à conduta terapêutica, escolha de exercícios e interpretação dos resultados permanecem sob responsabilidade do terapeuta.

Este manual foi elaborado para orientar o uso da plataforma no dia a dia, apresentando os principais fluxos de forma simples, direta e sem termos técnicos. Não é necessário conhecimento prévio em programação ou tecnologia para utilizar o sistema.

<div align="center">
<sub>Figura 1 – Visão geral da plataforma Rehab Sense</sub>

![Visão geral da plataforma](/artefatos/assets/manual_terapeuta/visao_geral_plataforma.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

## **2. Instalação e Acesso**

Esta seção explica como instalar e acessar a plataforma Rehab Sense. A IDE foi desenvolvida como um aplicativo desktop, permitindo seu uso local no computador do terapeuta, sem necessidade de acesso via navegador.

### **2.1 Requisitos Mínimos**

Para utilizar a plataforma, o terapeuta precisa de:

* Computador ou notebook
* Sistema operacional compatível com o aplicativo (Windows, macOS ou Linux)

A plataforma funciona localmente no computador da clínica. A conexão com a internet não é obrigatória para o uso diário da ferramenta, criação de sessões ou execução dos exercícios.

A internet é utilizada apenas em cenários específicos, como:
* Primeiro acesso e autenticação (quando aplicável)
* Atualizações do sistema
* Uso opcional de recursos de apoio, como agentes de IA, quando configurados


<div align="center">
<sub>Figura 2 – Aplicativo Rehab Sense executando em ambiente desktop</sub>

![Aplicativo desktop](/artefatos/assets/manual_terapeuta/app_desktop.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **2.2 Instalação do Aplicativo**

O Rehab Sense é distribuído como um aplicativo desktop. O passo a passo completo de instalação e execução do sistema está documentado no arquivo README do projeto, disponível em:

**[README – Instruções de Instalação e Execução](../README.md)**

De forma resumida, o processo consiste em:

1. Fazer o download do projeto conforme indicado no README.
2. Seguir as instruções específicas para o sistema operacional utilizado.
3. Executar o aplicativo localmente no computador da clínica.

Não é necessário instalar dependências externas manualmente nem realizar configurações técnicas avançadas. Todo o sistema foi projetado para rodar localmente, de forma simples e segura.

### **2.3 Acesso à Plataforma**

Após a instalação:

1. Abra o aplicativo Rehab Sense.
2. Utilize suas credenciais para realizar o login ou crie uma conta, caso seja o primeiro acesso.
3. Após o login, o sistema direciona automaticamente para a tela inicial da plataforma.

A partir desse momento, o terapeuta já pode acessar pacientes, criar sessões e utilizar todas as funcionalidades disponíveis na IDE.

<div align="center">
<sub>Figura 3 – Tela inicial do aplicativo após login</sub>

![Tela inicial do aplicativo](/artefatos/assets/manual_terapeuta/tela_inicial.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

## **3. Primeiros Passos**

Esta seção apresenta os conceitos básicos necessários para iniciar o uso do Rehab Sense e orienta o terapeuta nos primeiros passos dentro da plataforma. O objetivo é permitir uma familiarização rápida com o sistema, antes de sua utilização em atendimentos reais.

### **3.1 Conceitos Importantes**

A plataforma utiliza alguns conceitos simples para organizar o trabalho clínico e estruturar as sessões terapêuticas.

* **Linguagem (em termos práticos):**
A “linguagem” da plataforma pode ser entendida apenas como uma forma organizada de descrever exercícios e sessões. Ela garante que as atividades sejam registradas de maneira clara e padronizada, facilitando a execução e o acompanhamento dos atendimentos.

> O terapeuta não precisa saber programar para utilizá-la, pois a maior parte das interações ocorre por meio de interfaces visuais e blocos prontos.

* **Script de Sessão:**
  O script de sessão corresponde ao conjunto de exercícios, atividades e orientações que compõem uma sessão terapêutica. Ele organiza a sequência das ações que serão realizadas, ajudando o terapeuta a manter um fluxo lógico durante o atendimento e a registrar de forma estruturada o que foi aplicado ao paciente.

<div align="center">
<sub>Figura 4 – Exemplo de estrutura de um script de sessão na plataforma</sub>

![Script de sessão](/artefatos/assets/manual_terapeuta/script_sessao.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **3.2 Tutorial Rápido**

Para ajudar na familiarização com a plataforma, recomenda-se seguir o passo a passo abaixo utilizando um paciente fictício. Esse procedimento permite explorar as principais funcionalidades sem impacto em dados reais.

1. **Criar um paciente fictício**
   Acesse a área de pacientes e crie um novo registro apenas para teste, preenchendo os campos básicos solicitados.

2. **Criar uma primeira sessão**
   Com o paciente criado, agende uma nova sessão terapêutica associada a esse paciente, e depois programe um plano terapêutico para esse paciente.

3. **Adicionar exercícios ou atividades**
   Utilize os blocos disponíveis ou modelos prontos para adicionar exercícios à sessão, ajustando os parâmetros conforme necessário.

4. **Salvar e revisar a sessão**
   Antes de executar, salve a sessão e revise as informações registradas para garantir que tudo esteja correto.

Esse fluxo inicial ajuda o terapeuta a compreender a lógica da plataforma e a se sentir mais seguro antes de utilizá-la em atendimentos reais.

<div align="center">
<sub>Figura 5 – Criação de um paciente fictício e primeira sessão</sub>

![Criação de paciente e sessão](/artefatos/assets/manual_terapeuta/criacao_paciente_sessao.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

## **4. Uso no Dia a Dia (Tempo de Execução)**

O Rehab Sense foi projetado para apoiar o terapeuta tanto durante a sessão terapêutica, em tempo real, quanto após o atendimento, para registro e revisão das atividades realizadas. Essa flexibilidade permite que o profissional utilize a plataforma de acordo com sua rotina clínica e preferência de trabalho.

### **4.1 Registro de Sessões**

Para registrar uma sessão terapêutica, o terapeuta pode criar uma nova sessão associada a um paciente já cadastrado. Durante esse processo, é possível preencher os principais campos da sessão, como data, observações clínicas e atividades realizadas.

A plataforma permite adicionar exercícios à sessão por meio de blocos prontos ou templates, quando disponíveis. Esses blocos facilitam a criação das atividades, evitando a necessidade de repetir configurações comuns e tornando o processo mais rápido e organizado. Caso necessário, os exercícios podem ser ajustados de acordo com as necessidades específicas do paciente.

O registro pode ser feito tanto no momento da execução da sessão quanto logo após o atendimento, garantindo que as informações fiquem documentadas de forma clara e consistente.

<div align="center">
<sub>Figura 6 – Registro de uma nova sessão terapêutica</sub>

![Registro de sessão](/artefatos/assets/manual_terapeuta/registro_sessao.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>


### **4.2 Histórico do Paciente**

A plataforma mantém um histórico organizado das sessões realizadas para cada paciente. Esse histórico permite ao terapeuta acessar atendimentos anteriores de forma rápida e clara, facilitando o acompanhamento da evolução ao longo do tratamento.

Por meio do histórico, é possível revisar sessões passadas, comparar atividades aplicadas em diferentes momentos e consultar observações registradas anteriormente. Essa visualização contínua contribui para uma tomada de decisão mais informada e para a construção de um acompanhamento terapêutico consistente.

<div align="center">
<sub>Figura 8 – Histórico de sessões do paciente</sub>

![Histórico do paciente](/artefatos/assets/manual_terapeuta/historico_paciente.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

## **4.3 Conexão e Configuração do Dispositivo Sensorial (Luva)**

Antes de iniciar uma sessão terapêutica que utilize sensores, é necessário garantir que a luva sensorial esteja corretamente conectada e funcionando. Este processo foi definido a partir dos testes de usabilidade realizados com terapeutas e segue um fluxo simples, guiado pela própria plataforma.

### **Passo a passo para configurar a luva**

1. **Acessar a área de configurações da luva**
   No painel lateral da plataforma, acesse a opção *Configurações da Luva*. Essa tela é dedicada exclusivamente à conexão e ao teste do dispositivo.

2. **Garantir que a luva esteja conectada ao computador**
   Antes de prosseguir, verifique se a luva está fisicamente conectada ao computador, conforme a orientação do dispositivo (por cabo ou conexão sem fio, quando disponível).

3. **Escanear dispositivos disponíveis**
   Na tela de configurações, clique no botão *Escanear Dispositivos*. A plataforma irá buscar automaticamente dispositivos compatíveis conectados ao computador.

4. **Testar a luva e verificar os sensores**
   Após a identificação da luva, o sistema exibirá os dados dos sensores em tempo real. Movimente a mão utilizando a luva e verifique se os valores dos sensores aparecem na tela. Esse teste confirma que o dispositivo está funcionando corretamente.

5. **Confirmar conexão para uso na sessão**
   Com os sensores respondendo corretamente, a luva está pronta para ser utilizada durante a execução da sessão terapêutica.

<div align="center">
<sub>Figura X – Tela de configuração e teste da luva sensorial</sub>

![Configuração da luva](/artefatos/assets/manual_terapeuta/configuracao_luva.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **O que acontece se a luva não estiver conectada**

Caso a luva não esteja conectada ou não seja identificada pelo sistema, a plataforma permite que a sessão seja executada em modo de simulação. Nesse modo, os exercícios podem ser visualizados e testados sem o uso do dispositivo físico, garantindo que o atendimento não precise ser interrompido.

A plataforma sempre indica visualmente se a sessão está sendo executada com a luva conectada ou em modo de simulação, evitando confusão durante o atendimento.


### Dica importante

Recomenda-se realizar a configuração e o teste da luva antes do início da sessão, especialmente em atendimentos agendados. Esse cuidado reduz interrupções durante a terapia e garante que os exercícios possam ser executados conforme planejado.

## **5. Apoio da IA (Vibe Coding) para o Terapeuta**

A plataforma Rehab Sense conta com um agente de inteligência artificial (IA) que atua como apoio direto ao terapeuta na criação das sessões terapêuticas. Esse agente é responsável por gerar automaticamente o código na linguagem da plataforma, estruturando o plano terapêutico completo do paciente de forma organizada e consistente.

A partir das informações fornecidas pelo terapeuta — como objetivo da sessão, perfil do paciente e tipo de intervenção desejada — a IA cria um plano terapêutico detalhado, incluindo exercícios, repetições, duração e ordem das atividades. Todo esse processo ocorre de forma automática, mas sempre sob supervisão do profissional.

### **5.1 Para que serve a IA**

O agente de IA tem como principal função auxiliar na criação estruturada das sessões, transformando descrições simples em um plano terapêutico completo. Entre suas principais contribuições estão:

* Geração automática do código na linguagem da plataforma, sem que o terapeuta precise escrever comandos técnicos.
* Criação do plano terapêutico do paciente, contendo:

  * Exercícios propostos
  * Quantidade de repetições
  * Duração das atividades
  * Sequência lógica da sessão
* Adaptação do plano ao contexto de cada paciente, considerando informações fornecidas pelo terapeuta, como nível funcional, objetivos terapêuticos e tipo de intervenção.
* Organização da sessão em etapas claras, como aquecimento, atividade principal e encerramento, quando aplicável.

Esse recurso reduz o tempo de planejamento e ajuda a manter maior padronização e clareza na estrutura das sessões.

<div align="center">
<sub>Figura 9 – Geração automática de plano terapêutico com apoio da IA</sub>

![Geração de plano terapêutico pela IA](/artefatos/assets/manual_terapeuta/ia_plano_terapeutico.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **5.2 Boas Práticas de Uso**

Mesmo com o apoio da IA, o terapeuta mantém total controle sobre o plano gerado. Por isso, recomenda-se:

* Revisar cuidadosamente o plano terapêutico e os exercícios gerados antes de salvar ou executar a sessão.
* Ajustar repetições, duração ou atividades conforme a necessidade clínica específica do paciente.
* Utilizar a IA como ferramenta de apoio ao planejamento, e não como substituição do raciocínio clínico.
* Evitar inserir informações sensíveis ou dados pessoais excessivos nos textos enviados ao agente de IA, sempre que houver risco.

Essas práticas garantem que a tecnologia seja utilizada de forma responsável e alinhada à prática profissional.

<div align="center">
<sub>Figura 10 – Revisão e edição do plano terapêutico gerado pela IA</sub>

![Revisão do plano terapêutico](/artefatos/assets/manual_terapeuta/ia_revisao_plano.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **5.3 Limitações e Responsabilidade**

Embora a IA seja capaz de gerar automaticamente o código e estruturar o plano terapêutico, ela não toma decisões clínicas e não substitui o terapeuta. Todas as sugestões e planos gerados devem ser avaliados, ajustados e validados pelo profissional antes da execução.

A responsabilidade pela escolha dos exercícios, pela adequação das atividades ao paciente e pela condução da sessão permanece integralmente com o terapeuta. A IA atua exclusivamente como uma ferramenta de apoio à organização, à estruturação e à geração técnica das sessões dentro da plataforma.

### **5.4 Apoio Automático na Correção de Erros de Código**

Além do agente de IA responsável por gerar automaticamente o plano terapêutico e o código da sessão, a plataforma conta com um segundo agente de inteligência artificial voltado ao apoio na correção de erros.

Esse agente entra em ação quando o terapeuta opta por editar manualmente o código gerado pela plataforma e ocorre algum erro que impeça a validação ou execução da sessão. Nesses casos, o sistema identifica que o código apresenta um problema e aciona automaticamente o agente de correção.

O agente analisa o erro identificado, compreende o contexto da sessão e propõe uma correção automática do código, ajustando a estrutura necessária para que a sessão volte a funcionar corretamente. Esse processo acontece de forma assistida, permitindo que o terapeuta visualize a correção sugerida antes de aceitá-la.

O objetivo desse segundo agente é reduzir frustrações e barreiras técnicas, garantindo que ajustes manuais no plano terapêutico não impeçam a continuidade do atendimento. Assim, mesmo sem conhecimento técnico em programação, o terapeuta pode experimentar pequenas alterações com segurança, contando com o suporte automático da plataforma.

<div align="center">
<sub>Figura 11 – Correção automática de erro no código com apoio da IA</sub>

![Correção automática de código pela IA](/artefatos/assets/manual_terapeuta/ia_correcao_codigo.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

> **Observação:** todas as correções propostas pelo agente devem ser revisadas pelo terapeuta antes da execução da sessão.

## **6. Dúvidas Frequentes (FAQ)**

Esta seção reúne algumas dúvidas comuns que podem surgir durante o uso da plataforma no dia a dia clínico. As respostas abaixo ajudam a resolver situações simples sem a necessidade de suporte técnico.

**Não consigo salvar a sessão.**
Verifique se todos os campos obrigatórios foram preenchidos corretamente. A plataforma indica visualmente quais informações ainda precisam ser completadas antes de permitir o salvamento da sessão.

**Recebi uma mensagem de erro. O que devo fazer?**
Leia atentamente a mensagem exibida na tela, pois ela normalmente informa o motivo do problema e orienta sobre o que precisa ser ajustado. Em muitos casos, refazer a ação ou corrigir um campo específico resolve a situação.

**Perdi minha senha. Como posso recuperar o acesso?**
Na tela de login, utilize a opção de recuperação de senha e siga as instruções apresentadas pelo sistema para redefinir suas credenciais.

**Como visualizar sessões ou registros antigos?**
Os registros de sessões podem ser consultados a qualquer momento por meio do histórico do paciente. Basta acessar o perfil do paciente desejado para visualizar atendimentos anteriores de forma organizada.

## **7. Privacidade e Segurança**

A plataforma Rehab Sense foi desenvolvida com foco na segurança, na privacidade e no uso responsável das informações clínicas.

### **7.1 Armazenamento dos Dados**

Todos os dados registrados na plataforma (como pacientes, sessões, exercícios e observações clínicas) são armazenados localmente no computador da clínica onde o sistema está instalado.

Nenhuma informação é enviada automaticamente para a internet, servidores externos ou serviços em nuvem.

Isso significa que:
* Os dados permanecem sob controle direto da clínica.
* Não há dependência de serviços externos para o funcionamento do sistema.
* O uso pode ocorrer mesmo sem conexão com a internet.

### **7.2 Boas Práticas de Uso**

Recomenda-se que o terapeuta:

* Evite inserir informações excessivamente sensíveis quando não forem necessárias.
* Utilize a plataforma de forma ética e responsável, seguindo as mesmas práticas já adotadas no atendimento clínico tradicional.
* Mantenha suas credenciais de acesso em sigilo.
* Garanta que o computador utilizado esteja protegido por senha e acesso restrito.

Essas medidas ajudam a preservar a confidencialidade das informações e o uso seguro da plataforma no contexto clínico.

### **7.3 Cuidados de Uso e Manutenção**

Para garantir o bom funcionamento da plataforma, recomenda-se:

* Utilizar o sistema sempre no mesmo computador da clínica.
* Evitar desligar o computador durante a execução de uma sessão.
* Finalizar corretamente as sessões antes de encerrar o aplicativo.
* Manter backups periódicos dos dados locais, conforme as práticas da clínica.
* Atualizar o sistema apenas seguindo as orientações fornecidas no README.

Esses cuidados ajudam a preservar a integridade dos dados e a estabilidade do sistema.

### **7.4 Sugestões de Atividades Terapêuticas**

A plataforma permite criar diferentes tipos de atividades terapêuticas, como:

* Exercícios de coordenação motora fina.
* Atividades de repetição com controle de tempo.
* Exercícios baseados em força, precisão ou ritmo.
* Sessões estruturadas com aquecimento, atividade principal e encerramento.

Essas atividades podem ser criadas manualmente, reutilizadas de sessões anteriores ou geradas com apoio da IA, sempre respeitando o contexto clínico e os objetivos do paciente.

### **7.5 Resolução de Problemas (Troubleshooting)**

Abaixo estão algumas situações comuns e como resolvê-las:

* **A sessão não inicia:**
  Verifique se existe uma programação associada ao paciente e se a sessão foi corretamente agendada.

* **A luva não aparece conectada:**
  Acesse a área de configurações da luva, clique em *Escanear Dispositivos* e teste novamente.

* **Erro ao validar um exercício:**
  Revise as informações do exercício ou utilize o recurso de correção automática com apoio da IA.

* **O sistema parece não responder:**
  Feche o aplicativo e abra novamente. Como o sistema roda localmente, isso normalmente resolve.

Se o problema persistir, recomenda-se consultar o README ou entrar em contato com a equipe responsável pelo projeto.

## 8. Considerações Finais

O Manual do Terapeuta apresentou de forma clara e acessível os principais fluxos de uso da plataforma Rehab Sense, desde o acesso inicial até a execução e o registro das sessões terapêuticas. O objetivo deste documento foi orientar o profissional no uso cotidiano da ferramenta, sem exigir conhecimentos técnicos ou experiência prévia com tecnologia.

Ao longo do manual, foram descritos os recursos que apoiam o planejamento e a condução das sessões, incluindo a criação de pacientes, a organização de planos terapêuticos, o acompanhamento do histórico clínico e o uso do apoio da inteligência artificial para geração e ajuste das sessões. Esses recursos foram projetados para reduzir a carga operacional do terapeuta e contribuir para uma prática mais organizada e consistente.

Reforça-se que a plataforma atua como uma ferramenta de apoio à prática clínica. Todas as decisões relacionadas à conduta terapêutica, à escolha de exercícios e à interpretação dos resultados permanecem sob responsabilidade do profissional. A tecnologia apresentada neste projeto busca ampliar as possibilidades de organização e acompanhamento, sem substituir o julgamento clínico.

Dessa forma, o Rehab Sense se apresenta como uma solução funcional e acessível para o contexto terapêutico, promovendo a integração entre prática clínica e recursos digitais, sempre com foco na segurança, na usabilidade e na responsabilidade profissional.

---

## 9. Tutorial Guiado de Uso da Plataforma (Passo a Passo Completo)

Esta seção apresenta um roteiro prático de uso do Rehab Sense, organizado como um passo a passo simples, baseado nas tarefas aplicadas nos testes de usabilidade com terapeutas. A ideia é que o terapeuta consiga seguir essa sequência como um “checklist”, desde o cadastro do paciente até a execução da sessão.

### **Passo 1 — Fazer login no sistema**

1. Abra o aplicativo **Rehab Sense** no computador.
2. Informe suas credenciais (e-mail e senha).
3. Clique em **Entrar** para acessar a plataforma.

<div align="center">
<sub>Figura X – Tela de login do Rehab Sense</sub>

![Tela de login](/artefatos/assets/manual_terapeuta/login.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo 2 — Cadastrar um novo paciente**

1. No menu lateral, acesse **Pacientes**.
2. Clique em **Novo Paciente** / **Cadastrar Paciente**.
3. Preencha os campos solicitados (os obrigatórios são indicados na tela).
4. Clique em **Salvar**.
5. Confirme se o paciente aparece na lista.

<div align="center">
<sub>Figura X – Cadastro de paciente</sub>

![Cadastro de paciente](/artefatos/assets/manual_terapeuta/cadastro_paciente.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo 3 — Criar uma programação de exercícios (plano terapêutico)**

1. Ainda em **Pacientes**, selecione o paciente desejado.
2. Clique em **Nova Programação** / **Editar Programação**.
3. Crie uma programação com exercícios em sequência:

   * Escolha o exercício
   * Ajuste parâmetros (tempo, repetições, etc.)
   * Adicione à programação
4. Salve a programação.
5. Verifique se o plano aparece na página do paciente.

<div align="center">
<sub>Figura X – Programação de exercícios</sub>

![Programação de exercícios](/artefatos/assets/manual_terapeuta/programacao_exercicios.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo 4 — Agendar uma sessão**

1. No menu lateral, acesse **Agenda**.
2. Clique em **Agendar Sessão** / **Agendar Consulta**.
3. Preencha:

   * Paciente
   * Data e horário
   * Observações (opcional)
4. Confirme o agendamento.
5. Verifique se a sessão aparece no calendário.

<div align="center">
<sub>Figura X – Agendamento de sessão</sub>

![Agenda](/artefatos/assets/manual_terapeuta/agenda.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo 5 — Conectar e testar a luva antes da sessão**

1. No menu lateral, acesse **Configurações da Luva**.
2. Garanta que a luva esteja conectada ao computador.
3. Clique em **Escanear Dispositivos**.
4. Após detectar a luva, faça um teste rápido:

   * Movimente a mão
   * Verifique se os sensores mostram valores na tela
5. Com os sensores respondendo, a luva está pronta para uso.

<div align="center">
<sub>Figura X – Configuração e teste da luva</sub>

![Configuração da luva](/artefatos/assets/manual_terapeuta/configuracao_luva.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo 6 — Executar a sessão de terapia**

1. Acesse **Agenda**.
2. Selecione a sessão agendada.
3. Clique em **Iniciar Sessão**.
4. Execute os exercícios conforme a programação:

   * Execute o exercício 1
   * Se necessário, use a opção de **pular exercício**
   * Execute o exercício 3
5. Ao final, clique em **Finalizar Sessão**.
6. Escreva observações clínicas (se necessário) e confirme.

<div align="center">
<sub>Figura X – Execução de sessão</sub>

![Execução de sessão](/artefatos/assets/manual_terapeuta/execucao_sessao.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo 7 — Visualizar resultados e histórico**

1. Vá até **Pacientes** e selecione o paciente.
2. Acesse o **Histórico**.
3. Visualize registros e resultados da sessão executada.

<div align="center">
<sub>Figura X – Histórico do paciente</sub>

![Histórico do paciente](/artefatos/assets/manual_terapeuta/historico_paciente.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo opcional — Criar programação via IA (sem precisar escrever código)**

1. Acesse o paciente e clique em **Nova Programação**.
2. Vá para a área de **IA**.
3. Escreva uma descrição simples do objetivo do exercício (ex.: “pinça palmar por 10 segundos, 3 repetições”).
4. Clique em **Gerar com IA**.
5. Revise o plano gerado e clique em **Salvar**.

<div align="center">
<sub>Figura X – Geração de plano terapêutico por IA</sub>

![IA na programação](/artefatos/assets/manual_terapeuta/ia_plano_terapeutico.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

### **Passo opcional — Ativar acessibilidade**

1. No menu lateral, acesse **Acessibilidade**.
2. Ative:

   * **Alto contraste**
   * **Aumento de texto**
   * **Libras** (se disponível)
3. Retorne às telas principais e use normalmente.

<div align="center">
<sub>Figura X – Controles de acessibilidade</sub>

![Acessibilidade](/artefatos/assets/manual_terapeuta/acessibilidade.png)

<sup>Fonte: material produzido pelos autores (2025)</sup>

</div>

