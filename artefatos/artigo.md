<div align="center">

# IDE Programável com Dispositivos Sensoriais para Reabilitação Personalizada da Preensão Manual

**Vinicius T. Passos, Pedro P. Rodrigues, Giovanna Britto, Gabriel S. Diniz, Marco Ruas, Igor P. S. Oliveira, Jonathan Teodoro**

</div>

<div align="justify">

## Abstract

Hand function rehabilitation faces a lack of accessible, customizable tools for objective patient monitoring. Existing solutions are often expensive, rigid, and limit therapists to predefined activities, failing to provide detailed performance metrics such as grip strength. This paper introduces RehabSense, a platform developed to address this gap by integrating sensory devices, like smart gloves, with a programmable Integrated Development Environment (IDE). The system empowers occupational therapists and physiotherapists to design, execute, and track customized rehabilitation exercises for hand grasp patterns. By capturing real-time data on force and pressure, RehabSense provides quantitative, evidence-based feedback, enabling personalized therapy and objective progress assessment. The proposed solution aims to offer a low-cost, flexible, and user-centered alternative, transforming the rehabilitation process.

**Keywords:** Hand Rehabilitation, Programmable IDE, Sensory Devices, Manual Grasp Patterns, Occupational Therapy.

## Resumo

A reabilitação de exercícios manuais enfrenta a falta de ferramentas acessíveis e personalizáveis para o monitoramento objetivo de pacientes. As soluções existentes são frequentemente caras, rígidas e limitam os terapeutas a atividades predefinidas, falhando em fornecer métricas de desempenho detalhadas, como a força de preensão. Este artigo apresenta o RehabSense, uma plataforma desenvolvida para abordar essa lacuna ao integrar dispositivos sensoriais, como luvas inteligentes, com um Ambiente de Desenvolvimento Integrado (IDE) programável. O sistema capacita terapeutas ocupacionais e fisioterapeutas a projetar, executar e acompanhar exercícios de reabilitação personalizados para padrões de preensão manual. Ao capturar dados em tempo real de força e pressão, o RehabSense fornece feedback quantitativo e baseado em evidências, possibilitando terapia personalizada e avaliação objetiva do progresso. A solução proposta visa oferecer uma alternativa de baixo custo, flexível e centrada no usuário, transformando o processo de reabilitação.

**Palavras-chave:** Reabilitação Manual, IDE Programável, Dispositivos Sensoriais, Padrões de Preensão Manual, Terapia Ocupacional.

---

A capacidade de realizar movimentos precisos e coordenados com as mãos é fundamental para a autonomia nas atividades cotidianas. Milhões de pessoas ao redor do mundo enfrentam limitações motoras manuais decorrentes de acidentes vasculares cerebrais, lesões traumáticas, doenças neuromusculares e condições ortopédicas. No Brasil, a escassez de ferramentas acessíveis e objetivas para monitoramento terapêutico impede que terapeutas ocupacionais e fisioterapeutas personalizem tratamentos com base em dados quantitativos. Este artigo apresenta o RehabSense, uma plataforma inovadora que integra sensores vestíveis de pressão com uma interface programável, permitindo que profissionais de saúde criem exercícios personalizados, monitorem o progresso em tempo real e tomem decisões clínicas baseadas em evidências—transformando a reabilitação da preensão manual em uma prática mais científica, acessível e eficaz.

---

## 1. Introdução

A reabilitação da capacidade manual é uma área crítica da medicina física e reabilitação, com impacto direto na qualidade de vida e independência funcional de pacientes com déficits motores decorrentes de condições neurológicas, ortopédicas ou traumáticas. A integração de tecnologias digitais que possibilitem tanto a quantificação objetiva quanto a interpretação clínica contextualizada permanece como um desafio significativo na prática clínica contemporânea.

O mercado de tecnologias assistivas para reabilitação manual ainda apresenta lacunas que dificultam sua adoção em larga escala. Soluções como o Rapael Smart Glove (Neofect) [8], o MusicGlove (Flint Rehab) [7] e sistemas robóticos como o Syrebo, embora integrem sensores inerciais e gamificação, possuem custos elevados — variando de alguns milhares a mais de dez mil dólares — e interfaces proprietárias que limitam a personalização terapêutica. Sua instrumentação baseia-se predominantemente em sensores de movimento e flexão, sem mensuração precisa de força ou pressão por dedo. No Brasil, o cenário é agravado pela dependência na importação e atendimento médico privado, escassez de desenvolvimento nacional e pela falta de ferramentas que permitam a terapeutas personalizar protocolos conforme as necessidades clínicas de cada paciente, mantendo as terapias majoritariamente manuais e subjetivas [9].  

