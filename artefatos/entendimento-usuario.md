# Entendimento da Experiência do Usuário

## 1. Introdução

&emsp; O projeto RehabSense é uma ferramenta digital de reabilitação, desenvolvida em parceria com o Departamento de Fisioterapia, Fonoaudiologia e Terapia Ocupacional (FOFITO) da Faculdade de Medicina da Universidade de São Paulo (FMUSP). Seu objetivo é criar uma solução que possibilite a concepção, execução e acompanhamento de exercícios de reabilitação da preensão manual. A plataforma se integra a dispositivos sensoriais (como luvas inteligentes) capazes de registrar, em tempo real, dados de força, movimento e métricas de desempenho dos pacientes.

&emsp; A motivação do projeto está na falta de ferramentas acessíveis que auxiliem profissionais da saúde no acompanhamento objetivo da evolução funcional de seus pacientes. Atualmente, grande parte das terapias depende de métodos manuais e subjetivos, que dificultam a personalização dos exercícios e a obtenção de métricas sobre o progresso. Conforme destacam Santos e Matos (2011), embora a avaliação seja separada da prática ("Medir é quantificar, avaliar é interpretar"), a falta de ferramentas para uma quantificação objetiva compromete a capacidade de validar os resultados do tratamento.

&emsp; Sendo assim, a RehabSense busca resolver esse problema ao criar uma solução interativa que permite ao terapeuta programar atividades específicas (tipo de preensão, força-alvo, repetições), transformando dados subjetivos em métricas quantificáveis.

&emsp; Para garantir que a solução atenda às necessidades reais dos seus usuários, o desenvolvimento da RehabSense foi baseado nos princípios do Design Centrado no Usuário (UCD). O processo de pesquisa focou na compreensão das duas personas centrais da experiência: o terapeuta e o paciente. Para isso, foram utilizadas as seguintes metodologias:

- **Matriz CSD**: Mapeamento das Certezas, Suposições e Dúvidas do projeto para guiar a investigação.

- **Personas**: Definição de perfis detalhados para representar os grupos de usuários.

- **Mapas de Jornada**: Análise da experiência atual dos usuários para identificar dores e oportunidades, e a projeção de como a jornada ideal ocorreria com a implementação da RehabSense.

&emsp; Essa metodologia permitiu compreender o contexto humano e técnico no qual a solução será utilizada, o que auxiliou na elaboração dos wireframes e fluxos de interação apresentados nas seções seguintes deste documento.

## 2. Matriz CSD

&emsp; A matriz CSD é dividida em três tópicos principais: as certezas, dúvidas e suposições (_Certainties_, _Suppositions_ e _Doubts_). A matriz CSD é importante para a equipe ter um panorama geral do projeto, vendo o que eles sabem e o que ainda precisa ser perguntado ao parceiro. Sendo um framework essencial para a fase inicial do projeto. Ajudando muito na usabilidade do projeto (KALEY, 2023).


| Tema                                        | Certezas (C)                                                                                                                                                                                                                                                                  | Suposições (S)                                                                                                                                          | Dúvidas (D)                                                                                                                                                                                            |
| :------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Público-Alvo e Usabilidade**           | C1. O objetivo é criar uma IDE para que Terapeutas Ocupacionais e Fisioterapeutas programem e personalizem atividades de reabilitação motora.<br><br>C2. A validação da usabilidade será feita junto a terapeutas e estagiários da FMUSP.                                     | S1. Assume-se que os terapeutas (público-alvo) possuem o interesse e a disponibilidade necessários para aprender a "programar" e customizar atividades. | D1. Qual será o nível de complexidade da "programação"? Será uma interface visual (ex: drag-and-drop) ou exigirá lógica de script?<br><br>D2. O projeto contempla uma interface para o paciente final? |
| **2. Escopo do Produto e MVP**              | C3. O MVP consiste em um protótipo funcional de um dispositivo físico (hardware) e do software da IDE, com a integração entre eles.<br><br>C4. O projeto deve mapear requisitos funcionais e exercícios considerando os seis padrões de preensão descritos no protocolo SHAP. | S2. Assume-se que o hardware (objetos com sensores, luvas) será um protótipo de baixo custo (ex: impressão 3D, Arduino).                                | *Não houve dúvidas em relação à essa temática*  |                                                                                                                                                                                                     |
| **3. Requisitos Técnicos e Infraestrutura** | C5. A solução de hardware deve utilizar dispositivos sensoriais como sensores de força, movimento e pressão.<br><br>C6. A solução deve garantir tempo de resposta e confiabilidade no feedback durante a reabilitação.                                                        | S3. Assume-se que a infraestrutura de TI dos locais de validação (clínicas da FMUSP/HC) pode ter restrições.                                            |     *Não houve dúvidas em relação à essa temática* |                                                                                                                                                                                                   |
| **4. Dados, Métricas e Privacidade**        | C7. O projeto NÃO contempla o uso de dados pessoais, sensíveis ou clínicos de pacientes reais.<br><br>C8. O projeto DEVE elaborar rotinas de coleta e análise de dados para registro da evolução clínica, visualização de métricas e geração de relatórios.                   | S4. Assume-se que a validação das funcionalidades de "registro da evolução" será feita com dados simulados ou fictícios.                                | D3. Como conciliar a demanda por "registro da evolução clínica" com a restrição de não usar dados pessoais?                                                                                            |

### 2.1. Fundamentação das Certezas

&emsp;As certezas representam informações confirmadas e validadas no escopo do projeto. A seguir, a fundamentação detalhada de cada certeza:

