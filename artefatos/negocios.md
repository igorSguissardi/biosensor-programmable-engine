# Entendimento de Negócio

## 1. Matriz de avaliação de valor do Oceano Azul

&emsp; A Estratégia do Oceano Azul (Blue Ocean Strategy) é um conceito de negócios que propõe a busca por novos espaços de mercado inexplorados, chamados "oceanos azuis", onde a concorrência é inexistente ou irrelevante. Em oposição, os "oceanos vermelhos" representam os mercados tradicionais, saturados pela competição acirrada, onde as empresas disputam uma demanda já existente, muitas vezes em guerras de preço e funcionalidades.

&emsp; O pilar central dessa abordagem é a "inovação de valor", que busca simultaneamente diferenciar a oferta e reduzir custos. Para isso, utiliza-se a matriz ERRC (Eliminar-Reduzir-Elevar-Criar), que analisa quais atributos valorizados pela indústria podem ser eliminados ou reduzidos, e quais novos elementos de valor podem ser elevados ou criados para atrair um novo público e redefinir as fronteiras do mercado.

### 1.2 Contexto competitivo

&emsp; O mercado de tecnologia para reabilitação da mão, embora crescente, apresenta lacunas significativas de custo, flexibilidade e acessibilidade que o projeto RehabSense visa solucionar. Os principais concorrentes falham em entregar uma solução que combine acessibilidade financeira com a alta capacidade de customização exigida pelos terapeutas.

&emsp; Além disso, é notável que essa tecnologia específica de reabilitação sensorial não é fortemente desenvolvida no mercado nacional. O cenário competitivo é dominado por players internacionais, como os listados abaixo, que são majoritariamente norte-americanos ou asiáticos. No Brasil, o que se observa são distribuidores de equipamentos importados — o que agrava o problema do alto custo e da falta de produtos disponíveis  — ou startups focadas em tecnologias adjacentes, mas não em luvas sensoriais integradas a uma IDE flexível. Esta lacuna reforça a oportunidade do projeto e seu alinhamento com o estímulo à criação de tecnologias assistivas nacionais.

#### Neofect (ex: Rapael Smart Glove):

