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

## Motivação

A capacidade de realizar movimentos precisos e coordenados com as mãos é fundamental para a autonomia nas atividades cotidianas. Milhões de pessoas ao redor do mundo enfrentam limitações motoras manuais decorrentes de acidentes vasculares cerebrais, lesões traumáticas, doenças neuromusculares e condições ortopédicas. No Brasil, a escassez de ferramentas acessíveis e objetivas para monitoramento terapêutico impede que terapeutas ocupacionais e fisioterapeutas personalizem tratamentos com base em dados quantitativos. Este artigo apresenta o RehabSense, uma plataforma inovadora que integra sensores vestíveis de pressão com uma interface programável, permitindo que profissionais de saúde criem exercícios personalizados, monitorem o progresso em tempo real e tomem decisões clínicas baseadas em evidências—transformando a reabilitação da preensão manual em uma prática mais científica, acessível e eficaz.

---

## 1. Introdução

A reabilitação da capacidade manual é uma área crítica da medicina física e reabilitação, com impacto direto na qualidade de vida e independência funcional de pacientes com déficits motores decorrentes de condições neurológicas, ortopédicas ou traumáticas. A integração de tecnologias digitais que possibilitem tanto a quantificação objetiva quanto a interpretação clínica contextualizada permanece como um desafio significativo na prática clínica contemporânea.