#### C1 - Objetivo da IDE para Terapeutas

&emsp;O documento do projeto estabelece explicitamente como objetivo geral: "Desenvolver uma Interface de Desenvolvimento (IDE) que permita a terapeutas ocupacionais e fisioterapeutas programar e personalizar atividades de reabilitação motora voltadas à função de preensão manual em membros superiores por pacientes com déficit de força muscular e/ou coordenação motora fina, utilizando dispositivos sensoriais como sensores de força, movimento e pressão". Esta certeza está fundamentada no escopo primário do projeto, descrito no TAPI, confirmando que o público-alvo da ferramenta de programação são os profissionais de saúde, não os pacientes.

#### C2 - Validação com a FMUSP

&emsp;O projeto define claramente que haverá "Validar a usabilidade e aplicabilidade clínica da solução junto a terapeutas e estagiários da FMUSP, avaliando a eficácia terapêutica, acessibilidade e personalização das atividades de reabilitação propostas.". Além disso, os resultados esperados incluem "Desenvolvimento e validação mediada por terapeutas ocupacionais e estagiários do grupo de pesquisa em Reabilitação e Tecnologias Assistivas da FMUSP, garantindo a aderência aos protocolos clínicos e às práticas terapêuticas reais". Esta certeza é reforçada pela previsão de interações práticas: "Possibilidade de visita a atendimentos no HC FMUSP Liga da Dor. Em duplas, em horários e dias pré determinados".

#### C3 - Composição do MVP

&emsp;O MVP está definido como "Protótipo de dispositivo para ser utilizado na reabilitação de preensão manual, com vistas a maior independência nas atividades de vida diária, com programação de exercícios feita pelo terapeuta". Os entregáveis especificados são: "Protótipo do dispositivo", "Software com o ambiente de programação do especialista", "Documentação de instalação" e "Guia de instruções para o especialista de saúde". Isso confirma que o MVP exige tanto o hardware físico quanto o software da IDE integrados.

#### C4 - Protocolo SHAP e Padrões de Preensão

&emsp;O documento especifica como objetivo específico: "Mapear requisitos funcionais relacionados à reabilitação da preensão manual, considerando os seis padrões de preensão descritos no protocolo SHAP (Southampton Hand Assessment Procedure) e as necessidades terapêuticas observadas em campo". O protocolo SHAP é um instrumento de avaliação validado internacionalmente que mede a funcionalidade da mão através de seis padrões de preensão: esférica, trípode, poder, lateral, ponta e extensão. O SHAP consiste em 26 tarefas (12 com objetos abstratos e 14 com atividades de vida diária) que avaliam a capacidade de realizar preensões funcionais [Documento do SHAP](https://www.shap.ecs.soton.ac.uk/files/protocol.pdf).

#### C5 e C6 - Requisitos de Hardware e Desempenho

&emsp;O objetivo geral do projeto menciona explicitamente "dispositivos sensoriais como sensores de força, movimento e pressão". Além disso, um objetivo específico determina: "Implementar a comunicação entre o dispositivo sensorial e o computador, utilizando protocolos adequados para captura e transmissão de dados (força, movimento, pressão), garantindo tempo de resposta e confiabilidade no feedback durante a reabilitação". Esses requisitos técnicos são fundamentais para a eficácia terapêutica do dispositivo.​ Um fator importante é que possívelmente, se tratando de um MVP, o sensor de movimento é algo mais complexo de ser implementado, podendo ser substituído por sensores de força e pressão apenas, inicialmente.

#### C7 e C8 - Restrições de Privacidade vs. Necessidade de Métricas

&emsp;A certeza C7 está explicitamente documentada na seção "Restrições - O projeto não contempla": "O projeto não contempla o uso de dados pessoais, sensíveis ou clínicos de pacientes em nenhuma de suas etapas atuais. Não está previsto o acesso a prontuários, histório médico, imagens clínicas, dados biométricos ou registros de atendimentos reais". Essa restrição está alinhada com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).

&emsp;Por outro lado, a certeza C8 é fundamentada em um objetivo específico: "Elaborar rotinas de coleta e análise de dados, possibilitando o registro da evolução clínica dos pacientes, com visualização de métricas de desempenho e geração de relatórios de progresso". Além disso, os benefícios esperados incluem "customização do plano de tratamento e o acompanhamento detalhado dos ganhos obtidos (aumento de força e coordenação)".​ Isso pode ser conflitante com a certeza C7, por isso, mais adiante, na seção de dúvidas, será detalhado como essa questão.

### 2.2. Justificativas das Suposições

&emsp;As suposições são premissas que, embora não possam ser verificadas no momento, são consideradas verdadeiras para o progresso do projeto.

#### S1 - Adesão do Terapeuta à Programação Customizável

&emsp;Esta suposição é estratégica porque toda a proposta de valor do projeto está fundamentada na ideia de que a personalização terapêutica é superior a exercícios pré-definidos. O documento menciona que o terapeuta deve ser capaz de "programar atividades personalizadas, ajustando parâmetros como tipo de preensão, tempo de execução, força aplicada e frequência dos exercícios". No entanto, não há evidências de que os terapeutas tenham sido consultados sobre sua disposição ou capacidade de aprender a programar.

#### S2 - Hardware de Baixo Custo

&emsp;O projeto é descrito como uma "parceria entre o curso de Ciência da Computação do Inteli e a Terapia Ocupacional" da USP, inserido no "Grupo de Pesquisa Interdisciplinar em Reabilitação e Tecnologias Assistivas". O contexto acadêmico indicam que o foco é a prototipagem acessível, não a produção de dispositivos médicos comerciais de alto custo.

