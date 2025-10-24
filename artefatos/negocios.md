# Entendimento de Negócio

## 1. Matriz de avaliação de valor do Oceano Azul

A Estratégia do Oceano Azul (Blue Ocean Strategy) é um conceito de negócios que propõe a busca por novos espaços de mercado inexplorados, chamados "oceanos azuis", onde a concorrência é inexistente ou irrelevante. Em oposição, os "oceanos vermelhos" representam os mercados tradicionais, saturados pela competição acirrada, onde as empresas disputam uma demanda já existente, muitas vezes em guerras de preço e funcionalidades.

O pilar central dessa abordagem é a "inovação de valor", que busca simultaneamente diferenciar a oferta e reduzir custos. Para isso, utiliza-se a matriz ERRC (Eliminar-Reduzir-Elevar-Criar), que analisa quais atributos valorizados pela indústria podem ser eliminados ou reduzidos, e quais novos elementos de valor podem ser elevados ou criados para atrair um novo público e redefinir as fronteiras do mercado.

### 1.2 Contexto competitivo

O mercado de tecnologia para reabilitação da mão, embora crescente, apresenta lacunas significativas de custo, flexibilidade e acessibilidade que o projeto RehabSense visa solucionar. Os principais concorrentes falham em entregar uma solução que combine acessibilidade financeira com a alta capacidade de customização exigida pelos terapeutas.

Além disso, é notável que essa tecnologia específica de reabilitação sensorial não é fortemente desenvolvida no mercado nacional. O cenário competitivo é dominado por players internacionais, como os listados abaixo, que são majoritariamente norte-americanos ou asiáticos. No Brasil, o que se observa são distribuidores de equipamentos importados — o que agrava o problema do alto custo e da falta de produtos disponíveis  — ou startups focadas em tecnologias adjacentes, mas não em luvas sensoriais integradas a uma IDE flexível. Esta lacuna reforça a oportunidade do projeto e seu alinhamento com o estímulo à criação de tecnologias assistivas nacionais.

#### Neofect (ex: Rapael Smart Glove):

* **Descrição:** Player global líder em reabilitação gamificada. A plataforma utiliza sensores de movimento (IMU de 9 eixos e sensores de flexão) para medir os movimentos dos dígitos, punho e antebraço.
* **Capacidade Sensorial:** Focado primariamente em movimento e timing da preensão. Embora meça o movimento individual dos dedos, não é otimizado para a coleta e análise de dados de pressão graduada de cada dedo, um requisito chave do projeto RehabSense para que o terapeuta possa avaliar a força aplicada.
* **Usabilidade (Terapeuta):** A interface é "fechada". O terapeuta seleciona jogos e a IA ajusta a dificuldade, mas ele não pode programar novos exercícios. Isso se alinha ao problema de "falta de intuição" para customização; é fácil de operar, mas impossível de adaptar clinicamente sem capacidade técnica de programação (que a plataforma nem oferece).
* **Preço:** Alto custo. A aquisição de sistemas clínicos completos exige contato para demonstração e orçamento (modelo "Request a Demo"), e as versões domésticas são oferecidas em modelos de assinatura caros (ex: $99/mês para aluguel) <sub>[2](#ref2)</sub>.

#### Flint Rehab (ex: MusicGlove):

* **Descrição:** Player com forte foco em reabilitação domiciliar de alta repetição, baseado em uma mecânica de jogo de ritmo musical. 
* **Capacidade Sensorial:** O sensor é focado em timing e contato (tocar o polegar nos dedos), não em medir a força ou pressão aplicada em cada dedo. É insuficiente para o acompanhamento detalhado de força exigido pelos terapeutas da FMUSP. 
* **Usabilidade (Terapeuta):** Extremamente fácil de usar (intuitivo) para o paciente, mas oferece customização terapêutica quase nula. O terapeuta não pode criar atividades nem adaptar o software para os seis padrões de preensão do SHAP. 
* **Preço:** Mais acessível que a Neofect, mas ainda representa um custo <sub>[3](#ref3)</sub>. A versão doméstica é vendida por $449. As versões clínicas (com múltiplas luvas) são vendidas sob orçamento, sendo significativamente mais caras.

#### Sistemas Robóticos Clínicos (ex: Syrebo):

* **Descrição:** Categoria de "exo-luvas" robóticas, muitas vezes de fabricação internacional (OEM) e revendidas no Brasil<sub>[4](#ref4)</sub>.
* **Capacidade Sensorial:** O foco principal é a atuação passiva (luvas pneumáticas que movem a mão do paciente). A tecnologia não é focada em medir o feedback sensorial (pressão ativa) do paciente, mas sim em executar movimento.
* **Usabilidade (Terapeuta):** A interface é geralmente um controle físico com modos pré-programados (ex: "passivo", "espelho"). É simples de operar, mas não é uma plataforma de software; a customização é zero, exemplificando o problema de equipamentos que não podem ser adaptados pelo terapeuta.
* **Preço:** Altíssimo custo. Modelos clínicos de ponta representam a barreira de "equipamentos caros". Mesmo as versões domésticas mais simples (foco pneumático) custam entre $199 e $599, sem oferecer a capacidade de medição de dados que o RehabSense propõe.

### 1.3 Strategy Canvas
Para construir a nova curva de valor do projeto RehabSense, foram definidos 8 fatores de competição relevantes para o público-alvo (terapeutas ocupacionais e fisioterapeutas). Estes fatores foram analisados sob a ótica da Matriz ERRC (Eliminar, Reduzir, Aumentar, Criar) para diferenciar a solução das alternativas existentes.

#### Matriz ERRC - RehabSense

Para definir a nova curva de valor do projeto RehabSense, foi aplicada a Matriz ERRC (Eliminar, Reduzir, Aumentar, Criar). Esta ferramenta detalha as ações estratégicas tomadas para diferenciar a solução das alternativas de mercado existentes — tanto os concorrentes importados quanto a prática clínica atual. A matriz a seguir resume como o projeto redefine os fatores de competição para criar seu Oceano Azul.

<div align="center">
<sub>Figura x - Matriz ERRC</sub>

![Strategy Canvas](/artefatos/assets/Matriz-ERRC.jpg)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>


#### Tabela de Dados do Strategy Canvas

Analisando os principais concorrentes e a prática atual, elaborou-se a Tabela 1, que elenca valores de 0 a 10 para cada fator com base na qualidade ou ênfase fornecida por cada alternativa.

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


A partir das informações anteriores, elaborou-se o gráfico a seguir, na Figura 1, que permite uma visualização simplificada de como as forças e fraquezas de cada competidor se relacionam:

<div align="center">
<sub>Figura x - Strategy Canvas</sub>

![Strategy Canvas](/artefatos/assets/grafico-oceano-azul.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

Nesse contexto, nota-se que a expectativa é que o projeto possa superar os competidores, principalmente em pontos que eles sejam menos proeminentes.

###     Fontes

<a id="ref2"></a>[2]  Neofect Smart Glove. Disponível em: <https://www.neofect.com/smart-glove>. Acesso em: 23 out. 2025.
<a id="ref3"></a>[3]  Order the MusicGlove Hand Therapy Glove for Stroke Patients. Disponível em: <https://www.flintrehab.com/product/musicglove-hand-therapy/>.
<a id="ref4"></a>[4]  Shanghai Siyi Intelligent Technology Co., Ltd. Disponível em: <https://www.syrebo.com/>.
