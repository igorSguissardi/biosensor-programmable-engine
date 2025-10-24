# Entendimento da Experiência do Usuário

## Matriz CSD

&emsp;A matriz CSD é dividida em três tópicos principais: as certezas, dúvidas e suposições (_Certainties_, _Suppositions_ e _Doubts_). A matriz CSD é importante para aa equipe ter um panorama geral do projeto, vendo o que eles sabem e o que ainda precisa ser perguntado ao parceiro. Sendo um framework essencial para a fase inicial do projeto. Ajudando muito na usabilidade do projeto (KALEY, 2023).


| Tema                                        | Certezas (C)                                                                                                                                                                                                                                                                  | Suposições (S)                                                                                                                                          | Dúvidas (D)                                                                                                                                                                                            |
| :------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Público-Alvo e Usabilidade**           | C1. O objetivo é criar uma IDE para que Terapeutas Ocupacionais e Fisioterapeutas programem e personalizem atividades de reabilitação motora.<br><br>C2. A validação da usabilidade será feita junto a terapeutas e estagiários da FMUSP.                                     | S1. Assume-se que os terapeutas (público-alvo) possuem o interesse e a disponibilidade necessários para aprender a "programar" e customizar atividades. | D1. Qual será o nível de complexidade da "programação"? Será uma interface visual (ex: drag-and-drop) ou exigirá lógica de script?<br><br>D2. O projeto contempla uma interface para o paciente final? |
| **2. Escopo do Produto e MVP**              | C3. O MVP consiste em um protótipo funcional de um dispositivo físico (hardware) e do software da IDE, com a integração entre eles.<br><br>C4. O projeto deve mapear requisitos funcionais e exercícios considerando os seis padrões de preensão descritos no protocolo SHAP. | S2. Assume-se que o hardware (objetos com sensores, luvas) será um protótipo de baixo custo (ex: impressão 3D, Arduino).                                | *Não houve dúvidas em relação à essa temática*  |                                                                                                                                                                                                     |
| **3. Requisitos Técnicos e Infraestrutura** | C5. A solução de hardware deve utilizar dispositivos sensoriais como sensores de força, movimento e pressão.<br><br>C6. A solução deve garantir tempo de resposta e confiabilidade no feedback durante a reabilitação.                                                        | S3. Assume-se que a infraestrutura de TI dos locais de validação (clínicas da FMUSP/HC) pode ter restrições.                                            |     *Não houve dúvidas em relação à essa temática* |                                                                                                                                                                                                   |
| **4. Dados, Métricas e Privacidade**        | C7. O projeto NÃO contempla o uso de dados pessoais, sensíveis ou clínicos de pacientes reais.<br><br>C8. O projeto DEVE elaborar rotinas de coleta e análise de dados para registro da evolução clínica, visualização de métricas e geração de relatórios.                   | S4. Assume-se que a validação das funcionalidades de "registro da evolução" será feita com dados simulados ou fictícios.                                | D3. Como conciliar a demanda por "registro da evolução clínica" com a restrição de não usar dados pessoais?                                                                                            |

### Fundamentação das Certezas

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

### Justificativas das Suposições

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

### Planos de Ação para as Dúvidas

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