#### S3 - Restrições de Infraestrutura de TI

&emsp;Embora o documento do projeto não mencione explicitamente as condições de infraestrutura tecnológica do HC/FMUSP, esta é uma suposição de segurança baseada no contexto de ambientes de saúde pública no Brasil. Hospitais e clínicas públicas frequentemente possuem restrições de TI por motivos de segurança da informação, como redes Wi-Fi isoladas, portas USB bloqueadas para evitar vazamento de dados e restrições a dispositivos Bluetooth.

&emsp;A justificativa para esta suposição é mitigar riscos de viabilidade técnica. É preferível projetar uma arquitetura de comunicação robusta (ex: cabo USB direto, armazenamento local, sincronização offline e suporte a dispositivos móveis) que funcione em cenários de infraestrutura limitada, do que depender de conectividade ideal. Isso influencia diretamente as decisões de arquitetura do sistema, garantindo que a solução seja utilizável nos locais de validação.

#### S4 - Uso de Dados Simulados para Validação

&emsp;A justificativa é que, para cumprir a certeza C8 (criar funcionalidades de "evolução clínica" e "relatórios de progresso"), sem violar a certeza C7 (proibição de uso de dados reais), a única alternativa viável é usar dados fictícios. O documento prevê que "em uma fase posterior, mediante aprovação de comitê de ética (CEP/CONEP) e autorização formal da FMUSP, o projeto poderá evoluir para pesquisas aplicadas [...] com usuários reais". Portanto, assume-se que o parceiro está ciente de que o MVP validará a interface e as funcionalidades, mas não operará em cenário clínico real.

### 2.3. Planos de Ação para as Dúvidas

&emsp;As dúvidas representam incertezas que precisam ser resolvidas através de investigação.

#### D1 e D2 - Complexidade da Interface e Escopo do Portal do Paciente

&emsp;Estas dúvidas são fundamentais para o design da experiência do usuário (UX) e para o escopo funcional do produto. O documento menciona que o terapeuta deve "programar atividades personalizadas" , mas não especifica se isso será feito através de uma interface visual de arrastar-e-soltar (drag-and-drop), blocos de programação visual (estilo Scratch), configuração de parâmetros em formulários, ou scripts de código.

&emsp;Além disso, embora o documento descreva que o projeto visa "promover a funcionalidade e independência nas AVDs (Atividades de Vida Diária)" , não está claro se haverá uma interface para o paciente acompanhar seu progresso ou se toda a visualização será mediada pelo terapeuta.

- Plano de Ação: Realizar sessões de design thinking e prototipação de baixa fidelidade (paper prototypes, wireframes) com os terapeutas e estagiários da FMUSP. O objetivo é co-criar o fluxo de trabalho ideal, validando:

- O nível de complexidade aceitável para a "programação" (interface visual vs. paramétrica vs. script)

- A necessidade ou não de uma interface para o paciente

- Os principais cenários de uso e tarefas críticas

- Estas sessões devem acontecer nas primeiras semanas do projeto, antes de qualquer decisão de arquitetura de software, garantindo que o produto final atenda às necessidades reais dos usuários.

#### D3 - Conciliação entre Métricas Clínicas e Privacidade (LGPD)

&emsp;Esta é a dúvida mais crítica do ponto de vista técnico, ético e legal. O projeto exige funcionalidades de "registro da evolução clínica", "séries temporais" e "relatórios de progresso" , mas proíbe o uso de qualquer dado pessoal real. A LGPD considera "dado pessoal" qualquer informação relacionada a uma pessoa natural identificada ou identificável. Mesmo dados aparentemente anônimos podem ser reidentificados através de técnicas de cruzamento de informações.

&emsp;As questões específicas que precisam ser respondidas são:

- É permitido criar um ID de paciente fictício (ex: "Paciente_001")?

- Quais campos podem ser associados a esse ID (idade fictícia, tipo de lesão simulada, histórico de sessões)?

- Como garantir que esses dados "simulados" sejam realistas o suficiente para validar a funcionalidade, mas claramente fictícios para não violar a LGPD?

Plano de Ação: Durante a próxima Sprint Review, aproveitar a presença do parceiro para retirar essas dúvidas diretamente com eles.

- A estrutura dos perfis fictícios de pacientes (campos permitidos, ranges de valores)

- Os limites para a geração de históricos de evolução

- A forma de rotular claramente esses dados como "simulados" na interface

&emsp;O resultado dessas perguntas será um documento anexo ao projeto que estabeleça as regras para a criação do banco de dados de teste, garantindo que a validação das funcionalidades de "evolução clínica" seja significativa e aderente às práticas terapêuticas reais, sem violar as diretrizes da LGPD e da ética em pesquisa.


## 3. Personas

&emsp; Durante o desenvolvimento do projeto RehabSense, o primeiro passo consistiu na compreensão de quem seriam os principais usuários da solução. Para isso, foram criadas duas personas que representam os perfis que irão utilizar o produto: o paciente, que vivencia o processo de reabilitação, e o terapeuta ocupacional, que conduz e acompanha o tratamento.

&emsp; Sendo assim, as personas foram criadas a partir de análises sobre o contexto de uso, o público-alvo e as necessidades que o projeto busca atender. Elas ajudam a guiar as decisões de design e de funcionalidades, garantindo que o produto final seja realmente útil e significativo para seus usuários.

### 3.1. Marco Ruas – Paciente

