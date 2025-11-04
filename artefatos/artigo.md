<div align="center">

# IDE Programável com Dispositivos Sensoriais para Reabilitação Personalizada da Preensão Manual

**Vinicius T. Passos, Pedro P. Rodrigues, Giovanna Britto, Gabriel S. Diniz, Marco Ruas, Igor P. S. Oliveira, Jonathan Teodoro**

</div>

## Abstract

&emsp;Hand function rehabilitation faces a lack of accessible, customizable tools for objective patient monitoring. Existing solutions are often expensive, rigid, and limit therapists to predefined activities, failing to provide detailed performance metrics such as grip strength. This paper introduces RehabSense, a platform developed to address this gap by integrating sensory devices, like smart gloves, with a programmable Integrated Development Environment (IDE). The system empowers occupational therapists and physiotherapists to design, execute, and track customized rehabilitation exercises for hand grasp patterns. By capturing real-time data on force and pressure, RehabSense provides quantitative, evidence-based feedback, enabling personalized therapy and objective progress assessment. The proposed solution aims to offer a low-cost, flexible, and user-centered alternative, transforming the rehabilitation process.

**Keywords:** Hand Rehabilitation, Programmable IDE, Sensory Devices, Manual Grasp Patterns, Occupational Therapy.

## Resumo

&emsp;A reabilitação de exercícios manuais enfrenta a falta de ferramentas acessíveis e personalizáveis para o monitoramento objetivo de pacientes. As soluções existentes são frequentemente caras, rígidas e limitam os terapeutas a atividades predefinidas, falhando em fornecer métricas de desempenho detalhadas, como a força de preensão. Este artigo apresenta o RehabSense, uma plataforma desenvolvida para abordar essa lacuna ao integrar dispositivos sensoriais, como luvas inteligentes, com um Ambiente de Desenvolvimento Integrado (IDE) programável. O sistema capacita terapeutas ocupacionais e fisioterapeutas a projetar, executar e acompanhar exercícios de reabilitação personalizados para padrões de preensão manual. Ao capturar dados em tempo real de força e pressão, o RehabSense fornece feedback quantitativo e baseado em evidências, possibilitando terapia personalizada e avaliação objetiva do progresso. A solução proposta visa oferecer uma alternativa de baixo custo, flexível e centrada no usuário, transformando o processo de reabilitação.

**Palavras-chave:** Reabilitação Manual, IDE Programável, Dispositivos Sensoriais, Padrões de Preensão Manual, Terapia Ocupacional.

## 1. Introdução

&emsp;A reabilitação da capacidade manual é uma área crítica da medicina física e reabilitação, com impacto direto na qualidade de vida e independência funcional de pacientes com déficits motores decorrentes de condições neurológicas, ortopédicas ou traumáticas. A integração de tecnologias digitais que possibilitem tanto a quantificação objetiva quanto a interpretação clínica contextualizada permanece como um desafio significativo na prática clínica contemporânea.

&emsp;O mercado de tecnologias assistivas para reabilitação manual ainda apresenta lacunas que dificultam sua adoção em larga escala. Soluções como o Rapael Smart Glove (Neofect), o MusicGlove (Flint Rehab) e sistemas robóticos como o Syrebo, embora integrem sensores inerciais e gamificação, possuem custos elevados — variando de alguns milhares a mais de dez mil dólares — e interfaces proprietárias que limitam a personalização terapêutica. Sua instrumentação baseia-se predominantemente em sensores de movimento e flexão, sem mensuração precisa de força ou pressão por dedo. No Brasil, o cenário é agravado pela dependência na importação e atendimento médico privado, escassez de desenvolvimento nacional e pela falta de ferramentas que permitam a terapeutas personalizar protocolos conforme as necessidades clínicas de cada paciente, mantendo as terapias majoritariamente manuais e subjetivas (Portal Omni Hospitalar, 2025).  

