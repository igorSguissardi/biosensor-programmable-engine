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

&emsp;O mercado de tecnologias assistivas para reabilitação manual ainda apresenta lacunas que dificultam sua adoção em larga escala. Soluções como o Rapael Smart Glove (Neofect), o MusicGlove (Flint Rehab) e sistemas robóticos como o Syrebo, embora integrem sensores inerciais e gamificação, possuem custos elevados — variando de alguns milhares a mais de dez mil dólares — e interfaces proprietárias que limitam a personalização terapêutica. Sua instrumentação baseia-se majoritariamente em sensores de movimento e flexão, sem mensuração precisa de força ou pressão por dedo. No Brasil, o cenário é agravado pela dependência de importação, pela escassez de desenvolvimento nacional e pela falta de ferramentas que permitam a terapeutas personalizar protocolos conforme as necessidades clínicas de cada paciente, mantendo as terapias majoritariamente manuais e subjetivas (NEOFECT, 2023; FLINT REHAB, 2023; RUISHI HEALTHCARE, 2024).

&emsp;Este trabalho tem como objetivo desenvolver o RehabSense, uma plataforma que integra dispositivos sensoriais vestíveis (luvas inteligentes equipadas com sensores de pressão FSR 402) a uma Interface de Desenvolvimento Integrado (IDE) programável, especificamente projetada para capacitar profissionais de saúde a criar, executar e acompanhar exercícios de reabilitação personalizados para padrões de preensão manual. Os objetivos específicos compreendem: (1) mapear requisitos funcionais relacionados aos seis padrões de preensão do protocolo SHAP; (2) desenvolver um protótipo de hardware de baixo custo baseado no microcontrolador ESP32-C3-SUPER-MINI com 12 sensores FSR para captura de dados de força e pressão em tempo real; (3) implementar comunicação via Bluetooth Low Energy (BLE) garantindo confiabilidade e baixo consumo energético; (4) criar uma IDE que permita aos terapeutas programar atividades terapêuticas customizadas sem necessidade de conhecimento técnico avançado; (5) elaborar rotinas de coleta e análise de dados possibilitando registro da evolução clínica, visualização de métricas de desempenho e geração de relatórios de progresso.

&emsp;Este artigo está estruturado da seguinte forma: a Seção 2 apresenta os materiais e métodos empregados no desenvolvimento da plataforma RehabSense, detalhando as tecnologias, hardware, software e procedimentos metodológicos; a Seção 3 discute trabalhos relacionados e soluções comerciais existentes, identificando suas limitações e posicionando as contribuições diferenciais deste projeto; a Seção 4 apresentará os resultados obtidos e sua discussão (a ser desenvolvida nas próximas sprints); e a Seção 5 sintetizará as conclusões e perspectivas de trabalhos futuros.

## 2. Materiais e Métodos (ou Proposta Metodológica)

\[Esta é a outra seção de peso 4.0. Comece descrevendo a abordagem geral do seu projeto (ex: "Será desenvolvida uma aplicação web...", "Será realizado um estudo comparativo...", "Será aplicado um modelo de Machine Learning..."). (Critério 2b)\]

### 2.1 Materiais e Ferramentas

\[Liste e justifique as tecnologias que você **irá** utilizar. (Critério 2a)\]

* **Linguagens de Programação:** \[Ex: Python (devido às bibliotecas X e Y), JavaScript (para o frontend)...\]

* **Bibliotecas e Frameworks:** \[Ex: React.js (para a interface), Pandas (para manipulação de dados), Scikit-learn (para o modelo)...\]

* **Ambiente de Desenvolvimento (IDEs):** \[Ex: VS Code, Google Colab, Android Studio...\]

* **Fontes de Dados:** \[Ex: "Será utilizado o dataset público X", "Os dados serão coletados através de um formulário Y"...\]

* **Hardware (se aplicável):** \[Ex: Sensores, microcontroladores (Arduino, Raspberry Pi)...\]

### 2.2 Procedimentos de Desenvolvimento e Análise

\[Descreva os **métodos** que você usará. Como o projeto será construído? (Critério 2b)\]

\[Divida em etapas claras, por exemplo:\]

1. **Revisão de Literatura:** \[Já iniciada nesta Sprint.\]

2. **Coleta e Pré-processamento de Dados:** \[Como os dados serão limpos e preparados?\]

3. **Desenvolvimento do Protótipo/Modelo:** \[Qual arquitetura será usada (ex: MVC)? Como o modelo será treinado?\]

4. **Testes e Validação:** \[Como você saberá que funciona? (Será detalhado na próxima subseção)\]

### 2.3 Coleta e Avaliação de Resultados

\[Indique como você planeja medir o sucesso do seu projeto nas próximas Sprints. (Critério 2c)\]

* **Coleta de Dados (Resultados):** \[Ex: "Os resultados do modelo (ex: acurácia) serão registrados em tabelas...", "Serão coletados feedbacks de usuários através de questionários (ex: Escala Likert)..."\]

* **Métricas de Avaliação:** \[Quais métricas você usará? (Ex: Acurácia, Precisão, Recall, F1-Score para ML; Tempo de resposta, Taxa de sucesso da tarefa para sistemas; Notas de usabilidade para interfaces...)\]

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

RUISHI HEALTHCARE. RAPAEL Smart Glove – Neofect Smart Glove for Hand Rehabilitation. Shenzhen, 2024. Disponível em: https://www.ruishihealthcare.com/a/product/RehabilitationTreatmentModalities/StrokeRehabilitation/RAPAEL-Smart-Glove-Neofect-Smart-Glove-fo.html. Acesso em: 30 out. 2025.