<div align="center">

<sup> Figura 1 - Persona do Paciente </sup>
<img src="../assets/entendimento-usuario/persona_paciente.png">
<sub>Fonte: Material produzido pelos autores(2025) </sub>

</div>

&emsp; Marco Ruas é um jovem de 21 anos, estudante de Ciência da Computação e desenvolvedor de software. Ele nasceu em Manaus, mas atualmente mora em São Paulo, onde estuda e trabalha. Marco pertence à classe C, e sua vida mudou aos 15 anos, quando foi diagnosticado com fibromialgia, uma condição que causa dores crônicas e, em alguns momentos, paralisia muscular.

&emsp; Antes do diagnóstico, ele era muito ativo: praticava musculação e lutava artes marciais. Porém, por causa das dores constantes, precisou abandonar essas atividades. Hoje, passa boa parte do tempo sentado, estudando e programando, o que piora seu quadro e gera mais desconforto. Ele sente que as terapias tradicionais não funcionam, pois são genéricas e pouco conectadas com sua rotina. Essa frustração o faz duvidar da eficácia dos tratamentos, e por isso ele evita buscar acompanhamento.

&emsp; Apesar disso, Marco tem um grande desejo de melhorar sua qualidade de vida. Ele quer conseguir trabalhar e estudar sem sentir tanta dor, além de poder voltar a praticar esportes. É uma pessoa disciplinada, curiosa e acostumada com tecnologia, possuindo alto letramento digital. Ele entende bem como funcionam sistemas e valoriza soluções que apresentem dados claros e resultados objetivos.

&emsp; No contexto da RehabSense, Marco representa um paciente teimoso, que não quer participar do tratamento, mas reconhece a necessidade e quer acompanhar seu progresso de forma visual e mensurável. Ele gostaria de ter uma terapia que fizesse sentido para o seu dia a dia, como exercícios que simulassem movimentos reais, por exemplo, o ato de segurar uma caneta para escrever ou digitar no computador.

&emsp; Marco costuma dizer que “terapia não funciona pra mim, e a dor só me fortalece”, frase que mostra tanto sua resistência aos métodos tradicionais quanto sua vontade de superação. A persona de Marco reforça a importância de criar uma solução que seja personalizada, motivadora e conectada à realidade de cada paciente, tornando o processo de reabilitação mais engajador e eficaz.

### 3.2 Sofia Santos – Terapeuta Ocupacional

<div align="center">

<sup> Figura 2 - Persona do Terapeuta </sup>
<img src="../assets/entendimento-usuario/persona_terapeuta.png">
<sub>Fonte: Material produzido pelos autores(2025) </sub>

</div>

&emsp; Sofia Santos tem 35 anos, é terapeuta ocupacional formada em Fisioterapia pela FMUSP e trabalha no Hospital das Clínicas há oito anos. Ela atua no setor público e atende pacientes com diferentes tipos de limitações motoras. Sofia decidiu seguir essa carreira ainda na infância, quando acompanhou o processo de recuperação de seu pai, que teve um AVC e ficou com dificuldades motoras. Desde então, ela tem o objetivo de tornar as terapias mais humanas, acessíveis e menos dolorosas.

&emsp; Sofia é uma profissional experiente, empática e muito dedicada aos pacientes. No entanto, enfrenta desafios diários com a falta de recursos tecnológicos adequados. As ferramentas que tem à disposição são caras, complexas e pouco intuitivas, o que a obriga a trabalhar com métodos manuais, como anotações em fichas e planilhas. Isso torna o acompanhamento mais demorado e menos preciso, o que a faz sentir que poderia fazer mais se tivesse ferramentas melhores.

&emsp; Seu nível de letramento digital é médio. Ela sabe usar computadores e sistemas hospitalares, mas prefere interfaces simples, visuais e com instruções claras. Sofia valoriza soluções que economizem tempo e tornem o processo mais fácil, sem exigir conhecimentos técnicos avançados.

&emsp; Na RehabSense, Sofia representa a profissional que usará o sistema para criar e gerenciar os exercícios de reabilitação. Ela precisa de uma ferramenta que facilite seu trabalho, permita personalizar o tratamento e ofereça relatórios que mostrem a evolução do paciente. Além disso, busca tecnologias que não substituam o cuidado humano, mas que o tornem mais eficiente e direcionado.

&emsp; Sofia costuma dizer: “Não há nada que eu não possa resolver” e “Ver os outros felizes me deixa feliz”, refletindo sua motivação e empatia. Ela acredita que a tecnologia deve ser uma aliada, e não uma barreira, no processo de reabilitação. Por isso, a RehabSense precisa equilibrar simplicidade e inovação, ajudando profissionais como Sofia a oferecerem atendimentos mais eficazes e personalizados.

### 3.3. Conclusão

&emsp; As personas desenvolvidas representam dois lados complementares do processo de reabilitação. Marco Ruas simboliza o paciente que busca sentido, autonomia e resultados concretos, enquanto Sofia Santos representa a terapeuta que precisa de uma ferramenta acessível e eficaz para aplicar seu conhecimento clínico com mais precisão.

&emsp; Juntas, essas personas orientam o desenvolvimento da RehabSense, garantindo que o projeto mantenha o foco nas pessoas que o utilizarão. A solução deve ser, ao mesmo tempo, tecnologicamente inovadora e humanamente significativa, atendendo às necessidades de ambos os perfis de usuário e promovendo uma experiência de reabilitação mais engajadora, eficiente e inclusiva.