&emsp;Este trabalho tem como objetivo desenvolver o RehabSense, uma plataforma que integra dispositivos sensoriais vestíveis (luvas inteligentes equipadas com sensores de pressão FSR 402) a uma Interface de Desenvolvimento Integrado (IDE) programável, especificamente projetada para capacitar profissionais de saúde a criar, executar e acompanhar exercícios de reabilitação personalizados para padrões de preensão manual. Os objetivos específicos compreendem: (1) mapear requisitos funcionais relacionados aos seis padrões de preensão do protocolo SHAP; (2) desenvolver um protótipo de hardware de baixo custo baseado no microcontrolador ESP32-C3-SUPER-MINI com 12 sensores FSR para captura de dados de força e pressão em tempo real; (3) implementar comunicação via Bluetooth Low Energy (BLE) garantindo confiabilidade e baixo consumo energético; (4) criar uma IDE que permita aos terapeutas programar atividades terapêuticas customizadas sem necessidade de conhecimento técnico avançado; (5) elaborar rotinas de coleta e análise de dados possibilitando registro da evolução clínica, visualização de métricas de desempenho e geração de relatórios de progresso.

&emsp;Este artigo está estruturado da seguinte forma: a Seção 2 apresenta os materiais e métodos empregados no desenvolvimento da plataforma RehabSense, detalhando as tecnologias, hardware, software e procedimentos metodológicos; a Seção 3 discute trabalhos relacionados e soluções comerciais existentes, identificando suas limitações e posicionando as contribuições diferenciais deste projeto; a Seção 4 apresentará os resultados obtidos e sua discussão (a ser desenvolvida nas próximas sprints); e a Seção 5 sintetizará as conclusões e perspectivas de trabalhos futuros.

## 2. Materiais e Métodos (ou Proposta Metodológica)

&emsp;Esta seção apresenta a metodologia do RehabSense, que integra um protótipo de hardware e uma IDE programável para terapeutas. São descritos os materiais, o fluxo de aquisição e transmissão dos dados de pressão, a arquitetura da aplicação e os procedimentos de validação.

### 2.1 Materiais e Ferramentas

**Linguagens de Programação**
- C/C++ (firmware do ESP32-C3): para aquisição via ADC, filtragem básica, calibração, BLE GATT e gerenciamento de energia no microcontrolador.
- TypeScript: backend (NestJS) e aplicação desktop (Electron + React).
- SQL: persistência relacional dos dados (PostgreSQL) utilizando Prisma ORM.
- Python: linguagem escolhida para o desenvolvimento do transpilador que converte as instruções da linguagem do time para o firmware.
- Linguagem Programável Customizada: linguagem desenvolvida pela equipe para ser utilizada na IDE, permitindo a criação de exercícios personalizados de reabilitação.

**Bibliotecas e Frameworks**
- Firmware: ESP-IDF/Arduino Core no ESP32-C3 e stack BLE (GATT/ATT) para telemetria de 12 canais FSR.
- Desktop (IDE RehabSense): Electron + Vite + React, UI com Material UI (MUI), TailwindCSS e styled-components; React Router para navegação.
- Backend: NestJS (Node.js/Express) Prisma ORM (geradores para PostgreSQL) e JWT para autenticação.
- Bancos de dados: PostgreSQL (dados relacionais — usuários, pacientes, planos, sessões).

**Ambientes e Ferramentas de Desenvolvimento**
- VS Code como IDE principal do time.
- Electron Forge para empacotamento e distribuição da aplicação desktop.
- Node.js LTS e npm para gerenciamento de dependências e builds (frontend e backend).
- VS Code e Arduino IDE para desenvolvimento e gravação do firmware no ESP32-C3.
- Docker: utilizado para criar ambientes isolados e consistentes para desenvolvimento, testes e implantação.

**Hardware**
- ESP32-C3-SUPER-MINI (módulo tipo relógio) com ADCs para 12 canais analógicos, BLE 5.0 e modos de baixo consumo.
- 12× sensores FSR 402 distribuídos nas luvas têxteis com fios condutivos e conexão ao módulo.
- Interface de comunicação: entradas analógicas (divisor de tensão) e enlace sem fio BLE (GATT/ATT) entre luvas e IDE desktop.
- Alimentação: bateria CR2032 (3V, ~220 mAh), com estimativa de autonomia otimizada por modos sleep.