Este trabalho tem como objetivo desenvolver o RehabSense, uma plataforma que integra dispositivos sensoriais vestíveis (luvas inteligentes equipadas com sensores de pressão FSR 402) a uma Interface de Desenvolvimento Integrado (IDE) programável, especificamente projetada para capacitar profissionais de saúde a criar, executar e acompanhar exercícios de reabilitação personalizados para padrões de preensão manual. Os objetivos específicos compreendem: (1) mapear requisitos funcionais relacionados aos seis padrões de preensão do protocolo SHAP; (2) desenvolver um protótipo de hardware de baixo custo baseado no microcontrolador ESP32-C3-SUPER-MINI com 12 sensores FSR para captura de dados de força e pressão em tempo real; (3) implementar comunicação via Bluetooth Low Energy (BLE) garantindo confiabilidade e baixo consumo energético; (4) criar uma IDE que permita aos terapeutas programar atividades terapêuticas customizadas sem necessidade de conhecimento técnico avançado; (5) elaborar rotinas de coleta e análise de dados possibilitando registro da evolução clínica, visualização de métricas de desempenho e geração de relatórios de progresso.

Este artigo está estruturado da seguinte forma: a Seção 2 apresenta os materiais e métodos empregados no desenvolvimento da plataforma RehabSense, detalhando as tecnologias, hardware, software e procedimentos metodológicos; a Seção 3 discute trabalhos relacionados e soluções comerciais existentes, identificando suas limitações e posicionando as contribuições diferenciais deste projeto; a Seção 4 apresentará os resultados obtidos e sua discussão (a ser desenvolvida nas próximas sprints); e a Seção 5 sintetizará as conclusões e perspectivas de trabalhos futuros.

## 2. Materiais e Métodos

Esta seção apresenta a metodologia do RehabSense, que integra um protótipo de hardware e uma IDE programável para terapeutas. São descritos os materiais, o fluxo de aquisição e transmissão dos dados de pressão, a arquitetura da aplicação e os procedimentos de validação.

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

O protótipo compreende três frentes integradas. No firmware do ESP32‑C3‑SUPER‑MINI‑PLUS, implementaram módulos de aquisição (driver do ADC), calibração dos FSR, serviço BLE com características GATT para fluxo e controle, além de gerenciamento de energia, desenvolvidos em C/C++ com ESP‑IDF e build via Arduino IDE. Na aplicação desktop (Electron + React), o cliente BLE realiza varredura/pareamento e reconexão, apresenta visualização em tempo real dos 12 canais e fornece configuração de exercícios, com persistência local e exportação. Por fim, no backend (NestJS), disponibilizaram APIs para gestão de usuários, pacientes, planos e sessões, ingestão de telemetria, consolidação de métricas e autenticação, utilizando PostgreSQL para armazenamento.

A coleta inicia-se nos 12 FSR 402, cujos sinais são recebidos pelo ADC do ESP32‑C3 por canal e carimbo de tempo no dispositivo. Cada canal passa por calibração específica e, para tolerar quedas de conexão, as leituras são mantidas em um buffer até a transmissão via BLE (GATT/ATT) ao cliente da IDE e posterior encaminhamento ao backend. No backend, os dados brutos são pré‑processados para torná‑los inteligíveis ao terapeuta, com extração de características como pico e média de força, tempo até o pico, taxas de subida/descida e regularidade entre repetições, por exemplo, a fim de nutrir o terapeuta encarregado com dados relevantes para o monitoramento/acompanhamento do usuário do dispositivo; por fim, leituras e metadados clínico‑administrativos são alocados em banco de dados PostgreSQL. A gestão da arquitetura do sistema será feita como indicada indicada no diagrama abaixo (Figura 1).

<div align="center">
    <sub>Figura 1 - Arquitetura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

A validação cobre hardware, software e a experiência do usuário. No firmware, realizaram testes de bancada com cargas conhecidas para verificar calibração, estabilidade da taxa de amostragem, latência BLE e consumo energético. No backend, testes unitários e de integração asseguram a consistência de entidades, contratos de API e conexão com o PostgreSQL. Na IDE, conduziram testes funcionais (stream em tempo real, reconexão BLE, persistência) e avaliações de usabilidade com terapeutas por meio de tarefas guiadas e feedback qualitativo, adicionalmente, protocolos baseados nos padrões de preensão do SHAP verificam o reconhecimento/execução de exercícios, enquanto ensaios de confiabilidade, como queda/retomada de conexão ou tolerância a perda de pacotes.