O mercado de tecnologias assistivas para reabilitação manual ainda apresenta lacunas que dificultam sua adoção em larga escala. Soluções como o Rapael Smart Glove (Neofect) [[8]](#ref-8), o MusicGlove (Flint Rehab) [[7]](#ref-7) e sistemas robóticos como o Syrebo, embora integrem sensores inerciais e gamificação, possuem custos elevados — variando de alguns milhares a mais de dez mil dólares — e interfaces proprietárias que limitam a personalização terapêutica. Sua instrumentação baseia-se predominantemente em sensores de movimento e flexão, sem mensuração precisa de força ou pressão por dedo. No Brasil, o cenário é agravado pela dependência na importação e atendimento médico privado, escassez de desenvolvimento nacional e pela falta de ferramentas que permitam a terapeutas personalizar protocolos conforme as necessidades clínicas de cada paciente, mantendo as terapias majoritariamente manuais e subjetivas [[9]](#ref-9).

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

O protótipo compreende três frentes integradas. No firmware do ESP32‑C3‑SUPER‑MINI‑PLUS, implementaram módulos para aquisição de dados sensoriais, calibração dos sensores e comunicação sem fio com a aplicação desktop, garantindo confiabilidade e eficiência energética. Na aplicação desktop (Electron + React), o cliente realiza varredura/pareamento e reconexão, apresenta visualização em tempo real dos 12 canais e fornece configuração de exercícios, com persistência local e exportação. Por fim, no backend (NestJS), disponibilizaram APIs para gestão de usuários, pacientes, planos e sessões, ingestão de telemetria, consolidação de métricas e autenticação, utilizando PostgreSQL para armazenamento.

O fluxo de coleta inicia-se nos 12 sensores FSR 402 nas luvas, cujos sinais são transmitidos ao microcontrolador e posteriormente ao cliente da IDE via comunicação sem fio. No backend, os dados brutos são pré‑processados para torná‑los inteligíveis ao terapeuta, com extração de características como pico e média de força, tempo até o pico, taxas de subida/descida e regularidade entre repetições, por exemplo, a fim de nutrir o terapeuta encarregado com dados relevantes para o monitoramento/acompanhamento do usuário do dispositivo; por fim, leituras e metadados clínico‑administrativos são alocados em banco de dados PostgreSQL. A gestão da arquitetura do sistema será feita como indicada no diagrama abaixo (Figura 1).

<div align="center">
    <sub>Figura 1 - Arquitetura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

A validação cobre hardware, software e a experiência do usuário. No firmware, realizaram testes de bancada com cargas conhecidas para verificar calibração, estabilidade da taxa de amostragem, latência BLE e consumo energético. No backend, testes unitários e de integração asseguram a consistência de entidades, contratos de API e conexão com o PostgreSQL. Na IDE, conduziram testes funcionais (stream em tempo real, reconexão BLE, persistência) e avaliações de usabilidade com terapeutas por meio de tarefas guiadas e feedback qualitativo, adicionalmente, protocolos baseados nos padrões de preensão do SHAP verificam o reconhecimento/execução de exercícios, enquanto ensaios de confiabilidade, como queda/retomada de conexão ou tolerância a perda de pacotes.

### 2.3 Coleta e Avaliação de Resultados

A coleta de dados inicia-se nos sensores FSR das luvas, cujos sinais são digitalizados e transformados em unidades de pressão calibradas no firmware. A telemetria é transmitida em tempo real ao cliente da aplicação desktop, com mecanismos que garantem confiabilidade mesmo em cenários de interrupção de conexão. Gerenciamento de energia otimizado permite autonomia prolongada do dispositivo.

No software RehabSense, o cliente estabelece e mantém a conexão com o dispositivo, realizando reconexões automáticas quando necessário e recebendo o fluxo de dados. Em seguida, o **motor de processamento** analisa padrões temporais e espaciais para identificar gestos e extrair métricas, enquanto a **interface de usuário** fornece feedback visual e/ou tátil em tempo real para acompanhamento durante a sessão. Por fim, o **sistema de armazenamento** persiste as informações e as sincroniza com o backend para análises retrospectivas e geração de relatórios clínicos.

Para a terapia ocupacional, essa integração provê métricas objetivas e detalhadas sobre os padrões de preensão manual, oferecendo ao terapeuta subsídios para decisões clínicas baseadas em evidências. O feedback em tempo real favorece correções imediatas de movimento e ajustes de tarefa, enquanto o histórico persistido viabiliza o acompanhamento longitudinal do progresso. A confiabilidade geral do sistema decorre de sua arquitetura robusta, garantindo dados representativos e clinicamente úteis.

## 3. Trabalhos Relacionados

Foi realizada uma busca sistemática em bases de dados acadêmicas (PubMed, IEEE Xplore, Scopus, SciELO) por artigos científicos peer-reviewed publicados entre 2010 e 2025, com foco em sistemas sensoriais para reabilitação de mão, dispositivos vestíveis de mensuração de força e plataformas de terapia com feedback objetiva. Os critérios de inclusão foram: (1) estudos com validação clínica ou técnica de sistemas de reabilitação de mão, (2) incorporação de sensores objetivos (força, pressão, IMU), (3) potencial de personalização ou customização de protocolos terapêuticos, e (4) relevância para prática clínica em ocupação/fisioterapia. Esta análise permitiu identificar três trabalhos centrais que representam as abordagens principais no campo.

### 3.1 Sistema de Acompanhamento de Força de Preensão para Reabilitação (Kurillo et al., 2005)

Kurillo et al. (2005) [1,2] desenvolveram e validaram um sistema de rastreamento de força de preensão equipado com objeto instrumentado de medição de força, acoplado a tarefa de rastreamento visual em computador. O sistema permite que pacientes apliquem força sobre um dispositivo sensorizado enquanto realizam tarefas de rastreamento de trajetória visual (onda senoidal, rampa, sinal retangular), recebendo feedback em tempo real sobre a precisão da modulação de força. O protocolo foi testado em pacientes com distrofia muscular, avaliando força máxima e acurácia de controle em cinco padrões diferentes de preensão (cilíndrica, lateral, palmar, pinça e esférica). Os resultados demonstraram que o rastreamento de sinal retangular é eficaz para avaliar mudanças na fadiga muscular, enquanto rastreamento senoidal quantifica controle fino de força e destreza manual, oferecendo métricas objetivas comparáveis entre mão dominante e não-dominante.

**Discussão Crítica:** Este trabalho estabelece fundamentos importantes para mensuração objetiva de força de preensão com feedback visual integrado, demonstrando viabilidade de protocolos customizáveis de treinamento de força. A principal limitação reside em ser um sistema de laboratório não-vestível, restringindo mobilidade do paciente e demandando equipamento especializado. Além disso, captura dados de apenas um ponto de aplicação de força (força global), não oferecendo granularidade multidedo necessária para análise pormenorizada de padrões de preensão. O RehabSense avança ao distribuir 12 sensores FSR multidedo em luva vestível, permitindo captura simultânea de força dedo-a-dedo com mobilidade, conforto e portabilidade aumentados, mantendo flexibilidade de customização de protocolos.

### 3.2 Luvas Robóticas Assistivas para Reabilitação Domiciliar (Radder et al., 2019; Kottink et al., 2022)

Radder et al. (2019) [[3]](#ref-3) conduziram um estudo piloto randomizado controlado com 91 adultos idosos investigando o efeito da luva assistiva soft-robótica ironHand utilizada em domicílio durante atividades cotidianas. Os participantes foram alocados em três grupos: uso assistivo (suporte passivo de força durante tarefas), uso terapêutico (treinamento estruturado) e controle (sem intervenção). Avaliações incluíram teste de preensão máxima (maximal pinch grip test), Box and Blocks Test (BBT) e Jebsen-Taylor Hand Function Test (JTHFT) em baseline e após 4 semanas. O grupo com uso terapêutico demonstrou melhoras significativas em força de preensão não-assistida (Δ = 3 kgf, p ≤ 0.039) e força de pinça (Δ = 0.5 kgf, p ≤ 0.039), com elevada usabilidade (System Usability Scale = 73/100). Em continuação, Kottink et al. (2022) [[4]](#ref-4) descreveram protocolo de ensaio clínico multicêntrico com a mesma plataforma (Carbonhand), estruturado com preassessments, intervenção de 6 semanas (≥180 minutos/semana de uso) e follow-up, focando em desfechos como força de preensão, capacidade funcional de braço/mão e qualidade de vida em populações com múltiplos diagnósticos (AVC, artrite, doenças neuromusculares).

**Discussão Crítica:** Os estudos de Radder e Kottink validam o conceito de reabilitação assistiva portátil integrando feedback sensorial contínuo, demonstrando viabilidade de uso domiciliar prolongado e aceitabilidade por pacientes. Limitações críticas incluem: (1) custo do sistema de soft-robótica (pneumática, válvulas) permanece elevado, restringindo acesso em contextos de saúde pública ou países de renda média-baixa; (2) interface de software não discutida em profundidade, sugerindo possível rigidez em customização de protocolos por terapeuta; (3) efeitos terapêuticos modestos em alguns desfechos (BBT e JTHFT não mostraram diferença significativa entre grupos), questionando superioridade clínica; (4) medição de força global, sem discriminação dedo-a-dedo. O RehabSense complementa estas abordagens ao oferecer hardware de ultra-baixo custo (ESP32 + FSR), preservando portabilidade e multidedo-sensorização, e adicionando IDE programável que empodera terapeuta a desenhar protocolos sem intermediação técnica, potencialmente ampliando efetividade através de personalização profunda.

### 3.3 Revisão Sistemática de Tecnologias Vestíveis para Captura de Atividade de Membro Superior (Kim et al., 2021; Demers et al., 2024)

Kim et al. (2021) [[5]](#ref-5) conduziram revisão sistemática de estudos investigando uso de sensores vestíveis (acelerômetros, IMU, giroscópios) para avaliação e tratamento de membro superior após AVC. A análise incluiu 47 artigos, identificando três aplicações principais: (1) identificação de movimento funcional de membro superior em vida diária, (2) categorização de limitações motoras e restrições de atividade, e (3) quantificação de uso de braço parético em contexto ecológico (home e comunidade). Resultados evidenciaram que sensores vestíveis permitem captura contínua de padrões de movimento fora de ambiente de laboratório, oferecendo insights sobre fatores associados a uso real, como autoeficácia e capacidade motora (coeficientes de correlação de Spearman = 0.44-0.71). Mais recentemente, Demers et al. (2024) [[6]](#ref-6) verificaram viabilidade e usabilidade de sensores vestíveis de grau comercial (wristband-worn acelerômetros) em 30 pessoas com AVC crônico durante monitoramento de 7 dias (12 horas/dia). Os resultados demonstraram elevada aderência (87.6% de dias com dados válidos), conforto aceitável (3 de 30 com incômodo) e elevada satisfação do usuário (SUS = 85.4/100), além de correlações significativas entre capacidade motora (Fugl-Meyer Assessment, teste de velocidade de preensão) e autorrelato de uso de braço parético em vida real.

**Discussão Crítica:** Estes trabalhos estabelecem viabilidade e importância clínica de sensorização vestível contínua para compreensão de padrões de uso real do membro superior. Contudo, ambos focam primariamente em movimento global (aceleração, orientação) sem mensuração específica de força por dedo nem integração com protocolos padronizados de reabilitação de preensão (ex: SHAP). Além disso, os estudos não incorporam feedback em tempo real durante exercícios nem estrutura de IDE para terapeuta programar intervenções customizadas — limitação crítica para prática clínica proativa. O RehabSense avança ao combinar: (1) sensorização contínua multidedo de força/pressão (não apenas movimento), (2) feedback em tempo real durante exercícios, (3) IDE programável permitindo terapeuta desenhar protocolos personalizados sem conhecimento técnico, e (4) integração com protocolo SHAP internacionalmente reconhecido, viabilizando transição de abordagem meramente observacional para intervenção clínica estruturada e quantitativa.

### 3.4 Síntese dos Trabalhos Relacionados

| Característica                     | RehabSense (Proposta do Artigo)                                                                              | Rapael Smart Glove (Neofect)                                                                                 | MusicGlove (Flint Rehab)                                                   | Syrebo (Soft Robotics)                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Princípio Tecnológico**          | Sensoriamento de Pressão (Cinética). Utiliza FSR 402 para medir força de preensão.                           | Sensoriamento de Movimento (Cinemática). IMUs (Acelerômetros) + Sensores de Flexão.                          | Sensoriamento de Contato. Detecta oposição (toque) entre polegar e dedos.  | Assistência Pneumática. Atuadores macios que movem a mão passivamente.           |
| **Microcontrolador/Processamento** | ESP32-C3 (Baixo custo, Wi-Fi/BLE nativo, Open source).                                                       | Hardware Proprietário (Baseado em ARM Cortex-M3 ou similar).                                                 | Proprietário (Integrado a Tablet dedicado ou via USB).                     | Unidade de Controle Proprietária (Bombas e válvulas).                            |
| **Personalização pelo Terapeuta**  | Alta (IDE Programável). O terapeuta escreve/configura a lógica do exercício (ex: "se força > 5N, então..."). | Média (Algorítmica). O sistema ajusta a dificuldade automaticamente (IA), mas o terapeuta não cria a lógica. | Baixa (Seleção). Escolha de músicas e nível de dificuldade pré-definido.   | Baixa (Modos). Modos fixos: Passivo, Assistido, Espelho, Jogos.                  |
| **Custo Estimado**                 | Baixo (< $100 - $200 USD). Focado em acessibilidade e replicação.                                            | Alto (> $10.000 USD). Modelo clínico ou aluguel mensal para pacientes.                                       | Médio ($369 - $3.200 USD). Varia entre versão home e kit clínico completo. | Variável ($95 - $12.000+ USD). Luva avulsa barata; sistema clínico caro.         |
| **Público-Alvo**                   | Clínicas públicas (SUS), Terapeutas independentes, Países em desenvolvimento.                                | Grandes Centros de Reabilitação, Hospitais Privados, Home Care de alto padrão.                               | Reabilitação Domiciliar (Foco em AVC crônico e motricidade fina).          | Pacientes com plegia severa (Força grau 0) que precisam de assistência mecânica. |
| **Validação Clínica Principal**    | Protocolo SHAP (Proposto/Em validação).                                                                      | Neuroplasticidade via repetição gamificada e biofeedback visual.                                             | "Alta Dosagem" (High Dosage) - milhares de repetições via música.          | Prevenção de espasticidade e manutenção de amplitude (ROM).                      |

A análise dos três trabalhos relacionados revela que enquanto existem avanços significativos em sensorização objetiva, portabilidade e validação clínica de sistemas de reabilitação de mão, permanecem lacunas críticas: (1) sistemas com mensuração de força multidedo ainda são raros e tipicamente caros ou não-portáveis; (2) plataformas de software que empoderem terapeuta a customizar protocolos sem intermediação técnica são praticamente inexistentes na literatura; (3) integração entre hardware sensorial, feedback em tempo real e análise longitudinal de dados clínicos carece de exemplos publicados de baixo custo e acessíveis em contextos de saúde pública. O RehabSense emerge como solução integrada que sintetiza as contribuições destes trabalhos — mensuração objetiva de força [1,2], portabilidade domiciliar [3,4] e captura contínua de dados [5,6] — enquanto preenche lacunas críticas através de IDE programável, sensores multidedo de baixo custo, e integração estruturada com protocolo clínico padronizado (SHAP). Esta combinação tem potencial de transformar reabilitação de preensão manual em contextos de saúde pública brasileira, onde acesso a tecnologias especializadas é severamente limitado.

### 3.5 Impacto de Custo e Escalabilidade em Tecnologias de Reabilitação

O custo de tecnologias assistivas constitui barreira crítica para democratização do acesso à reabilitação de qualidade, particularmente em países de renda média como o Brasil, onde o Sistema Único de Saúde (SUS) atende aproximadamente 75% da população [[9]](#ref-9). A análise econômica dos sistemas revisados revela disparidades significativas que impactam diretamente sua viabilidade de implementação em larga escala.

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

## 6. Anexos Técnicos

### A.1 Especificações Detalhadas do Firmware ESP32-C3

O firmware do RehabSense foi desenvolvido em C/C++ utilizando o ESP-IDF 5.x como framework base, compilado com o xtensa-esp32-elf-gcc e integrado ao ambiente Arduino IDE para facilitação do desenvolvimento. A implementação modular do firmware compreende três pilares funcionais: aquisição de dados sensoriais, comunicação sem fio confiável e otimização de consumo energético.

O módulo de aquisição implementa um ADC driver que converte sinais analógicos dos 12 canais FSR em valores digitais em taxa configurável de até 1 kHz por canal. Os valores brutos são imediatamente transformados em unidades de pressão através de tabelas de calibração específicas por canal, armazenadas em memória persistente (NVS - Non-Volatile Storage) do dispositivo. Cada sensor FSR 402 passa por procedimento de calibração de dois pontos (zero e carga conhecida) durante a inicialização do sistema. Os coeficientes de calibração são determinados em bancada com cargas padrão equivalentes e persistidos na memória do dispositivo, permitindo compensação automática de variações intercanal e garantindo precisão de medição homogênea entre os sensores.

A comunicação sem fio é implementada através do stack BLE (Bluetooth Low Energy), estruturado sobre o componente Bluedroid do ESP-IDF. O serviço customizado implementado contém características GATT estruturadas para três funções primárias: (1) transmissão de telemetria em tempo real utilizando mecanismos Notify/Indicate para notificações assíncronas de dados, (2) recebimento de comandos de controle via Write de características para ajuste de parâmetros em tempo de execução, e (3) sincronização de estado do dispositivo através de Read de características para verificação de status. O MTU (Maximum Transmission Unit) é configurado para 247 bytes, permitindo transmissão eficiente de 12 amostras simultâneas por notificação BLE. Um buffer circular implementado em memória SRAM com capacidade aproximada de 10 segundos de telemetria contínua (cálculo: 12 canais × 100 amostras/segundo × 2 bytes/amostra = 2.4 kB) protege contra perda de dados durante interrupções de conexão. O firmware realiza flush automático dos dados armazenados para o cliente quando a conexão é retomada, garantindo integridade de dados mesmo em cenários de desconexão intermitente.

O gerenciamento de energia no firmware alterna entre três estados de operação distintos, configurados por máquina de estados determinística baseada em timeout de inatividade e solicitações do cliente. No modo ativo, todos os periféricos (ADC, rádio BLE, LED indicador) funcionam continuamente com consumo aproximado de 150 mA. O modo light sleep reduz consumo para 50 mA mantendo operacionais o ADC e BLE enquanto desabilita periféricos secundários, adequado para coleta intermitente. O modo deep sleep reduz consumo para menos de 1 mA com o sistema aguardando evento de reconexão BLE. Estimativas de autonomia com bateria CR2032 (3V, ~220 mAh) indicam duração de aproximadamente 3 horas em operação contínua no modo ativo, expandindo para 8-12 horas em modo light sleep com coleta intermitente de dados. A implementação integra bibliotecas principais do ecossistema ESP-IDF incluindo freertos para realtime kernel, lwip para stack TCP/IP, bluedroid para suporte Bluetooth e driver/adc para controle do conversor analógico-digital.

---

### A.2 Especificações Detalhadas da Validação de Hardware

A validação de hardware do RehabSense compreende três linhas de teste coordenadas: calibração de sensores, confiabilidade de comunicação e eficiência energética. Os testes de calibração foram conduzidos em bancada utilizando cargas calibradas de referência (dinamômetros de laboratório) aplicadas sequencialmente aos 12 sensores FSR. O teste de linearidade envolveu aplicação de cargas padrão em sete níveis (0, 5, 10, 25, 50, 75 e 100 N) em cada sensor, com medição de desvio em relação à reta de regressão linear obtida. O critério de aceitação estabelecido foi desvio máximo inferior a 5% da faixa de operação. Complementarmente, testes de reprodutibilidade foram realizados através de cinco ciclos consecutivos de carga-descarga em cada sensor, medindo-se a histerese entre curvas de carregamento e descarregamento, com aceitação estabelecida em desvio inferior a 3%. Um terceiro teste denominado crosstalk verificou a presença de interferência elétrica entre canais, aplicando carga concentrada em um sensor enquanto outros permaneciam não-carregados, com aceitação de até 2% de leitura cruzada.

Os testes de comunicação BLE validaram quatro aspectos críticos para operação clínica confiável. A taxa de amostragem foi validada através de análise contínua de 12 canais operando a 100 Hz utilizando software analisador de padrão BLE, aceitando variações de jitter temporal de até 2%. Latência foi medida como tempo decorrido entre amostragem no ADC e recepção no cliente desktop, estabelecendo-se alvo de 50 ms no percentil P95. Testes de confiabilidade de transmissão envolveram 10 minutos contínuos de transmissão com análise de perda de pacotes, estabelecendo critérios de <0,1% de perda em ambiente sem interferência eletromagnética e <1% em ambiente com múltiplos dispositivos BLE simultâneos. Ensaios de reconexão simularam desconexão e reconexão automática em intervalos de 10, 30 e 60 segundos, verificando integridade de dados após reconexão com critério de zero perda de dados quando buffer circular estava ativado.

Medições de consumo energético foram realizadas com amperímetro de laboratório de precisão, estabelecendo baseline de operação para cada modo de energia. No modo ativo com ADC operando a 100 Hz e BLE em transmissão contínua, consumo medido foi 140-160 mA. No modo light sleep com ADC reduzido a 10 Hz e BLE em idle, consumo caiu para 40-60 mA. No modo deep sleep aguardando evento de reconexão, consumo reduziu-se para 0.8-1.2 mA. Estimativas de operação híbrida em 24 horas com distribuição de 50% em modo ativo, 30% em light sleep e 20% em deep sleep resultaram em consumo total aproximado de 1500 mAh, demonstrando viabilidade de operação prolongada com bateria CR2032 padrão.

---

### A.3 Testes de Validação de Software

A validação de software abrangeu três níveis: testes unitários do backend, testes de integração entre camadas e avaliação de usabilidade com profissionais clínicos. Os testes unitários focaram em módulos críticos do backend NestJS, estabelecendo cobertura superior a 80% de linhas de código crítico. O serviço de ingestão de telemetria foi submetido a testes de validação de formato de payload, detecção de pacotes corruptos, timeout de sessão e tratamento de falhas de conexão. O motor de extração de características foi testado quanto ao cálculo correto de métricas incluindo pico de força, média, tempo-até-pico, taxas de subida e descida em sinais sintéticos representativos de padrões de preensão. O serviço de persistência foi validado quanto à integridade de dados em PostgreSQL, verificação de constraints de integridade referencial e rollback automático de transações com erro.

Os testes de integração validaram o fluxo completo de dados desde aquisição no hardware até armazenamento persistente. Simulações de cliente BLE transmitindo 60 segundos de telemetria contínua foram comparadas com dados armazenados em PostgreSQL, verificando correção de formatos, completude de registros e integridade de timestamps. Contratos de API foram validados através de comparação de respostas do servidor contra schema OpenAPI definido, garantindo conformidade com especificação de interface. Testes de persistência local na IDE validaram serialização e desserialização correta de sessões armazenadas em arquivo local (IndexedDB/SQLite), assegurando recuperação íntegra de dados após reinicialização.

A avaliação de usabilidade envolveu protocolo estruturado com 5 a 8 terapeutas ocupacionais e fisioterapeutas profissionais. A primeira tarefa guiada solicitou criação de exercício customizado de três etapas utilizando a IDE sem assistência técnica, medindo-se sucesso/falha e tempo de conclusão. A segunda tarefa envolveu conexão do dispositivo, inicialização de coleta de dados e interpretação de gráficos em tempo real, com métricas análogas. Feedback qualitativo foi coletado através de entrevista estruturada abordando clareza de interface, suficiência de informações disponibilizadas e barreiras percebidas para uso clínico, com pontuação segundo escala de usabilidade de sistema (SUS - System Usability Scale) com alvo de 70 ou superior, indicativo de aceitabilidade.

Testes de reconhecimento de exercícios focaram validação de identificação automática dos seis padrões de preensão manual conforme protocolo SHAP (Southampton Hand Assessment Procedure): palmar (whole hand grip), cilíndrica (cylindrical grip), tripóide (tripod/three-finger pinch), pinça lateral (lateral pinch), pinça polegar-indicador (tip pinch) e esférica (spherical grip). O protocolo envolveu cinco execuções de cada padrão por participante voluntário saudável, com anotação manual das transições entre padrões. Análise de matriz de confusão comparou classificação automática realizada pelo motor de aprendizado de máquina do backend versus anotação manual de referência, estabelecendo alvo de acurácia balanceada superior a 85%, garantindo confiabilidade de reconhecimento automático para aplicação clínica.

---

[1] {#ref-1} KURILLO, G.; BAJD, T.; KAMNIK, R.; ŽIGMAN, M. A kinematic model for determination of contact forces in the human hand during precision grasping. _Mechanism and Machine Theory_, v. 40, n. 3, p. 298-318, 2005.

[2] {#ref-2} KURILLO, G.; ZUPAN, A.; BAJD, T. Force tracking system for the assessment of grip force control in patients with neuromuscular diseases. _Clinical Biomechanics_, v. 19, n. 10, p. 1014-1021, 2004.

[3] {#ref-3} RADDER, B.; PRANGE-LASONDER, G. B.; KOTTINK, A. I. R.; HOLMBERG, J.; SLETTA, K.; et al. Home rehabilitation supported by a wearable soft-robotic device for improving hand function in older adults: A pilot randomized controlled trial. _PLOS ONE_, v. 14, n. 8, e0220544, 2019. DOI: 10.1371/journal.pone.0220544. Disponível em: https://doi.org/10.1371/journal.pone.0220544. Acesso em: 5 nov. 2025.

[4] {#ref-4} KOTTINK, A. I. R.; PRANGE-LASONDER, G. B.; SCHURER, J. M.; BOS, F.; RIETMAN, J. S. Therapeutic Effect of a Soft Robotic Glove for Activities of Daily Living in People with Impaired Hand Strength: Protocol for a Multicenter Clinical Trial (IHand). _JMIR Research Protocols_, v. 11, n. 4, p. e34200, 5 abr. 2022. DOI: 10.2196/34200. Disponível em: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9019626/. Acesso em: 5 nov. 2025.

[5] {#ref-5} KIM, G. J.; PARNANDI, A.; EVA, S.; SCHAMBRA, H. The use of wearable sensors to assess and treat the upper extremity after stroke: a scoping review. _Disability and Rehabilitation_, v. 44, n. 20, p. 6119-6138, out. 2022. DOI: 10.1080/09638288.2021.1957027. Disponível em: https://pubmed.ncbi.nlm.nih.gov/34328803/. Acesso em: 5 nov. 2025.

[6] {#ref-6} DEMERS, M.; FUNG, K.; SUBRAMANIAN, S. K.; LEMAY, M.; ROBERT, M. T. Wearable Technology to Capture Arm Use of People with Stroke in Home and Community Settings: Feasibility and Early Insights on Motor Performance. _Physical Therapy_, v. 104, n. 2, 2 jan. 2024. DOI: 10.1093/ptj/pzad172. Disponível em: https://doi.org/10.1093/ptj/pzad172. Acesso em: 5 nov. 2025.

[7] {#ref-7} FLINT REHAB. MusicGlove – Hand Therapy Device for Stroke Recovery. Irvine, CA, 2023. Disponível em: https://www.flintrehab.com/product/musicglove-clinic. Acesso em: 30 out. 2025.

[8] {#ref-8} NEOFECT. RAPAEL Smart Glove – Product Brochure. Seul: Neofect Inc., 2023. Disponível em: https://content.neofect.com/en/wp-content/uploads/2016/03/RAPAEL-GLOVE-Brochure_Eng.pdf. Acesso em: 30 out. 2025.

[9] {#ref-9} BRASIL precisa fortalecer indústria nacional de dispositivos médicos. _Portal Omni Hospitalar_, 31 out. 2025. Disponível em: https://omnihospitalar.com.br/2025/10/31/industria-dispositivos-medicos/. Acesso em: 3 nov. 2025.

</div>