### 2.2 Procedimentos de Desenvolvimento e Análise

### 2.2.1 Coleta e Pré-processamento de Dados
- Pipeline de coleta: 12 FSR 402 → divisores de tensão → ADC do ESP32-C3 → calibração por sensor → transmissão BLE (GATT/ATT) → cliente BLE da IDE → backend.
- Sessões com taxa de amostragem configurável por canal e carimbo de tempo no dispositivo; uso de buffer circular para tolerar quedas de conexão e reconectar sem perda de dados.
- Pré-processamento: recebimento dos dados brutos e transformação em dados mais facilmente interpretáveis pelo usuário.
- Extração de características: pico de força, força média, área sob a curva força×tempo, tempo até o pico, taxa de subida/descida, regularidade entre repetições e, quando aplicável, índices comparativos entre dedos.
- Persistência: leituras brutas e metadados clínico‑administrativos (usuários, pacientes, planos, sessões) armazenados em PostgreSQL.

### 2.2.2 Desenvolvimento do Protótipo
- Firmware (ESP32‑C3-SUPER-MINI-PLUS): módulos de aquisição (ADC driver), calibração FSR, serviço BLE (características GATT para stream e controle), gerenciamento de energia; desenvolvimento em C/C++ com ESP‑IDF/Arduino Core e build via PlatformIO/Arduino IDE.
- IDE Desktop (Electron + React): cliente BLE (varredura/pareamento, reconexão), visualização em tempo real dos 12 canais, configuração de exercícios (tipo de preensão SHAP, força‑alvo, repetições/tempo), persistência local e exportação; UI com Tailwind e navegação com React Router.
- Backend (NestJS): APIs para gestão de usuários/pacientes/planos/sessões, ingestão de telemetria, consolidação de métricas e autenticação, utilizando PostgreSQL para armazenamento de dados.

### 2.2.3 Testes e Validação
- Firmware: testes em bancada com cargas conhecidas para checar calibração, estabilidade da taxa de amostragem, latência BLE e consumo energético do sistema de alimentação.
- Backend: testes unitários e de integração cobrindo entidades em PostgreSQL, contratos de API e consistência de snapshots de métricas.
- IDE Desktop: testes funcionais (stream em tempo real, reconexão BLE, persistência), além de avaliações de usabilidade com terapeutas (tarefas guiadas) e coleta de feedback qualitativo.
- Validação funcional com protocolos: roteiros baseados nos padrões de preensão do SHAP para verificar reconhecimento/execução de exercícios e registro de métricas.
- Confiabilidade e robustez: testes de queda e retomada de conexão BLE, tolerância a perda de pacotes (buffer/reenvio) e verificação de integridade ponta‑a‑ponta.

### 2.3 Coleta e Avaliação de Resultados

* **Coleta de Dados no Firmware ESP32:**
  - O **ADC Driver** realiza a conversão dos sinais analógicos dos sensores FSR em valores digitais com uma taxa de amostragem configurável, garantindo precisão na captura de dados.
  - O processamento dos valores brutos em unidades de pressão calibradas, permitindo uma interpretação consistente e padronizada.
  - O **stack BLE** transmite os dados em tempo real para o cliente BLE da aplicação RehabSense, enquanto o **buffer circular** assegura que nenhuma leitura seja perdida durante interrupções de conexão.
  - O **gerenciador de energia** otimiza o consumo da bateria, alternando entre modos ativo e sleep conforme necessário.

* **Processamento e Utilização no Software RehabSense:**
  - O **cliente BLE** estabelece a conexão com o dispositivo ESP32, gerencia reconexões automáticas e recebe os dados transmitidos.
  - O **motor de processamento** analisa os padrões temporais e espaciais dos dados recebidos, identificando gestos e extraindo métricas como força média, regularidade e tempo até o pico.
  - A **interface de usuário** apresenta feedback visual e tátil em tempo real, permitindo que o terapeuta acompanhe o desempenho do paciente durante as sessões.
  - O **sistema de armazenamento** persiste os dados coletados, sincronizando-os com o backend para análises posteriores e geração de relatórios clínicos.