### 2.3 Coleta e Avaliação de Resultados

No firmware do ESP32, a coleta ocorre com o **ADC driver** convertendo, em taxa configurável, os sinais analógicos dos FSR para valores digitais; esses valores são imediatamente transformados em unidades de pressão calibradas para interpretação. A telemetria é enviada em tempo real pelo **stack BLE** ao cliente da aplicação, enquanto um **buffer circular** protege contra perdas durante interrupções de conexão. Em paralelo, o **gerenciador de energia** alterna entre modos ativo e sleep para otimizar o consumo da bateria sem comprometer as leituras.

No software RehabSense, o **cliente BLE** estabelece e mantém a conexão com o dispositivo, realizando reconexões automáticas quando necessário e recebendo o fluxo de dados. Em seguida, o **motor de processamento** analisa padrões temporais e espaciais para identificar gestos e extrair métricas, enquanto a **interface de usuário** fornece feedback visual e/ou tátil em tempo real para acompanhamento durante a sessão. Por fim, o **sistema de armazenamento** persiste as informações e as sincroniza com o backend para análises retrospectivas e geração de relatórios clínicos.

Para a terapia ocupacional, essa integração provê métricas objetivas e detalhadas sobre os padrões de preensão manual, oferecendo ao terapeuta subsídios para decisões clínicas baseadas em evidências. O feedback em tempo real favorece correções imediatas de movimento e ajustes de tarefa, enquanto o histórico persistido viabiliza o acompanhamento longitudinal do progresso. A confiabilidade geral decorre do uso combinado de calibração precisa e buffer circular, garantindo dados representativos e clinicamente úteis.

## 3. Trabalhos Relacionados

Foi realizada uma busca sistemática em bases de dados acadêmicas (PubMed, IEEE Xplore, Scopus, SciELO) por artigos científicos peer-reviewed publicados entre 2010 e 2025, com foco em sistemas sensoriais para reabilitação de mão, dispositivos vestíveis de mensuração de força e plataformas de terapia com feedback objetiva. Os critérios de inclusão foram: (1) estudos com validação clínica ou técnica de sistemas de reabilitação de mão, (2) incorporação de sensores objetivos (força, pressão, IMU), (3) potencial de personalização ou customização de protocolos terapêuticos, e (4) relevância para prática clínica em ocupação/fisioterapia. Esta análise permitiu identificar três trabalhos centrais que representam as abordagens principais no campo.

### 3.1 Sistema de Acompanhamento de Força de Preensão para Reabilitação (Kurillo et al., 2005)

Kurillo et al. (2005) [1,2] desenvolveram e validaram um sistema de rastreamento de força de preensão equipado com objeto instrumentado de medição de força, acoplado a tarefa de rastreamento visual em computador. O sistema permite que pacientes apliquem força sobre um dispositivo sensorizado enquanto realizam tarefas de rastreamento de trajetória visual (onda senoidal, rampa, sinal retangular), recebendo feedback em tempo real sobre a precisão da modulação de força. O protocolo foi testado em pacientes com distrofia muscular, avaliando força máxima e acurácia de controle em cinco padrões diferentes de preensão (cilíndrica, lateral, palmar, pinça e esférica). Os resultados demonstraram que o rastreamento de sinal retangular é eficaz para avaliar mudanças na fadiga muscular, enquanto rastreamento senoidal quantifica controle fino de força e destreza manual, oferecendo métricas objetivas comparáveis entre mão dominante e não-dominante.

**Discussão Crítica:** Este trabalho estabelece fundamentos importantes para mensuração objetiva de força de preensão com feedback visual integrado, demonstrando viabilidade de protocolos customizáveis de treinamento de força. A principal limitação reside em ser um sistema de laboratório não-vestível, restringindo mobilidade do paciente e demandando equipamento especializado. Além disso, captura dados de apenas um ponto de aplicação de força (força global), não oferecendo granularidade multidedo necessária para análise pormenorizada de padrões de preensão. O RehabSense avança ao distribuir 12 sensores FSR multidedo em luva vestível, permitindo captura simultânea de força dedo-a-dedo com mobilidade, conforto e portabilidade aumentados, mantendo flexibilidade de customização de protocolos.