## 4. Jornada do Usuário

&emsp; O Mapa de Jornada do Usuário é uma ferramenta utilizada para representar, de forma visual e organizada, todas as etapas, interações e sentimentos que uma pessoa vivencia ao longo de sua experiência com um produto ou serviço. Esse método ajuda a compreender as emoções, dores, necessidades e oportunidades de melhoria em cada fase do processo, orientando o design de soluções mais empáticas e centradas nas pessoas.

### 4.1. Jornada do Paciente

&emsp; No projeto RehabSense, a jornada do paciente Marco Ruas teve como objetivo entender como ele se relaciona com o processo de reabilitação antes e depois da implantação da ferramenta, evidenciando os pontos de frustração e, posteriormente, os ganhos obtidos com a nova experiência. Sendo assim, foram construídos dois mapas complementares: o primeiro representa a jornada de Marco antes da solução, baseada em métodos tradicionais de reabilitação; e o segundo apresenta a jornada após a introdução da RehabSense, mostrando como a ferramenta transforma sua experiência e percepção sobre a terapia.

#### 4.1.1. Jornada do Paciente – Antes da Solução

<div align="center">

<sup> Figura 3 - Jornada do Paciente Antes da Solução </sup>
<img src="assets/entendimento-usuario/jornada_paciente_antes.png">
<sub>Fonte: Material produzido pelos autores(2025) </sub>

</div>

&emsp; Antes da existência da RehabSense, Marco enfrentava uma rotina de reabilitação baseada em métodos convencionais e pouco personalizados. Sua jornada começa no momento em que ele percebe o agravamento das dores nas mãos e no corpo, levando-o a buscar informações sobre fibromialgia e possíveis tratamentos.

&emsp; Na etapa de conscientização, Marco realiza pesquisas na internet, em fóruns e redes sociais, tentando encontrar alternativas eficazes. Nesse momento, ele se sente frustrado e sobrecarregado por informações confusas e muitas vezes contraditórias. Ele pensa: “Eu preciso de algo que realmente funcione... não quero viver com dor o tempo todo.”

&emsp; Na fase de consideração, ele agenda consultas com um fisioterapeuta e inicia um tratamento tradicional, baseado em exercícios manuais e repetitivos. Apesar de se esforçar para manter a rotina, começa a sentir ceticismo em relação ao método, questionando se ele realmente traz resultados.

&emsp; Na etapa de decisão, Marco continua comparecendo às sessões, mas não percebe evolução significativa. Ele pensa: “Esses exercícios são genéricos demais, não fazem diferença.” O sentimento predominante é de desmotivação, já que o processo não parece conectado à sua realidade e não há indicadores objetivos de progresso.

&emsp; Durante a fase de uso e acompanhamento, a ausência de estímulos visuais e de feedback imediato o faz perder o engajamento. Ele passa a faltar às sessões e tenta realizar atividades por conta própria, mas desiste ao sentir dor e não perceber resultados.

&emsp; Por fim, na etapa de resultado, Marco abandona o tratamento, resignado com a ideia de que a terapia “não funciona para ele”. Ele adapta sua rotina para evitar crises e se conforma com a dor recorrente. O ponto de maior frustração ocorre ao perceber que, mesmo com esforço, não há retorno mensurável.

&emsp; Essa jornada evidencia diversos pontos de dor, como a falta de personalização, o ceticismo sobre a eficácia, o desânimo e a ausência de acompanhamento ativo por parte da terapia. As principais oportunidades de melhoria observadas incluem a necessidade de criar conteúdos educativos sobre reabilitação, desenvolver exercícios mais personalizados e permitir o acompanhamento em tempo real com feedback visual sobre o progresso do paciente.

&emsp; Em resumo, a jornada antes da solução é marcada por frustração, ceticismo e desistência, revelando a urgência de uma abordagem mais engajadora e centrada na experiência do paciente.

#### 4.1.2. Jornada do Paciente – Depois da Solução

<div align="center">

<sup> Figura 4 - Jornada do Paciente Depois da Solução </sup>
<img src="../assets/entendimento-usuario/jornada_paciente_depois.png">
<sub>Fonte: Material produzido pelos autores(2025) </sub>

</div>

&emsp; Com a introdução da RehabSense, a experiência de Marco muda de forma significativa. A ferramenta transforma um processo antes monótono e subjetivo em uma jornada interativa, visual e personalizada.

&emsp; Na etapa de conscientização, o contato inicial ocorre quando sua terapeuta apresenta a IDE e explica que o sistema utiliza inteligência artificial e sensores para adaptar os exercícios à rotina e às necessidades de cada paciente. Marco sente curiosidade e pensa: “Finalmente algo que entende o que eu preciso e como eu vivo.”

&emsp; Na fase de consideração, ele cria seu perfil no sistema e responde a um questionário interativo sobre suas dores e hábitos diários. Essa etapa desperta confiança, pois ele sente que o tratamento está sendo realmente moldado para sua realidade: “Gostei que ele pergunta sobre o meu dia a dia. Parece que é feito pra mim.”

&emsp; Na etapa de decisão, a terapeuta configura a sessão na IDE, escolhendo exercícios de pinça e escrita. Marco acompanha o processo e percebe sentido nas atividades. Ele se sente motivado, reconhecendo que a terapia agora tem um propósito concreto: “Isso faz muito mais sentido do que apertar bolas sem objetivo.”

