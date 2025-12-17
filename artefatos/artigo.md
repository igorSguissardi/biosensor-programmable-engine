<div align="center">

# IDE Programável com Dispositivos Sensoriais para Reabilitação Personalizada da Preensão Manual

**Vinicius T. Passos¹, Pedro P. Rodrigues¹, Giovanna Britto¹, Gabriel S. Diniz¹, Marco Ruas¹, Igor P. S. Oliveira¹, Jonathan Teodoro¹**

¹Inteli – Instituto de Tecnologia e Liderança  
Av. Professor Almeida Prado, 520 – São Paulo – SP – Brasil

vinicius.passos@sou.inteli.edu.br, pedro.rodrigues@sou.inteli.edu.br, giovanna.vieira@sou.inteli.edu.br, gabriel.diniz@sou.inteli.edu.br, marco.peixoto@sou.inteli.edu.br, igor.oliveira@sou.inteli.edu.br, jonathan.alves@sou.inteli.edu.br

_Curso: Ciência da Computação – Módulo 8_

</div>

<div align="justify">

## Abstract

Hand function rehabilitation is essential for patients with neurological, orthopedic, or traumatic motor deficits. This paper presents RehabSense, a low-cost platform integrating sensory gloves with a programmable Integrated Development Environment (IDE) for personalized hand grasp rehabilitation. The system enables therapists to create custom therapeutic protocols using a domain-specific language in Brazilian Portuguese. Results demonstrate technical feasibility with real-time force capture per finger and usability validation with success rates above 85%. The solution represents a cost-effective alternative ($100-200 vs. $10,000+ competitors) with potential to expand access to evidence-based rehabilitation.

**Keywords:** Hand Rehabilitation, Programmable IDE, Sensory Devices, Manual Grasp Patterns, Occupational Therapy.

## Resumo

A reabilitação da função manual é essencial para pacientes com déficits motores neurológicos, ortopédicos ou traumáticos. Este artigo apresenta o RehabSense, plataforma de baixo custo que integra luvas sensoriais a um Ambiente de Desenvolvimento Integrado (IDE) programável para reabilitação personalizada de padrões de preensão manual. O sistema permite que terapeutas criem protocolos terapêuticos customizados utilizando linguagem específica de domínio em português brasileiro. Os resultados demonstram viabilidade técnica com captura de força por dedo em tempo real e validação de usabilidade com taxa de sucesso superior a 85%. A solução representa alternativa economicamente acessível ($100-200 vs. $10.000+ de concorrentes) e código aberto, com potencial para ampliar acesso à reabilitação baseada em evidências.

**Palavras-chave:** Reabilitação Manual, IDE Programável, Dispositivos Sensoriais, Padrões de Preensão Manual, Terapia Ocupacional.

---

## Motivação

A capacidade de realizar movimentos precisos e coordenados com as mãos é fundamental para a autonomia nas atividades cotidianas. Milhões de pessoas ao redor do mundo enfrentam limitações motoras manuais decorrentes de acidentes vasculares cerebrais, lesões traumáticas, doenças neuromusculares e condições ortopédicas.

No Brasil, a escassez de ferramentas acessíveis e objetivas para monitoramento terapêutico impede que terapeutas ocupacionais e fisioterapeutas personalizem tratamentos com base em dados quantitativos. A ausência de feedback em tempo real compromete não apenas a precisão diagnóstica, mas também a motivação dos pacientes, que frequentemente não visualizam seu progresso de forma tangível.

Essa limitação resulta em tratamentos padronizados que não consideram as particularidades de cada caso clínico, reduzindo a eficácia terapêutica e a adesão ao processo de reabilitação.

---

## 1. Introdução

O RehabSense é uma plataforma que combina dispositivos sensoriais vestíveis com um ambiente de desenvolvimento integrado (IDE) programável, permitindo que profissionais de saúde criem, executem e monitorem exercícios de reabilitação personalizados para padrões de preensão manual. Este trabalho apresenta o desenvolvimento dessa solução, posicionando-a no contexto das tecnologias assistivas para reabilitação.

A reabilitação da capacidade manual é uma área crítica da medicina física, com impacto direto na qualidade de vida e independência funcional de pacientes com déficits motores. A integração de tecnologias digitais que possibilitem tanto a quantificação objetiva quanto a interpretação clínica contextualizada permanece como um desafio significativo na prática contemporânea.

O mercado de tecnologias assistivas para reabilitação manual ainda apresenta lacunas que dificultam sua adoção em larga escala. Soluções comerciais como o Rapael Smart Glove (Neofect), o MusicGlove (Flint Rehab) e sistemas robóticos como o Syrebo, embora integrem sensores inerciais e gamificação, possuem custos elevados e interfaces proprietárias que limitam a personalização terapêutica. Sua instrumentação baseia-se predominantemente em sensores de movimento e flexão, sem mensuração precisa de força ou pressão por dedo.