### 3.2 Luvas Robóticas Assistivas para Reabilitação Domiciliar (Radder et al., 2019; Kottink et al., 2022)

Radder et al. (2019) [3] conduziram um estudo piloto randomizado controlado com 91 adultos idosos investigando o efeito da luva assistiva soft-robótica ironHand utilizada em domicílio durante atividades cotidianas. Os participantes foram alocados em três grupos: uso assistivo (suporte passivo de força durante tarefas), uso terapêutico (treinamento estruturado) e controle (sem intervenção). Avaliações incluíram teste de preensão máxima (maximal pinch grip test), Box and Blocks Test (BBT) e Jebsen-Taylor Hand Function Test (JTHFT) em baseline e após 4 semanas. O grupo com uso terapêutico demonstrou melhoras significativas em força de preensão não-assistida (Δ = 3 kgf, p ≤ 0.039) e força de pinça (Δ = 0.5 kgf, p ≤ 0.039), com elevada usabilidade (System Usability Scale = 73/100). Em continuação, Kottink et al. (2022) [4] descreveram protocolo de ensaio clínico multicêntrico com a mesma plataforma (Carbonhand), estruturado com preassessments, intervenção de 6 semanas (≥180 minutos/semana de uso) e follow-up, focando em desfechos como força de preensão, capacidade funcional de braço/mão e qualidade de vida em populações com múltiplos diagnósticos (AVC, artrite, doenças neuromusculares).

**Discussão Crítica:** Os estudos de Radder e Kottink validam o conceito de reabilitação assistiva portátil integrando feedback sensorial contínuo, demonstrando viabilidade de uso domiciliar prolongado e aceitabilidade por pacientes. Limitações críticas incluem: (1) custo do sistema de soft-robótica (pneumática, válvulas) permanece elevado, restringindo acesso em contextos de saúde pública ou países de renda média-baixa; (2) interface de software não discutida em profundidade, sugerindo possível rigidez em customização de protocolos por terapeuta; (3) efeitos terapêuticos modestos em alguns desfechos (BBT e JTHFT não mostraram diferença significativa entre grupos), questionando superioridade clínica; (4) medição de força global, sem discriminação dedo-a-dedo. O RehabSense complementa estas abordagens ao oferecer hardware de ultra-baixo custo (ESP32 + FSR), preservando portabilidade e multidedo-sensorização, e adicionando IDE programável que empodera terapeuta a desenhar protocolos sem intermediação técnica, potencialmente ampliando efetividade através de personalização profunda.

### 3.3 Revisão Sistemática de Tecnologias Vestíveis para Captura de Atividade de Membro Superior (Kim et al., 2021; Demers et al., 2024)

Kim et al. (2021) [5] conduziram revisão sistemática de estudos investigando uso de sensores vestíveis (acelerômetros, IMU, giroscópios) para avaliação e tratamento de membro superior após AVC. A análise incluiu 47 artigos, identificando três aplicações principais: (1) identificação de movimento funcional de membro superior em vida diária, (2) categorização de limitações motoras e restrições de atividade, e (3) quantificação de uso de braço parético em contexto ecológico (home e comunidade). Resultados evidenciaram que sensores vestíveis permitem captura contínua de padrões de movimento fora de ambiente de laboratório, oferecendo insights sobre fatores associados a uso real, como autoeficácia e capacidade motora (coeficientes de correlação de Spearman = 0.44-0.71). Mais recentemente, Demers et al. (2024) [6] verificaram viabilidade e usabilidade de sensores vestíveis de grau comercial (wristband-worn acelerômetros) em 30 pessoas com AVC crônico durante monitoramento de 7 dias (12 horas/dia). Os resultados demonstraram elevada aderência (87.6% de dias com dados válidos), conforto aceitável (3 de 30 com incômodo) e elevada satisfação do usuário (SUS = 85.4/100), além de correlações significativas entre capacidade motora (Fugl-Meyer Assessment, teste de velocidade de preensão) e autorrelato de uso de braço parético em vida real.

**Discussão Crítica:** Estes trabalhos estabelecem viabilidade e importância clínica de sensorização vestível contínua para compreensão de padrões de uso real do membro superior. Contudo, ambos focam primariamente em movimento global (aceleração, orientação) sem mensuração específica de força por dedo nem integração com protocolos padronizados de reabilitação de preensão (ex: SHAP). Além disso, os estudos não incorporam feedback em tempo real durante exercícios nem estrutura de IDE para terapeuta programar intervenções customizadas — limitação crítica para prática clínica proativa. O RehabSense avança ao combinar: (1) sensorização contínua multidedo de força/pressão (não apenas movimento), (2) feedback em tempo real durante exercícios, (3) IDE programável permitindo terapeuta desenhar protocolos personalizados sem conhecimento técnico, e (4) integração com protocolo SHAP internacionalmente reconhecido, viabilizando transição de abordagem meramente observacional para intervenção clínica estruturada e quantitativa.