&emsp; Durante a fase de uso e acompanhamento, Marco executa os exercícios utilizando os sensores conectados. Ele visualiza gráficos em tempo real que mostram sua força e desempenho, além de receber feedbacks positivos automáticos. Essa experiência o empolga e o faz querer continuar: “Posso ver o quanto melhorei, isso me dá vontade de continuar.”

&emsp; Na etapa final, ele analisa junto à terapeuta o relatório gerado pela inteligência artificial, observando sua evolução e comparando os resultados com sessões anteriores. O sentimento predominante é de satisfação e surpresa ao perceber o progresso: “Não sabia que já tinha evoluído tanto.”

&emsp; A jornada após a implementação da RehabSense é marcada por emoções positivas, como curiosidade, motivação, empolgação e satisfação. Apesar de pequenas dificuldades iniciais, como adaptação à tecnologia e receio de complexidade, Marco rapidamente se sente confortável e engajado com o sistema.

&emsp; Entre os principais pontos de dor dessa nova jornada estão a curva de aprendizado, o medo inicial da tecnologia e a necessidade de exemplos práticos para orientar o uso. Entretanto, essas barreiras são compensadas por oportunidades de aprimoramento, como o uso de vídeos ilustrativos, uma linguagem acolhedora e a introdução de elementos de gamificação que reforcem a motivação e o progresso contínuo.

&emsp; O ponto de pico emocional da jornada ocorre quando Marco percebe, visualmente, sua evolução ao longo das sessões, nomomento em que o sistema transforma a terapia em uma experiência tangível e recompensadora. Já os vales emocionais diminuem drasticamente, limitando-se apenas ao primeiro contato com o sistema.

&emsp; Assim, a jornada do paciente depois da solução revela um processo mais engajador, transparente e humanizado, em que a tecnologia atua como mediadora da confiança entre terapeuta e paciente. O resultado é um tratamento mais eficiente e emocionalmente gratificante, com maior adesão e continuidade.

#### 4.1.3. Análise Final das Jornadas do Paciente

&emsp; A construção das jornadas de Marco Ruas, antes e depois da implantação da solução RehabSense, possibilitou compreender a transformação de sua experiência com o processo de reabilitação. O mapeamento apresentou uma sequência lógica, fluida e realista, representando cada etapa da interação do usuário com o sistema, desde o primeiro contato até o resultado final do tratamento.

**Picos e Vales da Jornada**

&emsp; Antes da solução, os vales emocionais eram predominantes. O ponto de maior frustração ocorreu na etapa de uso e acompanhamento, quando Marco não percebia evolução e começava a acreditar que a terapia não funcionava para ele. A ausência de retorno visual, a falta de personalização e o caráter genérico dos exercícios geravam sentimentos de ceticismo, desmotivação e impotência. A jornada se encerrava em um vale profundo, simbolizado pela desistência do tratamento e pela resignação diante da dor.

&emsp; Por outro lado, após a introdução da RehabSense, os picos emocionais se tornaram o destaque da jornada. O primeiro pico surge na fase de conscientização, quando o paciente conhece a tecnologia e sente curiosidade e esperança por algo novo e mais adaptado à sua realidade. O segundo e mais intenso pico ocorre durante a fase de uso, quando ele visualiza os resultados em tempo real, percebendo concretamente sua evolução. Esse momento representa a virada emocional da jornada: a terapia passa de um processo monótono e frustrante para uma experiência interativa e recompensadora.

&emsp; O último pico acontece no resultado final, quando Marco analisa o relatório com a terapeuta e percebe melhorias objetivas em seu desempenho. O sentimento predominante é de satisfação e orgulho, substituindo a resignação anterior por uma sensação de conquista e superação pessoal.

&emsp; A análise dos picos e vales evidencia uma mudança de eixo emocional, em que o tratamento deixa de ser uma obrigação e passa a ser percebido como uma experiência significativa e motivadora.

#### 4.1.4. Conclusão

&emsp; O mapeamento das jornadas de Marco Ruas evidenciou o impacto transformador da RehabSense na experiência do paciente. A transição de uma trajetória marcada por frustração e desistência para uma vivência de engajamento e satisfação demonstra que a tecnologia, quando desenvolvida com base no design centrado no usuário, é capaz de potencializar o cuidado, aumentar a adesão e promover resultados mais humanos e eficazes.

&emsp; A análise final confirma que a jornada do paciente após a implementação da solução é mais fluida, interativa e emocionalmente positiva, consolidando a RehabSense como uma ferramenta que une tecnologia e empatia em prol da reabilitação personalizada.

### 4.2. Jornada do Terapeuta

&emsp; A jornada da terapeuta **Sofia Santos** foi desenvolvida para compreender sua relação com o processo de atendimento antes e depois da implementação da ferramenta **RehabSense**. O objetivo foi identificar como a solução poderia facilitar seu trabalho, melhorar a experiência clínica e permitir o acompanhamento mais preciso da evolução de seus pacientes. Assim como na jornada do paciente, foram construídos dois mapas: o primeiro representa a realidade antes da adoção da solução e o segundo, o cenário após sua implementação.

#### 4.2.1. Jornada do Terapeuta – Antes da Solução

<div align="center">

<sup> Figura 5 - Jornada do Terapeuta Antes da Solução </sup> 
<img src="../assets/entendimento-usuario/jornada_terapeuta_antes.png"> 
<sub>Fonte: Material produzido pelos autores (2025)</sub>

</div>