* **Contribuições para a Terapia Ocupacional:**
  - A integração entre hardware e software permite que os terapeutas ocupacionais obtenham métricas objetivas e detalhadas sobre os padrões de preensão manual dos pacientes.
  - O feedback em tempo real auxilia na correção imediata de movimentos, enquanto os dados armazenados possibilitam o acompanhamento longitudinal do progresso clínico.
  - A confiabilidade do sistema, garantida pelo buffer circular e pela calibração precisa, assegura que os dados coletados sejam representativos e úteis para a tomada de decisões terapêuticas.

## 3. Trabalhos Relacionados

\[Esta seção é crucial e tem peso 4.0. Inicie com um parágrafo explicando os critérios usados para buscar outros estudos (ex: "Foi realizada uma busca por artigos dos últimos 5 anos..."). (Critério 3c)\]

\[Você deve citar e discutir **pelo menos três** estudos ou soluções similares. (Critério 3a)\]

### 3.1 \[Nome da Solução ou Estudo 1 (ex: "Abordagem de Silva et al. (2022)")\]

\[Descreva o que este trabalho fez. Qual foi o objetivo, a metodologia e os principais resultados? Faça a citação no texto, por exemplo (AUTOR, 2022).\]

\[**Discussão Crítica:** Analise este trabalho. Quais são suas contribuições? Quais são suas limitações? Como o seu projeto se diferencia ou se inspira nele? (Critério 3b)\]

### 3.2 \[Nome da Solução ou Estudo 2 (ex: "Ferramenta Y")\]

\[Descreva o segundo trabalho similar, seguindo o mesmo formato de descrição e citação (AUTOR, 2021).\]

\[**Discussão Crítica:** Compare este trabalho com o seu. Ele resolve o problema de forma diferente? É mais complexo ou mais simples? O que você pode aprender com ele? (Critério 3b)\]

### 3.3 \[Nome da Solução ou Estudo 3 (ex: "Framework Z")\]

\[Descreva o terceiro trabalho similar (AUTOR, 2023).\]

\[**Discussão Crítica:** Quais lacunas este trabalho deixou? Como sua proposta pretende preencher uma dessas lacunas? (Critério 3b)\]

### 3.4 Síntese dos Trabalhos Relacionados

\[Feche esta seção com um parágrafo resumindo o que você aprendeu com a análise. Reforce a originalidade ou a necessidade do seu projeto com base nas limitações que você identificou nos trabalhos existentes.\]

## 4. Resultados e Discussão (Seção Futura)

\[Esta seção será o foco das próximas Sprints. Para esta entrega, deixe este título como um marcador de posição ou escreva um parágrafo sobre os **resultados esperados** com base na metodologia definida na Seção 3.\]

## 5. Conclusão (Seção Futura)

\[Esta seção será escrita na Sprint final, resumindo as contribuições do trabalho e apontando trabalhos futuros.\]

## Referências

FLINT REHAB. MusicGlove – Hand Therapy Device for Stroke Recovery. Irvine, CA, 2023. Disponível em: https://www.flintrehab.com/product/musicglove-clinic. Acesso em: 30 out. 2025.

NEOFECT. RAPAEL Smart Glove – Product Brochure. Seul: Neofect Inc., 2023. Disponível em: https://content.neofect.com/en/wp-content/uploads/2016/03/RAPAEL-GLOVE-Brochure_Eng.pdf. Acesso em: 30 out. 2025.

BRASIL precisa fortalecer indústria nacional de dispositivos médicos. Portal Omni Hospitalar, 31 out. 2025. Disponível em: https://omnihospitalar.com.br/2025/10/31/industria-dispositivos-medicos/. Acesso em: 3 nov. 2025.