### 3.4 Síntese dos Trabalhos Relacionados

A análise dos três trabalhos relacionados revela que enquanto existem avanços significativos em sensorização objetiva, portabilidade e validação clínica de sistemas de reabilitação de mão, permanecem lacunas críticas: (1) sistemas com mensuração de força multidedo ainda são raros e tipicamente caros ou não-portáveis; (2) plataformas de software que empoderem terapeuta a customizar protocolos sem intermediação técnica são praticamente inexistentes na literatura; (3) integração entre hardware sensorial, feedback em tempo real e análise longitudinal de dados clínicos carece de exemplos publicados de baixo custo e acessíveis em contextos de saúde pública. O RehabSense emerge como solução integrada que sintetiza as contribuições destes trabalhos — mensuração objetiva de força [1,2], portabilidade domiciliar [3,4] e captura contínua de dados [5,6] — enquanto preenche lacunas críticas através de IDE programável, sensores multidedo de baixo custo, e integração estruturada com protocolo clínico padronizado (SHAP). Esta combinação tem potencial de transformar reabilitação de preensão manual em contextos de saúde pública brasileira, onde acesso a tecnologias especializadas é severamente limitado.

### 3.5 Impacto de Custo e Escalabilidade em Tecnologias de Reabilitação

O custo de tecnologias assistivas constitui barreira crítica para democratização do acesso à reabilitação de qualidade, particularmente em países de renda média como o Brasil, onde o Sistema Único de Saúde (SUS) atende aproximadamente 75% da população [9]. A análise econômica dos sistemas revisados revela disparidades significativas que impactam diretamente sua viabilidade de implementação em larga escala.

**Análise Comparativa de Custos**

Os sistemas comerciais de reabilitação de mão apresentam estruturas de custo que os tornam proibitivos para instituições públicas de saúde. Em um país como o Brasil onde a renda média mensal é de $250 USD a compra de produtos especializados como estes se torna inviável. Estes custos não incluem despesas recorrentes de manutenção, calibração, atualização de software ou treinamento de profissionais de saúde tornando a vida das instituições de saúde ainda mais difíceis.

**Barreiras de Escalabilidade e Estratégias de Superação**

A escalabilidade de tecnologias de reabilitação enfrenta desafios técnicos, logísticos e regulatórios. Sistemas proprietários desenvolvidos por outras empresas apresentam necessidades de infraestrutura de suporte técnico especializado, limitando penetração em mercados emergentes. O modelo de negócio baseado em licenciamento de software e hardware integrado cria dependência de fornecedor único (vendor lock-in), impedindo customização local e aumentando custos de ciclo de vida.

O RehabSense adota arquitetura modular e aberta que facilita escalabilidade progressiva. A escolha do ESP32-C3 como microcontrolador principal oferece vantagens estratégicas: (1) disponibilidade global através de múltiplos distribuidores (Espressif, fabricantes de módulos terceirizados), (2) ecossistema de desenvolvimento maduro com ferramentas open-source (ESP-IDF, Arduino Core), (3) conformidade com regulamentações de emissão eletromagnética (FCC, CE) através de módulos pré-certificados, e (4) documentação técnica abrangente permitindo replicação por terceiros. A sensorização baseada em FSR 402 utiliza tecnologia estabelecida (Interlink Electronics/Sensitronics) com fornecedores alternativos disponíveis, mitigando riscos de descontinuação ou escassez.

A IDE programável desenvolvida em Electron + React garante portabilidade multiplataforma (Windows, macOS, Linux), eliminando barreiras de sistema operacional que afetam clínicas com infraestrutura computacional heterogênea. O backend em NestJS + PostgreSQL permite deployment em servidores on-premises de baixo custo ou serviços cloud com pricing flexível (AWS Lightsail, DigitalOcean Droplets), adequando-se a orçamentos de instituições públicas. A ausência de taxas de licenciamento de software reduz drasticamente o Total Cost of Ownership (TCO) em comparação com soluções proprietárias.

**Modelo de Implementação para Saúde Pública Brasileira**