&emsp; Antes da existência da RehabSense, Sofia enfrentava um contexto de trabalho caracterizado por métodos manuais, pouco padronizados e com baixa integração tecnológica. Na etapa de conscientização, ela percebe que os métodos tradicionais não estão gerando engajamento entre seus pacientes. Utiliza materiais simples, como bolas, elásticos e objetos cotidianos, mas sente que o progresso dos atendimentos é limitado. Nessa fase, expressa frustração e pensa: “Os pacientes não se animam... parece que não veem sentido nesses exercícios.”

&emsp; Na fase de consideração, Sofia busca alternativas digitais em sites e feiras de reabilitação, mas encontra sistemas caros, complexos e de difícil uso. Sua percepção é de que essas tecnologias não foram feitas para terapeutas, e sim para engenheiros ou pesquisadores. Ela sente desmotivação e reflete: “Essas tecnologias parecem feitas pra engenheiros, não pra terapeutas.”

&emsp; Durante a etapa de decisão, Sofia decide desistir do uso de ferramentas digitais e volta a utilizar métodos manuais. Ela acredita que o cuidado humano deve vir antes da tecnologia, e pensa: “O que importa é o cuidado humano, tecnologia só me atrapalha.” O sentimento predominante é de resignação e desconfiança.

&emsp; Já na fase de uso e atendimento, Sofia continua aplicando terapias tradicionais e registrando suas observações manualmente, seja em planilhas, fichas impressas ou cadernos pessoais. Essa rotina é cansativa e gera insegurança, pois ela não consegue medir de forma precisa o progresso dos pacientes. Pensa: “Eu gostaria de medir o progresso real dos pacientes, mas só tenho o achismo.”

&emsp; Por fim, na etapa de resultado, Sofia sente cansaço e a sensação de que poderia fazer muito mais se tivesse as ferramentas certas. Apesar de sua dedicação, reconhece que o acompanhamento é subjetivo e que suas decisões clínicas nem sempre são embasadas em dados objetivos.

&emsp; Essa jornada é marcada por vales emocionais, representados por frustração, desmotivação e insegurança. Entre os principais pontos de dor estão a falta de métricas objetivas, o excesso de registros manuais, o desengajamento dos pacientes e a percepção de que a tecnologia é inacessível e difícil de usar. As oportunidades identificadas incluem a criação de soluções intuitivas e acessíveis para profissionais não técnicos, a inserção de métricas objetivas na rotina clínica e o fornecimento de feedbacks automáticos que apoiem as decisões terapêuticas.

&emsp; Em síntese, a jornada de Sofia antes da solução reflete um cenário de limitações técnicas e emocionais, no qual a terapeuta se sente sobrecarregada e pouco apoiada por ferramentas adequadas, dependendo quase exclusivamente de sua experiência e observação empírica.

#### 4.2.2. Jornada do Terapeuta – Depois da Solução

<div align="center">

<sup> Figura 6 - Jornada do Terapeuta Depois da Solução </sup> 
<img src="../assets/entendimento-usuario/jornada_terapeuta_depois.png.png"> 
<sub>Fonte: Material produzido pelos autores (2025)</sub>

</div>

&emsp; Após a implementação da RehabSense, a jornada de Sofia muda completamente, passando a refletir uma experiência mais fluida, produtiva e recompensadora. Na etapa de conscientização, ela conhece a ferramenta durante uma demonstração interna realizada na Faculdade de Medicina. Inicialmente, sente dúvida e uma leve insegurança em relação ao uso da tecnologia, pensando: “Será que eu consigo usar isso sozinha? Parece diferente das outras.” O sentimento predominante é de curiosidade e expectativa.

&emsp; Na fase de consideração, Sofia começa a testar a interface da IDE e percebe que pode montar exercícios facilmente, arrastando blocos ou interagindo com o agente de IA. Fica surpresa com a simplicidade do sistema e demonstra entusiasmo: “Uau, é tão simples! Eu posso criar um exercício personalizado em minutos.” A partir desse momento, passa a enxergar a tecnologia como uma aliada em vez de uma barreira.

&emsp; Na etapa de decisão, Sofia utiliza a RehabSense para configurar sessões adaptadas à rotina de seus pacientes, como o exercício de pinça simulando escrita para Marco. Ela sente realização e pensa: “Finalmente posso criar algo que faça sentido pra ele.” A ferramenta passa a atender tanto sua necessidade profissional quanto seu propósito pessoal de tornar o tratamento mais humano e eficaz.

&emsp; Durante a fase de uso e acompanhamento, Sofia monitora dados em tempo real, como força, repetições e tempo sob tensão. O sistema fornece gráficos e alertas visuais que facilitam a leitura dos resultados. Ela sente satisfação ao perceber que consegue identificar os pontos fortes e fracos de cada paciente e reflete: “Agora sei exatamente onde ele melhora e onde sente dificuldade.” A tecnologia, antes vista com desconfiança, se torna parte natural de sua prática clínica.

&emsp; Na etapa final, Sofia gera relatórios automáticos com gráficos e resumos criados pela inteligência artificial. Esses dados são usados em reuniões clínicas e na elaboração de laudos, o que lhe traz alegria e orgulho. Ela percebe que agora tem uma base objetiva para suas decisões e se sente mais confiante e valorizada profissionalmente.

&emsp; A jornada depois da solução é marcada por picos emocionais relacionados à realização e à satisfação. O principal ponto de pico ocorre quando Sofia configura o primeiro exercício personalizado com sucesso e percebe o potencial transformador da ferramenta. Outro pico ocorre ao visualizar os relatórios automáticos, momento em que sente que seu trabalho é potencializado e reconhecido. Os vales são pontuais e se limitam às etapas iniciais, quando há dúvidas sobre o uso da ferramenta e a curva de aprendizado.