* **Descrição:** Player global líder em reabilitação gamificada. A plataforma utiliza sensores de movimento (IMU de 9 eixos e sensores de flexão) para medir os movimentos dos dígitos, punho e antebraço.
* **Capacidade Sensorial:** Focado primariamente em movimento e timing da preensão. Embora meça o movimento individual dos dedos, não é otimizado para a coleta e análise de dados de pressão graduada de cada dedo, um requisito chave do projeto RehabSense para que o terapeuta possa avaliar a força aplicada.
* **Usabilidade (Terapeuta):** A interface é "fechada". O terapeuta seleciona jogos e a IA ajusta a dificuldade, mas ele não pode programar novos exercícios. Isso se alinha ao problema de "falta de intuição" para customização; é fácil de operar, mas impossível de adaptar clinicamente sem capacidade técnica de programação (que a plataforma nem oferece).
* **Preço:** Alto custo. A aquisição de sistemas clínicos completos exige contato para demonstração e orçamento (modelo "Request a Demo"), e as versões domésticas são oferecidas em modelos de assinatura caros (ex: $99/mês para aluguel) <sub>[12](#ref12)</sub>.

#### Flint Rehab (ex: MusicGlove):

* **Descrição:** Player com forte foco em reabilitação domiciliar de alta repetição, baseado em uma mecânica de jogo de ritmo musical. 
* **Capacidade Sensorial:** O sensor é focado em timing e contato (tocar o polegar nos dedos), não em medir a força ou pressão aplicada em cada dedo. É insuficiente para o acompanhamento detalhado de força exigido pelos terapeutas da FMUSP. 
* **Usabilidade (Terapeuta):** Extremamente fácil de usar (intuitivo) para o paciente, mas oferece customização terapêutica quase nula. O terapeuta não pode criar atividades nem adaptar o software para os seis padrões de preensão do SHAP. 
* **Preço:** Mais acessível que a Neofect, mas ainda representa um custo <sub>[13](#ref13)</sub>. A versão doméstica é vendida por $449. As versões clínicas (com múltiplas luvas) são vendidas sob orçamento, sendo significativamente mais caras.

#### Sistemas Robóticos Clínicos (ex: Syrebo):

* **Descrição:** Categoria de "exo-luvas" robóticas, muitas vezes de fabricação internacional (OEM) e revendidas no Brasil<sub>[14](#ref14)</sub>.
* **Capacidade Sensorial:** O foco principal é a atuação passiva (luvas pneumáticas que movem a mão do paciente). A tecnologia não é focada em medir o feedback sensorial (pressão ativa) do paciente, mas sim em executar movimento.
* **Usabilidade (Terapeuta):** A interface é geralmente um controle físico com modos pré-programados (ex: "passivo", "espelho"). É simples de operar, mas não é uma plataforma de software; a customização é zero, exemplificando o problema de equipamentos que não podem ser adaptados pelo terapeuta.
* **Preço:** Altíssimo custo. Modelos clínicos de ponta representam a barreira de "equipamentos caros". Mesmo as versões domésticas mais simples (foco pneumático) custam entre $199 e $599, sem oferecer a capacidade de medição de dados que o RehabSense propõe.

### 1.3 Strategy Canvas
&emsp; Para construir a nova curva de valor do projeto RehabSense, foram definidos 8 fatores de competição relevantes para o público-alvo (terapeutas ocupacionais e fisioterapeutas). Estes fatores foram analisados sob a ótica da Matriz ERRC (Eliminar, Reduzir, Aumentar, Criar) para diferenciar a solução das alternativas existentes.

#### Matriz ERRC - RehabSense

&emsp; Para definir a nova curva de valor do projeto RehabSense, foi aplicada a Matriz ERRC (Eliminar, Reduzir, Aumentar, Criar). Esta ferramenta detalha as ações estratégicas tomadas para diferenciar a solução das alternativas de mercado existentes — tanto os concorrentes importados quanto a prática clínica atual. A matriz a seguir resume como o projeto redefine os fatores de competição para criar seu Oceano Azul.

<div align="center">
<sub>Figura 1 - Matriz ERRC</sub>

![Strategy Canvas](/artefatos/assets/Matriz-ERRC.jpg)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>


#### Tabela de Dados do Strategy Canvas

&emsp; Analisando os principais concorrentes e a prática atual, elaborou-se a Tabela 1, que elenca valores de 0 a 10 para cada fator com base na qualidade ou ênfase fornecida por cada alternativa.

<div align="center"> <sub>Tabela 1 - Tabela de dados do Strategy Canvas (RehabSense)</sub>

| Fator de competição | Explicação do Fator | Neofect | Flint Rehab | Syrebo (Robótico) | Prática Atual (FMUSP) | Proposta RehabSense | Justificativas |
| ---------------------- | :----------: | :-----: | :-----------: | :----------------: | :-------------------------------: |  :----------------: | :----------: |
| Custo de Aquisição | Investimento financeiro necessário para adquirir a solução | 2 | 4 | 1 | 10 | 8 | Prática Atual é gratuita (10). Equipamentos importados têm custo elevado: Syrebo (1) e Neofect (2) são os mais caros, Flint (4) é mais acessível. RehabSense (8) busca redução drástica via hardware nacional simplificado. |
| Complexidade Técnica (p/ Terapeuta) | Facilidade de operação e aprendizado da ferramenta pelo terapeuta | 4 | 8 | 7 | 10 | 9 | Prática Atual não exige tecnologia (10). Neofect (4) é complexo para customização clínica. Syrebo (7) e Flint (8) são simples de operar, mas inflexíveis para adaptação. RehabSense (9) oferece intuitividade via IDE visual. |
| Foco em Atuação Passiva (Robótica) | Capacidade de mover passivamente os dedos do paciente via pneumática/motores | 0 | 0 | 9 | 0 | 0 | **Fator de eliminação.** Apenas Syrebo (9) aplica tecnologia pneumática para mover dedos passivamente. RehabSense elimina esse atributo, focando 100% em sensores ativos. |
| Dependência de "Catálogo" Fechado | Grau de limitação a jogos/exercícios pré-programados sem customização | 9 | 10 | 2 | 0 | 0 | **Fator de eliminação.** Flint (10) e Neofect (9) limitam o terapeuta a catálogos fechados de jogos. Syrebo (2) tem hardware fechado. RehabSense (0) elimina esse atributo, oferecendo liberdade total. |
| Medição de Força/Pressão (por Dedo) | Capacidade de medir digitalmente a intensidade da força aplicada por cada dedo individualmente | 3 | 1 | 0 | 0 | 9 | **Fator de aumento.** Prática Atual (0) é analógica. Syrebo (0) não mede força ativa. Flint (1) detecta apenas contato binário. Neofect (3) mede movimento, não pressão graduada. RehabSense (9) implementa sensores de pressão para avaliar força individual de cada dedo. |
| Coleta e Análise de Dados Digitais | Registro e processamento de métricas de desempenho do paciente ao longo do tempo | 8 | 3 | 1 | 0 | 9 | **Fator de aumento.** Prática Atual (0) é totalmente analógica. Syrebo (1) e Flint (3) coletam dados mínimos. Neofect (8) é forte em coleta de dados de movimento. RehabSense (9) amplia esse atributo com foco em dados de força e progresso clínico. |
| Customização Digital (IDE) | Interface que permite ao terapeuta criar e programar exercícios personalizados do zero | 1 | 0 | 0 | 0 | 10 | **Fator de criação.** Nenhum concorrente ou prática atual oferece Interface de Desenvolvimento para o terapeuta criar protocolos customizados. Este é o diferencial único do RehabSense. |
| Métricas Digitais de Protocolos (SHAP) | Aderência e suporte digital a protocolos clínicos validados para avaliação da mão | 3 | 1 | 0 | 0 | 10 | **Fator de criação.** Prática Atual (0) aplica SHAP analogicamente, sem dados digitais. Concorrentes (0-3) usam métricas proprietárias baseadas em jogos. RehabSense (10) implementa SHAP digitalmente com coleta de dados. |


<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>


&emsp; A partir das informações anteriores, elaborou-se o gráfico a seguir, na Figura 1, que permite uma visualização simplificada de como as forças e fraquezas de cada competidor se relacionam:

<div align="center">
<sub>Figura 2 - Strategy Canvas</sub>

![Strategy Canvas](/artefatos/assets/grafico-oceano-azul.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

&emsp; Nesse contexto, nota-se que a expectativa é que o projeto possa superar os competidores, principalmente em pontos que eles sejam menos proeminentes.


## 2. TAM, SAM e SOM - RehabSense

### TAM (Mercado Total Endereçável)

&emsp; O TAM representa o potencial total de receita se o produto atingisse 100% do mercado alvo<sup>[1](#ref1)</sup>. Para o RehabSense, estimamos 50.000 clínicas de reabilitação no Brasil. Cada clínica investiria em média R$ 1.222,79 em hardware (par de luvas sensoriais) e R$ 1.384,80/ano em assinatura do software (R$ 115,40/mês × 12 meses). Assim, o faturamento total potencial é de aproximadamente 50.000 × (1.222,79 + 1.384,80) ≈ R$ 130,4 milhões.

A tabela abaixo resume esse cálculo:

| Critério | Clínicas | Preço HW (R$) | Receita HW (R$) | SaaS/ano (R$) | Receita SaaS (R$) | Total (R$) |
|--------------|-------------:|------------------:|--------------------:|------------------:|----------------------:|---------------:|
| TAM (Brasil) | 50.000 | 1.222,79 | 61.139.500 | 1.384,80 | 69.240.000 | 130.379.500 |

&emsp; Essa estimativa segue a metodologia tradicional de calcular o TAM como (clientes potenciais) × (receita média por cliente)<sup>[1](#ref1)</sup>. Adotamos os valores de hardware e SaaS fornecidos, obtendo cerca de R$ 61,14 milhões em hardware e R$ 69,24 milhões em SaaS, totalizando ~R$ 130,4 milhões.

---

### SAM (Mercado Endereçável Acessível)

&emsp; O SAM é a parcela do TAM que é realmente acessível e relevante para o negócio<sup>[2](#ref2)</sup>. Considerando apenas as clínicas mais propensas à adoção digital (por exemplo, instituições já informatizadas e abertas a novas tecnologias), projetamos que isso corresponda a 30–40% do TAM. 

&emsp; Essa faixa baseia-se no perfil de mercado – sabemos que 89% dos estabelecimentos de saúde brasileiros já usam sistemas eletrônicos de registro<sup>[3](#ref3)</sup>, mas a adesão a novas tecnologias ainda cresce gradualmente (apenas ~30% dos médicos fizeram treinamento recente em TI em saúde<sup>[4](#ref4)</sup>). 

&emsp; Dessa forma, estimamos 15.000 clínicas (30%) a 20.000 clínicas (40%) como nosso SAM. A tabela abaixo mostra o faturamento anual resultante para esses cenários:

| **Critério** | **Clínicas** | **Preço HW (R$)** | **Receita HW (R$)** | **SaaS/ano (R$)** | **Receita SaaS (R$)** | **Total (R$)** |
|--------------|-------------:|------------------:|--------------------:|------------------:|----------------------:|---------------:|
| SAM (30% do TAM) | 15.000 | 1.222,79 | 18.341.850 | 1.384,80 | 20.772.000 | 39.113.850 |
| SAM (40% do TAM) | 20.000 | 1.222,79 | 24.455.800 | 1.384,80 | 27.696.000 | 52.151.800 |

&emsp; No cenário de 30% do TAM, a receita anual projetada seria ~R$ 39,1 milhões (18,34M em hardware + 20,77M em SaaS). No de 40%, chega a R$ 52,2 milhões (24,46M + 27,70M). Esses valores refletem um mercado atingível de forma conservadora, filtrando apenas as clínicas mais engajadas tecnologicamente<sup>[2](#ref2)[3](#ref3)[4](#ref4)</sup>.

---

### SOM (Mercado Obtido Realisticamente)

&emsp; O SOM é a parte do SAM que a empresa pode capturar realisticamente no horizonte considerado<sup>[5](#ref5)</sup>. Para o RehabSense, fizemos uma projeção conservadora de 3 anos, com os seguintes pressupostos:

#### **Ano 1 (Validação do MVP)**
&emsp; Foco em testes com até 50 usuários simultâneos (em contexto acadêmico ou pilotos clínicos), sem vendas ou receita esperadas neste estágio inicial.

#### **Ano 2**
Inicia-se a produção em pequena escala – 10 pares de luvas/mês (120 pares/ano) – com preço de venda R$ 1.222,79 por par. Supondo venda de 120 pares (a 120 clínicas), a receita de hardware seria R$ 146.734,80. Paralelamente, esperamos cadastrar 120 clínicas na plataforma SaaS a R$ 1.384,80/ano cada, gerando R$ 166.176,00 em SaaS. Total 2º ano: R$ 312.910,80.

#### **Ano 3**
Pressupondo maior aceitação e maior capacidade produtiva, dobramos a escala para 20 pares/mês (240 pares/ano). A R$ 1.222,79 cada, arrecadaria-se R$ 293.469,60 em hardware. Se igualmente 240 clínicas assinarem o SaaS (R$ 1.384,80/ano), a receita de software seria R$ 332.352,00. Total 3º ano: R$ 625.821,60.

Esses valores estão condensados na tabela a seguir:

| **Ano** | **HW vendidas (pares/ano)** | **Receita HW (R$)** | **Clínicas SaaS** | **Receita SaaS (R$)** | **Total (R$)** |
|---------|----------------------------:|--------------------:|------------------:|----------------------:|---------------:|
| Ano 1 (MVP) | 0 | 0 | 0 | 0 | 0 |
| Ano 2 | 120 | 146.734,80 | 120 | 166.176,00 | 312.910,80 |
| Ano 3 | 240 | 293.469,60 | 240 | 332.352,00 | 625.821,60 |

#### Análise do SOM

Esse SOM projetado é bastante conservador. Por exemplo, R$ 625,8 mil no 3º ano equivalem a apenas ~0,48% do TAM (R$ 130,4M) ou cerca de 1,6% do menor cenário de SAM (R$ 39,1M). Tais percentuais baixos reforçam que estamos considerando apenas uma penetração inicial focada em validação clínica e expansão gradual. 

O cálculo do SOM segue a mesma lógica de proporcionalidade do SAM, filtrando pela capacidade real de produção, adoção inicial do mercado e reconhecimento de marca<sup>[5](#ref5)</sup>. A estratégia aqui descrita assegura metas realistas de crescimento ano a ano.

---

## 3. Canvas Proposta de Valor

### Introdução
<div align="justify">
&ensp;O Canvas Proposta de Valor é uma ferramenta visual que auxilia na criação, design e análise de propostas de valor para produtos ou serviços. Ele é composto por dois blocos principais: o Perfil do Cliente e o Mapa de Valor. O Perfil do Cliente descreve os trabalhos, dores e ganhos dos clientes, enquanto o Mapa de Valor detalha os produtos e serviços, aliviadores de dores e criadores de ganhos oferecidos pela empresa.
</div>

### Apresentação do Canvas Proposta de Valor
<div align="center" style="text-align: center;">
  
  <sup>Figura 3: Canvas Proposta de Valor</sup>
  
  ![Canva Proposta de Valor](./assets/canva_proposta_de_valor.svg)
  
  <sub>Fonte: Material produzidos pelos autores</sub>
  
</div>

### Componentes do Canvas Proposta de Valor

#### Perfil do Cliente
##### Dores
- Medição inconsistente da força de preensão;
- Dificuldades em manter histórico das sessões;
- Falta de rastreabilidade ou dificuldade em compartilhar o progresso com outros profissionais ou convênios;
- Processo manual e demorado de criação de treinos individualizados;
- Tecnologias de reabilitação importadas e de alto custo de aquisição/manutenção;
- Curva de aprendizado longa e necessidade de treinamento constante para a equipe;
- Dificuldade em simular tarefas da vida diária (TVD) de forma precisa e mensurável;
- Falta de tempo na sessão para personalizar e aplicar o treino de forma ideal;

##### Analgésicos
- Dados objetivos e em tempo real da força de preensão para ajuste imediato da terapia;
- Solução com custo-benefício acessível e menor custo de manutenção/treinamento (baixo custo de propriedade);
- IDE amigável, reduzindo a curva de aprendizado para terapeutas sem experiência em programação;
- Configuração Plug-and-Play da luva via Bluetooth e rápida montagem dos exercícios;
- Módulos de treino prontos baseados em atividades comuns para início rápido;
- Geração automática de relatórios de progresso para histórico e comunicação com o paciente/família/convênio;
- Simulação realística e mensurável de Tarefas da Vida Diária (TVD) dentro da plataforma;

##### Ganhos
- Permite que o terapeuta dedique mais tempo à interação direta com o paciente, focando menos na preparação e registro (Maior eficiência e qualidade da sessão);
- Histórico de reabilitação completo e centralizado, facilitando a análise de longo prazo e a continuidade do cuidado;
- Decisões clínicas baseadas em dados objetivos, comprovando a eficácia do tratamento;
- Maior engajamento do paciente através de treinos contextuais e gamificados (implícito na IA);
- Otimização dos recursos do hospital/clínica com uma solução nacional;

##### Criadores de Ganho
- Interface de execução de treino clara e rápida, minimizando interrupções na sessão;
- Acesso à plataforma via computador da clínica;
- Conectividade sem fio estável e imediata (Bluetooth) da luva para mobilidade e conforto;
- Módulo de Programação em Blocos para criação intuitiva de treinos, e IA para geração de roteiros de TVD (Tarefas da Vida Diária) automaticamente;
- Desenvolvimento e produção local garantindo preço competitivo e suporte ágil;
- Biblioteca de Sensores e Parâmetros (Capacidade de medir força máxima, tempo de preensão, repetições e uniformidade da força);

##### Tarefas do Cliente
- Avaliar com precisão o nível atual de força de preensão e coordenação motora do paciente;
- Desenvolver e aplicar planos de reabilitação motora individualizados e progressivos;
- Garantir a segurança e a correta execução dos exercícios pelo paciente;
- Comunicar o progresso do paciente de forma clara e profissional para familiares, outros médicos e convênios;

##### Produtos e Serviços
- Aplicação Mobile para a execução e acompanhamento dos treinos pelo terapeuta;
- IDE para a programação em Blocos;
- Aplicação Desktop para gestão centralizada de todas as sessões e relatórios.
- Luva Sensorial Bluetooth;

---

## 4. Matriz de risco e oportunidade

<div align="center" style="text-align: center;">
  
  <sup>Figura 4: Matriz de risco e oportunidade</sup>
  
  ![Matriz de Risco e oportunidade](./assets/matriz_de_risco.png)
  
  <sub>Fonte: Material produzidos pelos autores</sub>
  
</div>

### 4.1. Atrasos na implementação da luva

&emsp; **Descrição:** Delays no desenvolvimento do hardware da luva sensorial podem comprometer todo o cronograma do projeto.

&emsp; **Estratégia de Mitigação:** Desenvolvimento em sprints iterativos com validações semanais junto aos terapeutas da FMUSP. Implementação de prototipagem paralela de componentes críticos e estabelecimento de marcos intermediários de validação técnica.

### 4.2. Problemas de conectividade com dispositivos sem BLE

&emsp; **Descrição:** Limitação da compatibilidade com equipamentos legados utilizados em ambientes clínicos da FMUSP pode restringir a aplicabilidade da solução.

&emsp; **Estratégia de Mitigação:** Desenvolvimento de múltiplos protocolos de comunicação (USB, WiFi) como alternativas ao BLE. Criação de adaptadores de retrocompatibilidade em parceria com a equipe técnica da FMUSP.

### 4.3. Resistência dos terapeutas e pacientes à nova tecnologia

&emsp; **Descrição:** Baixa aderência dos usuários finais pode comprometer a validação clínica e aplicabilidade real da solução.

&emsp; **Estratégia de Mitigação:** Co-design contínuo com terapeutas da FMUSP através da coordenação da Prof. Gabriela Zeoti. Realização de workshops práticos e desenvolvimento de interface intuitiva baseada no feedback dos usuários.

### 4.4. Cibersegurança e proteção de dados sensíveis

&emsp; **Descrição:** Vulnerabilidades de segurança podem comprometer dados clínicos sensíveis e gerar responsabilidades legais sob a LGPD.

&emsp; **Estratégia de Mitigação:** Implementação de criptografia end-to-end desde a arquitetura inicial. Conformidade rigorosa com LGPD através de consultoria especializada e auditorias de segurança periódicas.

### 4.5. Baixa confiabilidade no tempo de resposta dos sensores

&emsp; **Descrição:** Latência inadequada no feedback dos sensores pode comprometer a eficácia terapêutica e a experiência do usuário.

&emsp; **Estratégia de Mitigação:** Implementação de testes rigorosos de latência em ambiente controlado. Otimização de protocolos de comunicação e validação contínua com casos clínicos reais da FMUSP.

### 4.6. Disponibilidade limitada de componentes de hardware

&emsp; **Descrição:** Escassez de sensores específicos e componentes da luva pode atrasar a prototipagem e testes.

&emsp; **Estratégia de Mitigação:** Mapeamento de fornecedores alternativos nacionais e internacionais. Desenvolvimento de especificações flexíveis que permitam substituição de componentes sem comprometer funcionalidades essenciais.

### 4.7. Falha na validação clínica com terapeutas da FMUSP

&emsp; **Descrição:** O protótipo pode não atender às necessidades clínicas reais identificadas pela equipe de terapia ocupacional.

&emsp; **Estratégia de Mitigação:** Ciclos iterativos de feedback com reuniões semanais coordenadas pela Prof. Gabriela Zeoti. Co-validação com a Liga da Dor e implementação de métricas de usabilidade clínica.

### 4.8. Calibração imprecisa dos sensores de força/pressão

&emsp; **Descrição:** Medições incorretas podem gerar métricas inadequadas de evolução do paciente e comprometer a credibilidade da solução.

&emsp; **Estratégia de Mitigação:** Desenvolvimento de rotinas de calibração automática e validação cruzada com equipamentos padrão-ouro utilizados na FMUSP. Estabelecimento de protocolos de verificação periódica.

### 4.9. Curva de aprendizado elevada para programação da IDE

&emsp; **Descrição:** Complexidade excessiva na interface de programação pode levar ao abandono da ferramenta pelos terapeutas.

&emsp; **Estratégia de Mitigação:** Desenvolvimento de interface visual simplificada com drag-and-drop. Criação de templates pré-configurados de exercícios comuns e material de treinamento específico para terapeutas ocupacionais.

### 4.10. Coordenação insuficiente entre Inteli e FMUSP

&emsp; **Descrição:** Desalinhamento de expectativas e cronogramas entre as instituições pode comprometer os resultados do projeto.

&emsp; **Estratégia de Mitigação:** Estabelecimento de reuniões semanais obrigatórias com atas documentadas. Designação da Prof. Gabriela Zeoti como ponto focal ativo e criação de canal de comunicação direto entre equipes técnicas.

### 4.11. Baixa adaptação a cenários clínicos inesperados

&emsp; **Descrição:** A solução pode apresentar limitações quando aplicada em casos clínicos atípicos ou condições não previstas inicialmente.

&emsp; **Estratégia de Mitigação:** Desenvolvimento de arquitetura modular com parâmetros ajustáveis. Realização de testes com diversidade de casos clínicos disponíveis na FMUSP e implementação de funcionalidades de personalização.

### 4.12. Problemas com duração da bateria

&emsp; **Descrição:** Autonomia insuficiente da bateria pode interromper sessões terapêuticas e gerar frustração nos usuários.

&emsp; **Estratégia de Mitigação:** Otimização do consumo energético através de protocolos de comunicação eficientes. Implementação de modos de economia de energia e sistema de alertas preventivos de bateria baixa.

### 4.13. Resumo

&emsp; Os riscos identificados abrangem quatro categorias principais: técnicos (implementação, conectividade, sensores), adoção (resistência de usuários, curva de aprendizado), segurança (cibersegurança, LGPD) e coordenação (alinhamento institucional). 

&emsp; As estratégias de mitigação priorizam o co-design com a FMUSP, desenvolvimento iterativo e arquitetura flexível, garantindo que o projeto RehabSense atenda às necessidades clínicas reais enquanto mantém padrões técnicos e éticos adequados.


## 5. Análise Financeira

<div align="justify">

&emsp;O projeto **RehabSense** — parceria entre o **Inteli** e o curso de **Terapia Ocupacional da FMUSP (FOFITO)** — tem como objetivo desenvolver uma **Interface de Desenvolvimento (IDE)** que permita a terapeutas e fisioterapeutas **programar e personalizar atividades de reabilitação motora** voltadas à **preensão manual**.  
</div>

A solução contempla:

- **Hardware:** par de **luvas sensoriais inteligentes**, equipadas com sensores FSR e módulos ESP32-C3 Mini.  
- **Software:** **aplicativo desktop interativo (IDE)** para criação e execução de programas terapêuticos personalizados, conectada às luvas via Wi-Fi/Bluetooth.  


### 5.1. **Componentes para Luvas Inteligentes**

<div align="justify">

&emsp;Para montar o par de luvas inteligentes (6 sensores FSR por luva, total 12; ESP32-C3 Mini no pulso; CR2032 no suporte; fios, velcro, case e luvas de lã), foram identificados os itens abaixo com fornecedores no Brasil. A Tabela 1 resume os componentes, quantidades, preços unitários (R$) e links para compra. Em seguida, são comentadas características e fontes.
</div>

#### Sensores FSR (Force Sensing Resistor)

<div align="justify">

&emsp;Foram adotados sensores tipo FSR 0,5″ (FSR402) para a ponta dos dedos e palma. Cada sensor responde à pressão de aproximadamente 0,1 a 10 kg<sub>[6](#ref6)</sub>. No Usinainfo, o FSR402 sai por R$ 86,96 (pix/boleto)<sub>[6](#ref6)</sub>. Esses sensores são discretos e fáceis de fixar (ex.: cola ou fita) nas luvas.
</div>

<div align="center">
  
  <sup>Figura 5: Sensor de Força Resistivo FSR 0,5″ (FSR402)</sup>

  <img src="./assets/sensor.png" alt="Sensor FSR402" width="400"/>

  <sub>Fonte: [Mercado Livre](https://www.mercadolivre.com.br/sensor-de-forca-resistivo-05-fsr402/up/MLBU1961599157?matt_tool=18956390&pdp_filters=item_id:MLB1381105134)</sub>

</div>

#### Módulo ESP32-C3 Mini

<div align="justify">

&emsp;Foi escolhida a placa ESP32-C3 Super Mini USB-C (16 pinos), que integra Wi-Fi e Bluetooth low-energy, suficiente para ler até 6 sensores analógicos por grupo. Cada módulo custa cerca de R$ 29,93 (pix) no Usinainfo<sub>[7](#ref7)</sub>. A placa possui saída USB-C para programação e saída de pinos preparados, facilitando conexão ao case. Duas unidades são necessárias (uma para cada luva/pulso), totalizando R$ 59,86.
</div>

<div align="center">

  <sup>Figura 6: Módulo ESP32-C3 Mini (placa de desenvolvimento)</sup>

  <img src="./assets/esp.png" alt="ESP32-C3 Mini" width="400"/>

  <sub>Fonte: [AliExpress](https://pt.aliexpress.com/item/1005009014269977.html?src=google&snps=y&snpsid=1&retailTag=FullHosting&traffic_server_nav=true&src=google&albch=shopping&acnt=752-015-9270&isdl=y&slnk=&plac=&mtctp=&albbt=Google_7_shopping&aff_platform=google&aff_short_key=_oDeeeiG&&albagn=888888&&ds_e_adid=768548202651&ds_e_matchtype=search&ds_e_device=c&ds_e_network=g&ds_e_product_group_id=2489814656527&ds_e_product_id=pt1005009014269977&ds_e_product_merchant_id=5551326180&ds_e_product_country=BR&ds_e_product_language=pt&ds_e_product_channel=online&ds_e_product_store_id=&ds_url_v=2&albcp=22874896035&albag=187250438041&isSmbAutoCall=false&needSmbHouyi=false&gad_campaignid=22874896035)</sub>
  
</div>

#### Pilha CR2032 e Suporte

<div align="justify">

&emsp;Cada relógio-pulso será alimentado por 1 CR2032 (3 V). Sugere-se comprar em cartela de 5 unidades (exemplo Elgin, aproximadamente R$ 15,72)<sub>[8](#ref8)</sub>, ficando 2 usadas (restam sobras). Para fixar a pilha na placa, um suporte horizontal para CR2032 custa R$ 1,80 cada (vendido no site RMS Componentes<sub>[9](#ref9)</sub>). Portanto, 2 suportes saem R$ 3,60. Destaca-se que suportes com chave liga/desliga (ex. MakerHero) existem, mas o suporte básico é mais barato e ocupa menos espaço.
</div>

<div align="center">

  <sup>Figura 7: Bateria CR2032 e suporte horizontal para fixação</sup>

  <img src="./assets/bateria.png" alt="Bateria CR2032 e suporte" width="400"/>
  
  <sub>Fonte: [Elétrico Suzuki](https://www.eletricasuzuki.com.br/kit-5-bateria-litio-3v-cr-2032-intelbras)</sub>

</div>

#### Fios Jumpers 4 Vias

<div align="justify">

&emsp;Utilizam-se cabos multiconectores (fêmea-macho) para unir os sensores ao microcontrolador. Como medida de custo, pode-se adquirir um kit de jumper (ex. 5 cabos 4‑vias com pinagem 2,54 mm) por cerca de R$ 10 a 15 ou kits maiores (25 peças por aproximadamente R$ 40). Na estimativa abaixo, foram considerados R$ 40 para suprir cabos extras e eventuais reposições. Não foi encontrado fornecedor nacional específico, mas MercadoLivre e lojas de componentes vendem esses fios genéricos com várias cores.
</div>

<div align="center">

  <sup>Figura 8: Cabos jumper fêmea-macho de 4 vias</sup>

  <img src="./assets/jumper.png" alt="Cabos jumper" width="400"/>

  <sub>Fonte: [Amazon](https://www.amazon.com.br/CABO-WIRE-JUMPER-PROTOBOARD-F%C3%8AMEA-MACHO/dp/B0DV5PJ2H5/ref=asc_df_B0DV5PJ2H5?mcid=6e57a6cbac273d6b8b53b6c08024d4e6&hvadid=715067048070&hvpos=&hvnetw=g&hvrand=5972131869974402365&hvpone=&hvptwo=&hvqmt=&hvdev=c&hvdvcmdl=&hvlocint=&hvlocphy=9217442&hvtargid=pla-2421369361115&psc=1&language=pt_BR)</sub>

</div>

#### Velcro Adesivo

<div align="justify">

&emsp;Necessário para prender o módulo no pulso (como "pulseira") e organizar cabos. Uma fita autocolante de velcro (25 mm × 1 m) sai em torno de R$ 24,99<sub>[10](#ref10)</sub>. Exemplo: Fita Velfix autoadesiva 25 mm × 1 m (preto) por R$ 24,99 no Magalu. Cobre mais de um pulso e ainda sobra material para ajustes. Em todo caso, velcro pode ser comprado em outras larguras conforme necessidade (5 a 20 mm).

</div>

<div align="center">

  <sup>Figura 9: Fita velcro autoadesiva para fixação</sup>

  <img src="./assets/velcro.png" alt="Fita velcro" width="400"/>
  
  <sub>Fonte: [Magazine Luiza](https://www.magazineluiza.com.br/busca/fita+fecho+de+contato/)</sub>

</div>

#### Luvas de Tecido (4 fios)

<div align="justify">

&emsp;Foram escolhidas luvas simples de algodão tricotado (pigmentadas ou não) para suportar os sensores. Um par sai muito barato: por exemplo, um kit de 3 pares custa R$ 22,66 (pix)<sub>[11](#ref11)</sub>, ou cerca de R$ 7,55 por par. Assim, dois pares (um por montagem) custam aproximadamente R$ 15,10. Na tabela foram utilizados R$ 15,10 (valor de 2 pares). Em geral essas luvas são flexíveis e permitem colar ou costurar os FSR na ponta dos dedos e palma.
</div>

<div align="center">

  <sup>Figura 10: Luvas de algodão tricotado 4 fios</sup>

  <img src="./assets/luva.png" alt="Luvas de algodão" width="400"/>

  <sub>Fonte: [Magazine Luiza](
  https://www.magazineluiza.com.br/kit-3-pares-de-luva-cotton-preta-tricotada-4-fios-volk-ca36348-luva-algodao-frio-flexivel-confortavel-respiraveis-oem/p/gfkf2dd279/pi/lvpo/?seller_id=mrvendasonline)
  </sub>
</div>

---

#### Resumo de Custos

<div align="justify">

&emsp;Em resumo, usando os menores preços encontrados, o custo estimado por par de luvas é: **R$ 1.222,79**. A Tabela 1 abaixo detalha cada item, quantidade, preços unitários e links. Observações de qualidade/prazo: sensores FSR são precisos apenas para detectar pressão qualitativamente<sub>[6](#ref6)</sub> (não fornecem leitura exata de força), mas servem bem a protótipos. Os prazos variam por fornecedor (lojas locais como Usinainfo entregam em dias; compras via ML/AliExpress podem demorar semanas). Opções de entrega grátis aparecem em alguns anúncios (veja tabela).
</div>

##### Tabela 1: Lista de Componentes e Custos

| Item | Qtde | Preço unitário (R$) | Total (R$) | Link para compra | Fornecedor |
|------|------|---------------------|------------|------------------|------------|
| Sensor de força resistivo FSR 0,5″ | 12 | 86,96 | 1.043,52 | [FSR 0,5" – Usinainfo]<sub>[6](#ref6)</sub> | Usinainfo (RS) |
| ESP32-C3 Mini (16 pinos, USB-C) | 2 | 29,93 | 59,86 | [ESP32-C3 Mini – Usinainfo]<sub>[7](#ref7)</sub> | Usinainfo (RS) |
| Bateria CR2032 3V (cartela c/5) | 1 | 15,72 | 15,72 | [Bateria CR2032 – Magalu]<sub>[8](#ref8)</sub> | Magazine Luiza (via Napatinha) |
| Suporte para CR2032 (porta-pilha) | 2 | 1,80 | 3,60 | [Suporte CR2032 – RMS]<sub>[9](#ref9)</sub> | RMS Componentes |
| Cabos jumper 4 vias | — | ~10,00 (unid.) | ~40,00 | Kit genérico fêmea-macho | MercadoLivre (vários) |
| Fita velcro autoadesiva (25×1000 mm) | 1 | 24,99 | 24,99 | [Velcro 25×1000mm – Magalu]<sub>[10](#ref10)</sub> | Magazine Luiza (Velfix) |
| Case protetor (ABS ou similar) | 1 | 20,00 (est.) | 20,00 | — | Eletrônica genérica |
| Luva tricotada 4 fios (par) | 2 | 15,10 | 15,10 | [Kit 3 pares luva 4 fios – Magalu]<sub>[11](#ref11)</sub> | Magazine Luiza (via MR Vendas) |
| **Total estimado (por par de luvas)** | — | — | **1.222,79** | | |


### 5.2. **Análise de Custos Tecnológicos**

<div align="justify">

&emsp;O desenvolvimento de uma IDE sensorial para reabilitação motora demanda não apenas componentes físicos, mas uma **infraestrutura tecnológica robusta e escalável**. Esta seção detalha os investimentos necessários em servidores, banco de dados, domínio e ferramentas de software que sustentarão o sistema durante os três primeiros meses de operação — período crítico para validação do MVP (Produto Mínimo Viável) e testes com usuários reais.

&emsp;A estratégia adotada prioriza **serviços em nuvem de baixo custo** e **ferramentas com camadas gratuitas**, permitindo que o projeto acadêmico mantenha custos controlados sem comprometer a qualidade técnica ou a experiência do usuário. À medida que o sistema demonstrar viabilidade e atrair mais usuários, os custos poderão ser reavaliados e escalados de forma gradual.
</div>

#### **Infraestrutura em Nuvem e Hospedagem**

<div align="justify">

&emsp;Para hospedar a API REST que processa os dados sensoriais das luvas e gerencia a comunicação com o frontend, optou-se por plataformas como **Railway** ou **Render**. Essas soluções oferecem deploy simplificado, escalabilidade automática e integração com Git, facilitando atualizações contínuas durante o desenvolvimento. O custo estimado é de **R$ 40,00 mensais**, totalizando **R$ 120,00** no trimestre inicial.

O **banco de dados PostgreSQL** será hospedado no **Neon.tech** ou Railway, serviços especializados que fornecem backups automáticos, alta disponibilidade e recursos de análise. Com um custo de **R$ 50,00 por mês** (R$ 150,00 no total), essa escolha garante que os dados dos exercícios, métricas de desempenho e histórico dos pacientes sejam armazenados com segurança e acessados rapidamente.
</div>

### 5.3. **Custos de Desenvolvimento Humano**

<div align="justify">

&emsp;O coração do projeto está no trabalho da equipe multidisciplinar de **sete desenvolvedores estudantes do Inteli**, que combinarão conhecimentos em engenharia de software, design de interfaces, sistemas embarcados e análise de dados. Cada integrante dedicará **100 horas** ao longo de dez semanas, trabalhando de forma integrada para criar uma solução completa e funcional.

&emsp;O valor-hora foi estimado em **R$ 30,00**, considerando a natureza acadêmica do projeto e a formação técnica avançada dos participantes. Esse investimento totaliza **R$ 21.000,00**, representando a maior parcela do orçamento e refletindo a complexidade do desenvolvimento de uma IDE sensorial com integração hardware-software.
</div>

| **Descrição** | **Quantidade** | **Valor Hora (R$)** | **Custo Total (R$)** |
|----------------|:--------------:|--------------------:|---------------------:|
| 7 desenvolvedores × 100h | 700 horas | 30,00 | **21.000,00** |

---

### **Resumo Geral dos Custos**
<div align="justify">

&emsp;Consolidando todas as frentes de investimento, o projeto apresenta um orçamento equilibrado entre **desenvolvimento humano, infraestrutura tecnológica e hardware físico**. A maior parte dos recursos é direcionada ao time de desenvolvimento, refletindo a natureza inovadora e customizada da solução proposta.
</div>

| **Categoria** | **Descrição** | **Custo (R$)** |
|----------------|----------------|----------------:|
| **Desenvolvimento humano** | 7 devs × 100h × R$30/h | **21.000,00** |
| **Infraestrutura tecnológica** | Servidores, domínio, banco de dados | **270,00** |
| **Hardware (luvas sensoriais)** | Componentes físicos (FSR, ESP32 etc.) | **1.222,79** |
| **Total estimado** | — | **22.492,79** |

<div align="justify">

&emsp;Esse investimento inicial de **R$ 22.492,79** representa o capital necessário para desenvolver, testar e validar a solução ao longo de três meses. É importante ressaltar que se trata de um **projeto de pesquisa aplicada**, cujo objetivo primário é demonstrar viabilidade técnica e clínica, e não gerar receita imediata.
</div>

---

### **Projeção Anual e Sustentabilidade Financeira**

<div align="justify">

&emsp;Por se tratar de um **projeto acadêmico vinculado ao Inteli e à FMUSP**, não há expectativa de receita no primeiro ano de operação. O foco está em construir uma prova de conceito robusta, coletar dados clínicos e publicar resultados que possam contribuir para o avanço da reabilitação motora assistida por tecnologia.
</div>

**Investimento total projetado no 1º ano: R$ 22.492,79**

Esse valor será alocado da seguinte forma:
- **93,1%** em desenvolvimento humano (expertise técnica)
- **5,4%** em componentes de hardware (protótipo funcional)
- **1,5%** em infraestrutura tecnológica (operação digital)

#### **Planejamento para Escalabilidade e Comercialização**

<div align="justify">

&emsp;Caso os resultados dos testes clínicos sejam positivos e haja interesse de instituições de saúde em adotar a tecnologia, o projeto poderá evoluir para uma **fase de produção em escala e comercialização**. Nesse cenário, os custos aumentarão, mas serão compensados por receitas provenientes de licenciamento, venda de dispositivos ou parcerias institucionais.

&emsp;A tabela abaixo apresenta uma projeção conservadora dos custos operacionais a partir do **segundo ano**, considerando um modelo de negócio sustentável:
</div>

| **Categoria** | **Custo mensal (R$)** | **Custo anual (R$)** | **Observações** |
|----------------|----------------------:|----------------------:|----------------|
| Hospedagem e manutenção da plataforma | 120,00 | 1.440,00 | Escalabilidade para 200+ usuários ativos |
| Produção de 10 pares/mês (escala industrial) | 600,00 / unidade | 72.000,00 | Redução de 50% no custo unitário por economia de escala |
| Suporte técnico e atualizações | 1.000,00 | 12.000,00 | Equipe dedicada para manutenção e novos recursos |
| Licenciamento, domínio e certificações | 100,00 | 1.200,00 | Certificados SSL, conformidade LGPD |
| **Total anual (ano 2 em diante)** | — | **~86.640,00** | — |

#### **Formação do Preço de Assinatura (Modelo SaaS)**

<div align="justify">

&emsp;Para garantir a sustentabilidade financeira do projeto, é necessário calcular o preço de assinatura mensal da plataforma. A lógica de precificação parte do princípio de **quanto a empresa precisa receber** (custos + margem de lucro) e então calcula o preço de venda que, após o pagamento dos impostos, resulta nesse valor líquido desejado.

Considerando uma meta de **120 assinaturas ativas** (clínicas e profissionais de saúde), o cálculo segue os seguintes passos:
</div>

**Passo 1: Determinar o custo operacional por assinatura**
- Custo operacional anual: R$ 86.640,00
- Custo mensal total: R$ 7.220,00
- Custo por assinatura/mês: R$ 7.220,00 ÷ 120 = **R$ 60,17**

**Passo 2: Adicionar a margem de lucro desejada**
- Margem de lucro: 40% sobre o custo operacional
- Valor da margem: R$ 60,17 × 0,40 = **R$ 24,07**
- **Valor líquido necessário (custo + lucro): R$ 84,24**

**Passo 3: Calcular o preço de venda considerando impostos**

<div align="justify">

&emsp;Para que a empresa receba R$ 84,24 após pagar 27% de impostos (PIS 1,65% + COFINS 7,6% + ISS 5% + Simples 12,75%), o preço de venda deve ser calculado pela fórmula:
</div>

**Preço de venda = Valor líquido necessário ÷ (1 - alíquota de impostos)**

**Preço de venda = R$ 84,24 ÷ (1 - 0,27) = R$ 84,24 ÷ 0,73 = R$ 115,40**

**Verificação do cálculo:**
- Cliente paga: **R$ 115,40**
- Impostos devidos (27%): R$ 115,40 × 0,27 = **R$ 31,16**
- Valor líquido recebido: R$ 115,40 - R$ 31,16 = **R$ 84,24** 
- Menos custos operacionais: R$ 84,24 - R$ 60,17 = **R$ 24,07 de lucro** 

**Composição do preço final:**

| **Item** | **Valor (R$)** | **% sobre preço final** |
|----------|---------------:|------------------------:|
| Custo operacional base | 60,17 | 52,1% |
| Margem de lucro (40% sobre custo) | 24,07 | 20,9% |
| Impostos (27% sobre preço de venda) | 31,16 | 27,0% |
| **Preço de assinatura mensal** | **R$ 115,40** | **100%** |

**Receita anual projetada:**
- 120 assinaturas × R$ 115,40 × 12 meses = **R$ 166.176,00/ano**
- Impostos pagos: R$ 166.176,00 × 0,27 = **R$ 44.867,52**
- Receita líquida: R$ 166.176,00 - R$ 44.867,52 = **R$ 121.308,48**
- Custos operacionais: **R$ 86.640,00**
- **Lucro líquido anual: R$ 34.668,48**

<div align="justify">

&emsp;Este modelo de precificação garante **cobertura total dos custos operacionais**, **margem de lucro de 40% sobre os custos** para reinvestimento em melhorias e **conformidade com obrigações fiscais**.
</div>

---

<div align="justify">

&emsp;É importante destacar que, com a **entrada de receitas** a partir do segundo ano, esses custos deixam de ser apenas investimento e passam a integrar o **custo operacional** de um produto consolidado no mercado. Possíveis fontes de receita incluem:
</div>

- **Venda direta de kits de luvas sensoriais** para clínicas e hospitais
- **Assinatura mensal da plataforma** (modelo SaaS) para terapeutas
- **Parcerias com planos de saúde** para reembolso de tratamentos
- **Licenciamento da tecnologia** para fabricantes de dispositivos médicos

<div align="justify">

&emsp;Dessa forma, o projeto **equilibra rigor acadêmico com visão de mercado**, garantindo que a solução desenvolvida tenha potencial de impacto real na vida de pacientes e profissionais de saúde.
</div>

## Referências

<a id="ref1"></a>[1] TAM, SAM e SOM: o que significam e como são calculados | Amazon Ads. Disponível em: https://advertising.amazon.com/pt-br/library/guides/tam-sam-som

<a id="ref2"></a>[2] TAM, SAM e SOM: o que significam e como são calculados | Amazon Ads. Disponível em: https://advertising.amazon.com/pt-br/library/guides/tam-sam-som

<a id="ref3"></a>[3] Região do Centro-Oeste é destaque na adoção de tecnologias que otimizam a assistência ao paciente - FBH. Disponível em: https://fbh.com.br/regiao-do-centro-oeste-e-destaque-na-adocao-de-tecnologias-que-otimizam-a-assistencia-ao-paciente/

<a id="ref4"></a>[4] Região do Centro-Oeste é destaque na adoção de tecnologias que otimizam a assistência ao paciente - FBH. Disponível em: https://fbh.com.br/regiao-do-centro-oeste-e-destaque-na-adocao-de-tecnologias-que-otimizam-a-assistencia-ao-paciente/

<a id="ref5"></a>[5] TAM, SAM e SOM: o que significam e como são calculados | Amazon Ads. Disponível em: https://advertising.amazon.com/pt-br/library/guides/tam-sam-som

<a id="ref6"></a>[6] Sensor de Força Resistivo 0.5″ FSR402 - Usinainfo. Disponível em: https://www.usinainfo.com.br/outros-sensores-arduino/sensor-de-forca-resistivo-05-fsr402-5124.html

<a id="ref7"></a>[7] ESP32-C3 Super Mini com WiFi e Bluetooth com USB-C - Usinainfo. Disponível em: https://www.usinainfo.com.br/esp32/esp32-c3-super-mini-com-wifi-e-bluetooth-com-usb-c-8967.html?srsltid=AfmBOoqiWNqGh3vScVmvJXPSKz3HUcMmWijMI7q4UDKxluGGk2yzklzT

<a id="ref8"></a>[8] Bateria Cr2032 em Promoção no Magazine Luiza. Disponível em: https://www.magazineluiza.com.br/busca/bateria+cr2032/

<a id="ref9"></a>[9] Suporte para Bateria CR2032 Horizontal – Porta Pilha 3V - RMS Componentes. Disponível em: https://www.rmscomponentes.com.br/site/suporte-para-bateria-cr2032-horizontal-porta-pilha-3v

<a id="ref10"></a>[10] Fita Fecho De Contato em Promoção no Magazine Luiza. Disponível em: https://www.magazineluiza.com.br/busca/fita+fecho+de+contato/

<a id="ref11"></a>[11] Kit 3 Pares de Luva Cotton Preta Tricotada 4 fios Volk - Magazine Luiza. Disponível em: https://www.magazineluiza.com.br/kit-3-pares-de-luva-cotton-preta-tricotada-4-fios-volk-ca36348-luva-algodao-frio-flexivel-confortavel-respiraveis-oem/p/gfkf2dd279/pi/lvpo/?seller_id=mrvendasonline

<a id="ref12"></a>[12] Neofect Smart Glove. Disponível em: https://www.neofect.com/smart-glove. Acesso em: 23 out. 2025.

<a id="ref13"></a>[13] Order the MusicGlove Hand Therapy Glove for Stroke Patients. Disponível em: https://www.flintrehab.com/product/musicglove-hand-therapy/

<a id="ref14"></a>[14] Shanghai Siyi Intelligent Technology Co., Ltd. Disponível em: https://www.syrebo.com/