A viabilidade econômica do RehabSense em contexto de saúde pública pode ser ilustrada através de cenário hipotético de implementação em rede municipal de reabilitação. Considere uma cidade de médio porte (200.000-500.000 habitantes) com 5 Centros Especializados em Reabilitação (CER) atendendo população com déficits de função manual. Investimento inicial para equipar cada CER com 10 unidades RehabSense (50 unidades totais) seria aproximadamente $2.500 USD ($50/unidade), contra $350.000-450.000 USD para sistemas comerciais equivalentes — redução de 99.4% em custo de aquisição. Recursos economizados poderiam ser realocados para contratação de terapeutas ocupacionais adicionais, ampliação de capacidade de atendimento ou programas de treinamento profissional.

## 4. Resultados e Discussão (Seção Futura)

\[Esta seção será o foco das próximas Sprints. Para esta entrega, deixe este título como um marcador de posição ou escreva um parágrafo sobre os **resultados esperados** com base na metodologia definida na Seção 3.\]

## 5. Conclusão (Seção Futura)

\[Esta seção será escrita na Sprint final, resumindo as contribuições do trabalho e apontando trabalhos futuros.\]

## Referências

[1] KURILLO, G.; BAJD, T.; KAMNIK, R.; ŽIGMAN, M. A kinematic model for determination of contact forces in the human hand during precision grasping. *Mechanism and Machine Theory*, v. 40, n. 3, p. 298-318, 2005.

[2] KURILLO, G.; ZUPAN, A.; BAJD, T. Force tracking system for the assessment of grip force control in patients with neuromuscular diseases. *Clinical Biomechanics*, v. 19, n. 10, p. 1014-1021, 2004.

[3] RADDER, B.; PRANGE-LASONDER, G. B.; KOTTINK, A. I. R.; HOLMBERG, J.; SLETTA, K.; et al. Home rehabilitation supported by a wearable soft-robotic device for improving hand function in older adults: A pilot randomized controlled trial. *PLOS ONE*, v. 14, n. 8, e0220544, 2019. DOI: 10.1371/journal.pone.0220544. Disponível em: https://doi.org/10.1371/journal.pone.0220544. Acesso em: 5 nov. 2025.

[4] KOTTINK, A. I. R.; PRANGE-LASONDER, G. B.; SCHURER, J. M.; BOS, F.; RIETMAN, J. S. Therapeutic Effect of a Soft Robotic Glove for Activities of Daily Living in People with Impaired Hand Strength: Protocol for a Multicenter Clinical Trial (IHand). *JMIR Research Protocols*, v. 11, n. 4, p. e34200, 5 abr. 2022. DOI: 10.2196/34200. Disponível em: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9019626/. Acesso em: 5 nov. 2025.

[5] KIM, G. J.; PARNANDI, A.; EVA, S.; SCHAMBRA, H. The use of wearable sensors to assess and treat the upper extremity after stroke: a scoping review. *Disability and Rehabilitation*, v. 44, n. 20, p. 6119-6138, out. 2022. DOI: 10.1080/09638288.2021.1957027. Disponível em: https://pubmed.ncbi.nlm.nih.gov/34328803/. Acesso em: 5 nov. 2025.

[6] DEMERS, M.; FUNG, K.; SUBRAMANIAN, S. K.; LEMAY, M.; ROBERT, M. T. Wearable Technology to Capture Arm Use of People with Stroke in Home and Community Settings: Feasibility and Early Insights on Motor Performance. *Physical Therapy*, v. 104, n. 2, 2 jan. 2024. DOI: 10.1093/ptj/pzad172. Disponível em: https://doi.org/10.1093/ptj/pzad172. Acesso em: 5 nov. 2025.

[7] FLINT REHAB. MusicGlove – Hand Therapy Device for Stroke Recovery. Irvine, CA, 2023. Disponível em: https://www.flintrehab.com/product/musicglove-clinic. Acesso em: 30 out. 2025.

[8] NEOFECT. RAPAEL Smart Glove – Product Brochure. Seul: Neofect Inc., 2023. Disponível em: https://content.neofect.com/en/wp-content/uploads/2016/03/RAPAEL-GLOVE-Brochure_Eng.pdf. Acesso em: 30 out. 2025.

[9] BRASIL precisa fortalecer indústria nacional de dispositivos médicos. *Portal Omni Hospitalar*, 31 out. 2025. Disponível em: https://omnihospitalar.com.br/2025/10/31/industria-dispositivos-medicos/. Acesso em: 3 nov. 2025.

</div>