&emsp; Apesar dos avanços, algumas oportunidades de melhoria foram identificadas, como a criação de tutoriais guiados, a inclusão de templates pré-configurados por tipo de paciente e a possibilidade de salvar e compartilhar protocolos entre terapeutas. Tais melhorias podem tornar o uso da ferramenta ainda mais ágil e colaborativo.

#### 4.2.3. Análise Final das Jornadas da Terapeuta

&emsp; A comparação entre as jornadas da terapeuta antes e depois da implementação da RehabSense evidencia uma transição significativa, tanto em termos operacionais quanto emocionais. Antes da solução, Sofia vivenciava um processo desgastante, baseado em tarefas manuais e avaliações subjetivas, com baixos níveis de engajamento e confiança nos resultados. Depois da implantação da ferramenta, sua rotina torna-se mais eficiente, apoiada por dados, e emocionalmente recompensadora.

**Picos e Vales da Jornada**

&emsp; Os principais vales da jornada antes da solução estão associados à falta de ferramentas tecnológicas acessíveis, à insegurança diante da ausência de métricas objetivas e ao cansaço gerado pelo trabalho manual. Em contrapartida, os picos emocionais depois da solução ocorrem em dois momentos-chave: o primeiro quando Sofia percebe que consegue usar o sistema de forma autônoma, e o segundo quando identifica, por meio dos relatórios e gráficos, a evolução de seus pacientes. Esses picos representam o fortalecimento da autoconfiança e da satisfação profissional.

#### 4.2.4. Conclusão

&emsp; O mapeamento das jornadas da terapeuta Sofia Santos demonstrou a capacidade da RehabSense de transformar uma experiência de trabalho marcada por sobrecarga e limitações em um processo produtivo, confiável e satisfatório. O design centrado no usuário permitiu identificar barreiras e propor melhorias práticas que aumentam a confiança da profissional na tecnologia.

&emsp; A jornada final evidencia uma profunda mudança de percepção, na qual a terapeuta passa de uma postura de resistência à tecnologia para uma posição de protagonismo digital. A ferramenta se consolida, portanto, como um instrumento de empoderamento profissional, capaz de unir usabilidade, eficiência e propósito clínico no processo de reabilitação.

## 5. Conclusão

&emsp; O processo de entendimento da experiência do usuário foi importante para compreender o contexto humano, técnico e emocional em que a RehabSense será inserida. Através das metodologias aplicadas: Matriz CSD, Personas e Mapas de Jornada do Usuário, foi possível construir uma base para o desenvolvimento do produto, guiando as decisões de design e de priorização de funcionalidades de forma alinhada às reais necessidades dos usuários finais.

&emsp; A Matriz CSD permitiu identificar e organizar as certezas, suposições e dúvidas do projeto, criando um ponto de partida estruturado para as investigações futuras. Essa etapa foi fundamental para esclarecer as limitações e os objetivos da solução, especialmente no que se refere à integração entre o hardware sensorial e o software de reabilitação, além de questões relacionadas à privacidade e coleta de dados clínicos simulados.

&emsp; A construção das personas, tendo Marco Ruas como o paciente, e Sofia Santos, representando a terapeuta, trouxe clareza sobre os perfis de usuários que interagem diretamente com a RehabSense. Marco simboliza o paciente que busca resultados concretos, personalização e propósito nas terapias, enquanto Sofia representa a profissional que precisa de ferramentas acessíveis, intuitivas e baseadas em dados para oferecer um tratamento mais eficaz. A dualidade entre esses dois perfis destacou a importância de criar uma solução que equilibre tecnologia e empatia, garantindo benefícios para ambos os lados do processo terapêutico.

&emsp; Os Mapas de Jornada do Usuário, por sua vez, evidenciaram as experiências práticas e emocionais desses dois personagens antes e depois da implementação da solução. No caso do paciente, observou-se a transição de um cenário de frustração e descrença para uma vivência engajadora e motivadora, sustentada por feedbacks visuais e acompanhamento em tempo real. Já na perspectiva da terapeuta, o projeto proporcionou uma mudança significativa de paradigma: de um processo manual, desgastante e subjetivo para uma rotina mais eficiente, precisa e recompensadora.

&emsp; A análise dos picos e vales das jornadas confirmou o impacto emocional positivo da RehabSense sobre seus usuários. Enquanto os vales anteriores estavam associados à falta de propósito, insegurança e desmotivação, os novos picos representam confiança, satisfação e senso de realização. Esses resultados demonstram que o produto cumpre um papel não apenas funcional, mas também emocional, promovendo engajamento e valorização tanto do paciente quanto da terapeuta.

&emsp; Por fim, os insights obtidos ao longo do processo reforçam que o sucesso da RehabSense depende de três pilares fundamentais:
(1) Personalização, garantindo que cada exercício e sessão se adaptem às condições e objetivos individuais;
(2) Usabilidade, assegurando que a interface seja intuitiva e agradável para diferentes perfis de usuários; e
(3) Feedback inteligente, permitindo que dados e métricas sejam traduzidos em informações compreensíveis e motivadoras.

&emsp; Em síntese, o entendimento da experiência do usuário confirmou que a RehabSense tem potencial para transformar o processo de reabilitação manual em uma experiência mais eficiente, empática e baseada em evidências. O projeto não apenas propõe uma ferramenta tecnológica, mas também redefine a relação entre terapeuta e paciente, tornando a reabilitação mais significativa, colaborativa e centrada nas pessoas.