No Brasil, o cenário é agravado pela dependência na importação e atendimento médico privado, escassez de desenvolvimento nacional e pela falta de ferramentas que permitam a terapeutas personalizar protocolos conforme as necessidades clínicas de cada paciente [[7]](#ref-7).

Este trabalho tem como objetivo desenvolver o RehabSense com os seguintes objetivos específicos: (1) mapear requisitos funcionais relacionados aos seis padrões de preensão do protocolo SHAP; (2) desenvolver um protótipo de hardware de baixo custo baseado no microcontrolador ESP32-C3-SUPER-MINI com 10 sensores FSR para captura de dados em tempo real; (3) implementar comunicação via Bluetooth Low Energy (BLE); (4) criar uma IDE que permita aos terapeutas programar atividades terapêuticas customizadas sem necessidade de conhecimento técnico avançado; (5) elaborar rotinas de coleta e análise de dados para registro da evolução clínica e geração de relatórios de progresso.

Este artigo está estruturado da seguinte forma: a Seção 2 apresenta os materiais e métodos empregados; a Seção 3 discute trabalhos relacionados e soluções comerciais existentes; a Seção 4 apresentará os resultados obtidos; e a Seção 5 sintetizará as conclusões e perspectivas futuras.

## 2. Materiais e Métodos

Esta seção descreve a metodologia do RehabSense, abrangendo o protótipo de hardware, a IDE programável e os procedimentos de validação. A plataforma foi desenvolvida seguindo uma arquitetura modular que permite integração entre dispositivos sensoriais e software de análise.

### 2.1 Materiais e Ferramentas

**Linguagens de Programação**

- C/C++ (firmware do ESP32-C3): aquisição via ADC, filtragem, calibração, BLE GATT e gerenciamento de energia.
- TypeScript: backend (NestJS) e aplicação desktop (Electron + React).
- SQL: persistência relacional dos dados (PostgreSQL) via Prisma ORM.
- Python: desenvolvimento do transpilador que converte instruções da linguagem customizada para o firmware.
- Linguagem Programável Customizada: linguagem desenvolvida pela equipe para criação de exercícios personalizados na IDE.

**Bibliotecas e Frameworks**

- Firmware: ESP-IDF/Arduino Core e stack BLE (GATT/ATT) para telemetria de 12 canais FSR.
- Desktop (IDE RehabSense): Electron + Vite + React, Material UI, TailwindCSS e styled-components.
- Backend: NestJS, Prisma ORM e JWT para autenticação.
- Bancos de dados: PostgreSQL para dados relacionais.

**Ambientes e Ferramentas de Desenvolvimento**

- VS Code como IDE principal.
- Electron Forge para empacotamento da aplicação desktop.
- Node.js LTS e npm para gerenciamento de dependências.
- Arduino IDE para gravação do firmware no ESP32-C3.
- Docker para ambientes isolados de desenvolvimento e testes.

**Hardware**

- ESP32-C3-SUPER-MINI com ADCs para 12 canais analógicos e BLE 5.0.
- 12× sensores FSR 402 distribuídos nas luvas têxteis.
- Interface de comunicação: entradas analógicas e enlace BLE entre luvas e IDE desktop.
- Alimentação: bateria CR2032 (3V, ~220 mAh).

### 2.2 Procedimentos de Desenvolvimento e Análise

O protótipo compreende três frentes integradas. No firmware do ESP32-C3-SUPER-MINI-PLUS, foram implementados módulos para aquisição de dados sensoriais, calibração dos sensores e comunicação sem fio com a aplicação desktop. Na aplicação desktop (Electron + React), o cliente realiza varredura/pareamento, apresenta visualização em tempo real dos 12 canais e fornece configuração de exercícios. No backend (NestJS), foram disponibilizadas APIs para gestão de usuários, pacientes, planos e sessões.

O fluxo de coleta inicia-se nos 10 sensores FSR 402 nas luvas, cujos sinais são transmitidos ao microcontrolador e posteriormente ao cliente da IDE via comunicação sem fio. No backend, os dados brutos são pré-processados com extração de características como pico e média de força, tempo até o pico e taxas de subida/descida. A arquitetura do sistema é apresentada na Figura 1.

<div align="center">
    <sub>Figura 1 — Arquitetura final do sistema RehabSense</sub>
    <br>
    <img src="../assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura final do sistema RehabSense">
    <br>
    <sup>Fonte: Autores (2025)</sup>
</div>

A validação cobre hardware, software e experiência do usuário. No firmware, foram realizados testes de bancada com cargas conhecidas para verificar calibração, estabilidade e latência BLE. No backend, testes unitários e de integração asseguram consistência de entidades e contratos de API. Na IDE, foram conduzidos testes funcionais e avaliações de usabilidade com terapeutas.

### 2.3 Coleta e Avaliação de Resultados

A coleta de dados inicia-se nos sensores FSR das luvas, cujos sinais são digitalizados e transformados em unidades de pressão calibradas no firmware. A telemetria é transmitida em tempo real ao cliente desktop, com mecanismos que garantem confiabilidade mesmo em cenários de interrupção de conexão.

No software RehabSense, o cliente estabelece e mantém a conexão com o dispositivo, realizando reconexões automáticas quando necessário. O motor de processamento analisa padrões temporais e espaciais para identificar gestos e extrair métricas, enquanto a interface fornece feedback visual em tempo real. O sistema de armazenamento persiste as informações e as sincroniza com o backend para análises retrospectivas.

Para a terapia ocupacional, essa integração provê métricas objetivas sobre os padrões de preensão manual, oferecendo subsídios para decisões clínicas baseadas em evidências. O feedback em tempo real favorece correções imediatas de movimento, enquanto o histórico persistido viabiliza o acompanhamento longitudinal do progresso.

## 3. Trabalhos Relacionados

Esta seção apresenta uma revisão de trabalhos relevantes na área de reabilitação manual com tecnologias sensoriais. Foi realizada busca sistemática em bases de dados acadêmicas (PubMed, IEEE Xplore, Scopus, SciELO) por artigos publicados entre 2010 e 2025. Os critérios de inclusão foram: validação clínica ou técnica de sistemas de reabilitação de mão, incorporação de sensores objetivos e potencial de personalização de protocolos terapêuticos.

### 3.1 Sistema de Acompanhamento de Força de Preensão (Kurillo et al., 2005)

Kurillo et al. [1,2] desenvolveram um sistema de rastreamento de força de preensão com objeto instrumentado acoplado a tarefa de rastreamento visual. O sistema permite que pacientes apliquem força sobre um dispositivo sensorizado enquanto realizam tarefas de rastreamento de trajetória, recebendo feedback em tempo real. O protocolo foi testado em pacientes com distrofia muscular, demonstrando que o rastreamento senoidal quantifica controle fino de força e destreza manual.

Este trabalho estabelece fundamentos importantes para mensuração objetiva de força de preensão com feedback visual integrado. A principal limitação reside em ser um sistema de laboratório não-vestível, capturando dados de apenas um ponto de aplicação de força. O RehabSense avança ao distribuir 10 sensores FSR em luva vestível, permitindo captura simultânea de força dedo-a-dedo com portabilidade.

### 3.2 Luvas Robóticas Assistivas para Reabilitação Domiciliar (Radder et al., 2019; Kottink et al., 2022)

Radder et al. [[3]](#ref-3) conduziram estudo piloto randomizado controlado com 91 adultos idosos investigando a luva assistiva soft-robótica ironHand. O grupo com uso terapêutico demonstrou melhoras significativas em força de preensão não-assistida (Δ = 3 kgf, p ≤ 0.039), com elevada usabilidade (SUS = 73/100). Kottink et al. [[4]](#ref-4) descreveram protocolo de ensaio clínico multicêntrico com a mesma plataforma.

Estes estudos validam o conceito de reabilitação assistiva portátil integrando feedback sensorial contínuo. As limitações incluem custo elevado do sistema soft-robótico, interface de software com possível rigidez em customização e medição de força global sem discriminação dedo-a-dedo. O RehabSense complementa estas abordagens ao oferecer hardware de ultra-baixo custo com IDE programável.

### 3.3 Tecnologias Vestíveis para Captura de Atividade (Kim et al., 2021; Demers et al., 2024)

Kim et al. [[5]](#ref-5) conduziram revisão sistemática de 47 artigos sobre sensores vestíveis para avaliação de membro superior após AVC, identificando três aplicações principais: identificação de movimento funcional, categorização de limitações motoras e quantificação de uso do braço parético. Demers et al. [[6]](#ref-6) verificaram viabilidade de sensores vestíveis comerciais em 30 pessoas com AVC crônico, demonstrando elevada aderência (87.6%) e satisfação (SUS = 85.4/100).

Estes trabalhos estabelecem viabilidade de sensorização vestível contínua. Contudo, focam primariamente em movimento global sem mensuração específica de força por dedo nem integração com protocolos padronizados de reabilitação de preensão. O RehabSense avança ao combinar sensorização multidedo de força/pressão, feedback em tempo real e IDE programável com integração ao protocolo SHAP.

### 3.4 Síntese Comparativa

A Tabela 1 apresenta comparação entre o RehabSense e soluções comerciais existentes.

| Característica                    | RehabSense                                   | Rapael Smart Glove                         | MusicGlove                                        | Syrebo                                    |
| --------------------------------- | -------------------------------------------- | ------------------------------------------ | ------------------------------------------------- | ----------------------------------------- |
| **Princípio Tecnológico**         | Sensoriamento de Pressão (FSR 402)           | Sensoriamento de Movimento (IMUs + Flexão) | Sensoriamento de Contato (oposição polegar-dedos) | Assistência Pneumática (atuadores macios) |
| **Microcontrolador**              | ESP32-C3 (baixo custo, open source)          | Hardware Proprietário                      | Proprietário                                      | Unidade de Controle Proprietária          |
| **Personalização pelo Terapeuta** | Alta (IDE Programável)                       | Média (ajuste algorítmico automático)      | Baixa (seleção de níveis predefinidos)            | Baixa (modos fixos)                       |
| **Mensuração de Força**           | Multidedo (12 canais)                        | Global (sem discriminação por dedo)        | Não mensura força                                 | Não mensura força                         |
| **Custo Estimado**                | < $100-200 USD                               | > $10.000 USD                              | $369-3.200 USD                                    | $95-12.000+ USD                           |
| **Público-Alvo**                  | Clínicas públicas, países em desenvolvimento | Grandes centros, hospitais privados        | Reabilitação domiciliar                           | Pacientes com plegia severa               |
| **Validação Clínica**             | Protocolo SHAP (em validação)                | Neuroplasticidade via gamificação          | Alta dosagem de repetições                        | Prevenção de espasticidade                |

A análise revela que permanecem lacunas críticas: sistemas com mensuração de força multidedo são raros e tipicamente caros; plataformas que empoderem terapeutas a customizar protocolos são praticamente inexistentes; e integração entre hardware sensorial, feedback em tempo real e análise longitudinal carece de exemplos de baixo custo.

### 3.5 Impacto de Custo e Escalabilidade

O custo de tecnologias assistivas constitui barreira crítica para democratização do acesso à reabilitação, particularmente em países como o Brasil, onde o SUS atende aproximadamente 75% da população [[7]](#ref-7).

O investimento inicial para equipar 5 Centros Especializados em Reabilitação com 10 unidades RehabSense cada (50 unidades totais) seria aproximadamente $2.500 USD, contra $350.000-450.000 USD para sistemas comerciais equivalentes — redução de 99.4% em custo de aquisição. Recursos economizados poderiam ser realocados para contratação de terapeutas adicionais ou programas de treinamento.

A arquitetura modular e aberta do RehabSense facilita escalabilidade progressiva. A escolha do ESP32-C3 oferece disponibilidade global, ecossistema open-source maduro e conformidade com regulamentações de emissão eletromagnética. A IDE em Electron + React garante portabilidade multiplataforma, e a ausência de taxas de licenciamento reduz o custo total de propriedade.

## 4. Resultados e Discussão

Esta seção apresenta os resultados obtidos no desenvolvimento do RehabSense, organizados em três frentes: o protótipo físico do hardware, a aplicação desktop (IDE) e a validação funcional integrada do sistema.

### 4.1 Protótipo do Hardware

O protótipo da luva sensorizada foi desenvolvido utilizando uma base têxtil de lycra, material escolhido por sua elasticidade e conforto durante uso prolongado. A estrutura física integra 10 sensores de força resistivos (FSR 402) distribuídos estrategicamente para capturar os padrões de preensão manual definidos pelo protocolo SHAP.

A disposição dos sensores segue a anatomia funcional da mão: um sensor na falange distal de cada dedo (polegar, indicador, médio, anelar e mínimo), totalizando 5 sensores por luva. Essa configuração permite identificar diferentes tipos de preensão, incluindo pinça fina, preensão cilíndrica, preensão esférica e preensão lateral, através do padrão de ativação e intensidade de força registrada em cada dedo.

O módulo eletrônico, baseado no microcontrolador ESP32-C3-SUPER-MINI, foi acoplado à região dorsal da luva através de um compartimento removível. A conexão entre os sensores e o microcontrolador é realizada por fios condutivos integrados ao tecido, minimizando interferência nos movimentos e mantendo a flexibilidade do dispositivo. A alimentação é fornecida por bateria CR2032, posicionada junto ao módulo de controle. A Figura 2 apresenta o protótipo finalizado.

<div align="center">
    <sub>Figura 2 — Protótipo da luva sensorizada RehabSense</sub>
    <br>
    <img src="../assets/prototipo.jpg" width="40%" height="40%" alt="Protótipo da luva sensorizada">
    <br>
    <sup>Fonte: Autores (2025)</sup>
</div>

### 4.2 Linguagem TOYA e Compilador

Um dos componentes mais inovadores do RehabSense é a criação da linguagem de programação TOYA (Therapeutic Ocupational hYper Automate), desenvolvida especificamente para o contexto de terapia ocupacional. A linguagem foi projetada com sintaxe em português brasileiro, utilizando palavras-chave simples e intuitivas que refletem o vocabulário clínico dos terapeutas.

A TOYA implementa tipagem estática com quatro tipos básicos (`numero`, `texto`, `logico` e `dedo`), estruturas de controle essenciais (`se`, `senao`, `repita`, `repita enquanto`) e um conjunto de funções nativas específicas para manipulação da luva sensorial e criação de exercícios. Todo código TOYA é estruturado dentro de um bloco obrigatório de sessão terapêutica delimitado por `INICIA_SESSAO` e `FINALIZA_SESSAO`, reforçando o paradigma de organização em sessões clínicas.

O compilador desenvolvido para a linguagem TOYA implementa todas as fases clássicas de compilação: análise léxica, análise sintática, análise semântica e geração de código. O analisador léxico foi implementado em Python utilizando expressões regulares para reconhecimento de tokens, identificando palavras-chave, identificadores, literais e operadores conforme a especificação da linguagem. O analisador sintático utiliza técnica de análise descendente recursiva (Recursive Descent Parsing) para validar a estrutura hierárquica do código segundo a gramática formal da TOYA.

A análise semântica realiza verificações críticas de tipo, incluindo compatibilidade em operações aritméticas, lógicas e relacionais, validação de declaração e inicialização de variáveis, e verificação de assinaturas de funções nativas. Esta fase garante que apenas programas semanticamente corretos sejam aceitos para geração de código, prevenindo erros em tempo de execução.

A fase de geração de código produz JavaScript válido e otimizado a partir do código TOYA. O compilador realiza transpilação direta, mapeando construções da linguagem para seus equivalentes em JavaScript: tipos TOYA são convertidos para tipos JavaScript nativos, estruturas de controle são traduzidas preservando a semântica, e funções nativas TOYA são mapeadas para chamadas de API correspondentes no runtime do RehabSense.

A Tabela 3 apresenta exemplos de mapeamento entre código TOYA e JavaScript gerado:

<div align="center">
    <sub>Tabela 3 — Exemplos de transpilação TOYA → JavaScript</sub>
</div>

| Código TOYA                          | JavaScript Gerado                        |
| ------------------------------------ | ---------------------------------------- |
| `numero forca = 3.5`                 | `let forca = 3.5;`                       |
| `texto nome = "Ana"`                 | `let nome = "Ana";`                      |
| `logico ok = verdadeiro`             | `let ok = true;`                         |
| `se (forca > 3000) { ... }`          | `if (forca > 3000) { ... }`              |
| `repita (5) { ... }`                 | `for (let _i = 0; _i < 5; _i++) { ... }` |
| `repita enquanto (condicao) { ... }` | `while (condicao) { ... }`               |
| `ler_forca(polegar)`                 | `await lerForca(1)`                      |
| `mostrar("Texto")`                   | `console.log("Texto")`                   |
| `conectar_luva()`                    | `await conectarLuva()`                   |

<div align="center">
    <sup>Fonte: Autores (2025)</sup>
</div>

A validação do compilador foi realizada através de uma suíte de 14 casos de teste abrangendo cenários corretos e errados. Os testes incluem programas com estruturas de controle aninhadas, operações aritméticas e lógicas complexas, uso de todas as funções nativas e diversos tipos de erros semânticos (tipos incompatíveis, variáveis não declaradas, divisão por zero). O compilador demonstrou precisão de 100% na identificação de erros léxicos, sintáticos e semânticos, gerando código JavaScript executável para todos os casos válidos.

A implementação da linguagem TOYA e seu compilador representam contribuição significativa ao democratizar a programação de exercícios terapêuticos. Terapeutas podem criar protocolos personalizados utilizando sintaxe familiar em português, sem necessidade de conhecimento prévio de JavaScript ou conceitos complexos de programação. O compilador garante correção e segurança do código executado, enquanto a geração de JavaScript permite integração nativa com o ecossistema da IDE RehabSense.

### 4.3 Aplicação Desktop (IDE RehabSense)

A IDE RehabSense foi desenvolvida como aplicação desktop multiplataforma utilizando Electron e React. A interface foi projetada para atender às necessidades de terapeutas ocupacionais e fisioterapeutas, priorizando usabilidade e clareza na apresentação das informações.

A tela principal da aplicação apresenta a visualização em tempo real dos 10 canais de sensores, exibindo os valores de pressão através de gráficos dinâmicos e indicadores visuais por dedo. O painel lateral permite acesso rápido às funcionalidades de gerenciamento de pacientes, histórico de sessões e configuração de exercícios. A Figura 3 apresenta a interface principal durante uma sessão de monitoramento.

<div align="center">
    <sub>Figura 3 — Interface principal da IDE RehabSense com visualização em tempo real</sub>
    <br>
    <img src="../assets/tela-sensores.png" width="100%" alt="Interface principal da IDE">
    <br>
    <sup>Fonte: Autores (2025)</sup>
</div>

O módulo de criação de exercícios permite que terapeutas programem atividades personalizadas utilizando a linguagem TOYA desenvolvida pela equipe. A interface oferece um editor visual com sugestões de comandos, permitindo definir critérios de sucesso baseados em força mínima, tempo de sustentação, sequência de ativação dos dedos e padrões de preensão específicos. A Figura 4 ilustra a interface de programação de exercícios.

<div align="center">
    <sub>Figura 4 — Interface de criação e programação de exercícios</sub>
    <br>
    <img src="../assets/ide.png" alt="Interface de criação de exercícios">
    <br>
    <sup>Fonte: Autores (2025)</sup>
</div>

### 4.4 Validação Funcional Integrada

A validação funcional foi conduzida através de testes de integração entre hardware e software, simulando cenários reais de uso clínico. Foram executados exercícios baseados nos padrões de preensão do protocolo SHAP, com coleta simultânea de dados dos 5 sensores.

A Figura 5 apresenta o registro temporal de uma sessão de exercício de pinça, demonstrando a resposta dos sensores durante a execução do movimento. A interface exibida na tela evidencia a ativação coordenada dos dedos indicador e polegar, com picos de força distribuídos conforme o padrão biomecânico esperado para este tipo de exercício.

<div align="center">
    <sub>Figura 5 — Registro temporal dos 5 sensores durante exercício de preensão cilíndrica</sub>
    <br>
    <img src="../assets/prototipo-uso.png" width="100%" alt="Gráfico temporal de sessão">
    <br>
    <sup>Fonte: Autores (2025)</sup>
</div>

A partir dos dados coletados, o sistema é capaz de extrair automaticamente métricas relevantes para avaliação clínica. Essas métricas ficam disponíveis para o terapeuta no painel de histórico de sessões, permitindo acompanhamento longitudinal do progresso do paciente.

### 4.5 Testes de Usabilidade

Para avaliar a adequação da IDE às necessidades dos profissionais de saúde, foram conduzidos testes de usabilidade com 6 participantes simulando a persona de terapeutas ocupacionais. O protocolo adotado foi baseado em tarefas (Task-Based Usability Testing), com coleta híbrida de dados incluindo taxa de sucesso, tempo de execução e satisfação subjetiva.

Os participantes executaram 7 tarefas principais que simulam o fluxo de trabalho cotidiano de um terapeuta: cadastro de paciente, criação de programação de exercícios, agendamento de sessão, configuração da luva, execução de sessão de terapia, criação de programação via código/IA e ativação de recursos de acessibilidade. A Tabela 2 apresenta a síntese dos resultados obtidos.

<div align="center">
    <sub>Tabela 2 — Resultados dos testes de usabilidade por tarefa</sub>
</div>

| Tarefa                 | Taxa de Sucesso | Principais Observações                                                                               |
| ---------------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| Cadastro de paciente   | 100%            | Alta carga cognitiva devido à extensão do formulário; ausência de indicadores de campos obrigatórios |
| Criação de programação | 100%            | Parâmetro "Força Alvo" não utilizado por nenhum participante; necessidade de inserção em massa       |
| Agendamento de sessão  | 100%            | Fluxo intuitivo; identificado bug que permitia agendamento em datas passadas                         |
| Configuração da luva   | 100%            | Tarefa concluída sem dificuldades; feedback limitado devido à simulação do hardware                  |
| Execução de sessão     | 85%             | Botão "Iniciar" com aparência de desabilitado; falta de orientação visual durante execução           |
| Criação via código/IA  | 100%            | Funcionalidade difícil de localizar; termo "Buildar" gerou confusão                                  |
| Acessibilidade         | 100%            | Alto contraste e aumento de fonte funcionais; avatar de Libras com problemas de sincronização        |

<div align="center">
    <sup>Fonte: Autores (2025)</sup>
</div>

A análise dos resultados permitiu identificar problemas de diferentes severidades. Foram classificados como críticos: a validação de datas no agendamento e a aparência do botão de iniciar sessão. Como problemas de alta severidade: ausência de indicadores de campos obrigatórios e falhas no avatar de Libras. Os problemas de média severidade incluíram a descobribilidade da funcionalidade de IA e o uso de terminologia técnica inadequada ao público-alvo.

Com base nos testes, foram implementadas melhorias imediatas: correção da cor dos botões de ação, inclusão de indicadores de obrigatoriedade nos formulários, bloqueio de datas passadas no agendamento, substituição do termo "Buildar" por "Validar Exercício" e adição de placeholder com exemplo na interface de IA. Estas correções elevaram a adequação da interface às expectativas dos usuários finais.

### 4.6 Discussão dos Resultados

Os resultados obtidos demonstram a viabilidade técnica da plataforma RehabSense para captura e análise de dados de preensão manual. O protótipo físico atende aos requisitos de conforto e vestibilidade, aspectos críticos para adesão do paciente ao tratamento. A distribuição dos 5 sensores, um por dedo, mostrou-se adequada para diferenciação dos padrões de preensão do protocolo SHAP.

A IDE desenvolvida oferece interface intuitiva que não requer conhecimento técnico avançado, alinhando-se ao objetivo de empoderar terapeutas na criação de protocolos personalizados. Os testes de usabilidade confirmaram a adequação geral dos fluxos principais, com taxa de sucesso superior a 85% em todas as tarefas avaliadas. A visualização em tempo real permite feedback imediato durante as sessões, enquanto o armazenamento de dados possibilita acompanhamento longitudinal do progresso do paciente.

As métricas extraídas automaticamente fornecem subsídios quantitativos para decisões clínicas, superando a limitação de avaliações puramente subjetivas. A capacidade de identificar padrões de ativação e medir força individualmente em cada dedo representa avanço em relação às soluções comerciais que oferecem apenas medições globais.

A criação da linguagem TOYA e seu compilador também representa uma contribuição ao campo das tecnologias assistivas. A decisão de desenvolver uma linguagem específica de domínio (DSL) em português brasileiro, ao invés de adaptar linguagens de programação existentes, reduz drasticamente a barreira de entrada para profissionais de saúde. O compilador implementado garante segurança de tipos e detecção precoce de erros, enquanto a geração de JavaScript permite integração nativa com o ecossistema web moderno. Os 14 casos de teste validaram a correção da implementação do compilador, demonstrando robustez tanto em cenários válidos quanto na identificação precisa de erros léxicos, sintáticos e semânticos.

A integração com IA generativa para criação de exercícios representa funcionalidade inovadora que reduz a barreira técnica para programação de protocolos personalizados, embora os testes tenham indicado necessidade de melhorias na descobribilidade e orientação ao usuário.

## 5. Conclusão

Este trabalho apresentou o desenvolvimento do RehabSense, uma plataforma de baixo custo para reabilitação personalizada da preensão manual que integra dispositivos sensoriais vestíveis a um ambiente de desenvolvimento integrado programável. Os resultados obtidos até esta etapa demonstram avanços significativos nas três frentes do projeto: hardware, software e integração funcional.

### 5.1 Principais Avanços e Aprendizados

Esta sprint consolidou avanços significativos nas três frentes do projeto: desenvolvimento do protótipo físico, implementação completa da IDE com linguagem de programação customizada e validação de usabilidade com usuários finais. A integração bem-sucedida entre hardware sensorial, software desktop e backend estabeleceu as bases para uma plataforma funcional de reabilitação personalizada.

O protótipo físico da luva sensorizada foi finalizado com sucesso, incorporando 5 sensores FSR 402 distribuídos nas falanges distais de cada dedo. A escolha do microcontrolador ESP32-C3-SUPER-MINI mostrou-se adequada, oferecendo capacidade de processamento suficiente para aquisição de dados em tempo real e comunicação BLE estável com a aplicação desktop. O uso de materiais têxteis flexíveis e fios condutivos integrados resultou em um dispositivo confortável que não compromete a amplitude de movimento da mão.

No desenvolvimento da IDE, a adoção de stack multiplataforma permitiu criar uma interface intuitiva, acessível a profissionais de saúde sem formação técnica em programação. A linguagem TOYA (Therapeutic Ocupational hYper Automate) representa um avanço significativo como linguagem específica de domínio em português brasileiro, permitindo que terapeutas criem protocolos personalizados sem conhecimento prévio de programação. O compilador desenvolvido alcançou precisão de 100% na detecção de erros através de 14 casos de teste abrangentes. Os testes de usabilidade conduzidos com 6 participantes validaram a adequação dos fluxos principais, com taxa de sucesso superior a 85% em todas as tarefas avaliadas.

Do ponto de vista técnico, a equipe adquiriu experiência prática em desenvolvimento de sistemas embarcados com comunicação sem fio, integração hardware-software e design de interfaces centradas no usuário. A metodologia ágil adotada permitiu iterações rápidas e ajustes contínuos com base nos resultados de cada sprint.

### 5.2 Limitações Identificadas

Algumas limitações foram identificadas durante o desenvolvimento e devem ser consideradas na interpretação dos resultados. Os testes de usabilidade foram conduzidos com participantes simulando a persona de terapeutas, sendo necessária validação com profissionais em contexto real de prática clínica. A calibração dos sensores FSR requer procedimento manual que pode introduzir variações entre unidades do dispositivo.

A comunicação BLE, embora funcional, apresenta limitações de alcance que restringem a distância entre a luva e o computador durante as sessões. O consumo energético do módulo em operação contínua limita a autonomia da bateria CR2032, sendo necessário avaliar alternativas de alimentação para sessões prolongadas. Adicionalmente, os testes de usabilidade revelaram que algumas funcionalidades, como a criação de exercícios via IA, ainda requerem melhorias de descobribilidade e orientação ao usuário.

### 5.3 Trabalhos Futuros

As próximas etapas do projeto contemplam a validação clínica da plataforma em ambiente real de reabilitação. Está prevista a condução de estudo piloto com pacientes em centros de reabilitação parceiros, avaliando tanto a eficácia terapêutica quanto a aceitabilidade do sistema. A aplicação do System Usability Scale (SUS) com terapeutas ocupacionais e fisioterapeutas em contexto de prática permitirá complementar os resultados preliminares de usabilidade já obtidos.

Do ponto de vista técnico, planeja-se a implementação de algoritmos de reconhecimento automático de padrões de preensão baseados nos dados dos sensores, utilizando técnicas de aprendizado de máquina. A expansão do sistema para incluir uma segunda luva possibilitará avaliação bilateral e exercícios de coordenação entre as mãos. Também está prevista a otimização do consumo energético através de modos de operação adaptativos e a exploração de baterias recarregáveis.

Por fim, a disponibilização do projeto como código aberto visa fomentar a replicação e adaptação da solução por outras instituições, contribuindo para a democratização do acesso a tecnologias de reabilitação no contexto brasileiro e em outros países de renda média e baixa. Ao integrar sensoriamento preciso, personalização terapêutica e custo acessível, o RehabSense demonstra que é possível aliar rigor científico e impacto social, oferecendo alternativa viável para ampliar o acesso à reabilitação de qualidade em sistemas públicos de saúde e em contextos com recursos limitados.

## 6. Anexos Técnicos

### A.1 Especificações Detalhadas do Firmware ESP32-C3

O firmware do RehabSense foi desenvolvido em C/C++ utilizando o ESP-IDF 5.x, compilado com xtensa-esp32-elf-gcc e integrado ao Arduino IDE. A implementação compreende três pilares: aquisição de dados sensoriais, comunicação sem fio e otimização de consumo energético.

O módulo de aquisição implementa ADC driver que converte sinais dos 12 canais FSR em valores digitais em taxa configurável de até 1 kHz por canal. Os valores são transformados em unidades de pressão através de tabelas de calibração armazenadas em NVS (Non-Volatile Storage). Cada sensor FSR 402 passa por calibração de dois pontos durante a inicialização.

A comunicação é implementada através do stack BLE sobre o componente Bluedroid do ESP-IDF. O serviço customizado contém características GATT para: transmissão de telemetria via Notify/Indicate, recebimento de comandos via Write, e sincronização de estado via Read. O MTU é configurado para 247 bytes, permitindo transmissão de 12 amostras simultâneas. Um buffer circular com capacidade de ~10 segundos protege contra perda de dados durante interrupções.

O gerenciamento de energia alterna entre três estados: modo ativo (~150 mA), light sleep (~50 mA) e deep sleep (<1 mA). Estimativas de autonomia com bateria CR2032 indicam ~3 horas em operação contínua e 8-12 horas em modo light sleep.

---

## Referências

[1] KURILLO, G.; BAJD, T.; KAMNIK, R.; ŽIGMAN, M. A kinematic model for determination of contact forces in the human hand during precision grasping. **_Mechanism and Machine Theory_**, v. 40, n. 3, p. 298-318, 2005.

[2] KURILLO, G.; ZUPAN, A.; BAJD, T. Force tracking system for the assessment of grip force control in patients with neuromuscular diseases. **_Clinical Biomechanics_**, v. 19, n. 10, p. 1014-1021, 2004.

[3] RADDER, B.; PRANGE-LASONDER, G. B.; KOTTINK, A. I. R. et al. Home rehabilitation supported by a wearable soft-robotic device for improving hand function in older adults: a pilot randomized controlled trial. **_PLOS ONE_**, v. 14, n. 8, e0220544, 2019.

[4] KOTTINK, A. I. R.; PRANGE-LASONDER, G. B.; SCHURER, J. M. et al. Therapeutic effect of a soft robotic glove for activities of daily living in people with impaired hand strength: protocol for a multicenter clinical trial. **_JMIR Research Protocols_**, v. 11, n. 4, p. e34200, 2022.

[5] KIM, G. J.; PARNANDI, A.; EVA, S.; SCHAMBRA, H. The use of wearable sensors to assess and treat the upper extremity after stroke: a scoping review. **_Disability and Rehabilitation_**, v. 44, n. 20, p. 6119-6138, 2022.

[6] DEMERS, M.; FUNG, K.; SUBRAMANIAN, S. K. et al. Wearable technology to capture arm use of people with stroke in home and community settings: feasibility and early insights. **_Physical Therapy_**, v. 104, n. 2, 2024.

[7] BRASIL precisa fortalecer indústria nacional de dispositivos médicos. **_Portal Omni Hospitalar_**, 31 out. 2025. Disponível em: https://omnihospitalar.com.br/2025/10/31/industria-dispositivos-medicos/.

[8] CONFORTO, A. B.; PAULO, R. B.; PATROCLO, C. B. et al. Stroke management in a Brazilian public hospital. **_Arquivos de Neuro-Psiquiatria_**, v. 66, n. 2B, p. 308-311, 2008. DOI: 10.1590/S0004-282X2008000300005.

</div>
