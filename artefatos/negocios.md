# Entendimento de Negócio
# Entendimento de Negócio

## 1. Matriz de avaliação de valor do Oceano Azul

A Estratégia do Oceano Azul (Blue Ocean Strategy) é um conceito de negócios que propõe a busca por novos espaços de mercado inexplorados, chamados "oceanos azuis", onde a concorrência é inexistente ou irrelevante. Em oposição, os "oceanos vermelhos" representam os mercados tradicionais, saturados pela competição acirrada, onde as empresas disputam uma demanda já existente, muitas vezes em guerras de preço e funcionalidades.

O pilar central dessa abordagem é a "inovação de valor", que busca simultaneamente diferenciar a oferta e reduzir custos. Para isso, utiliza-se a matriz ERRC (Eliminar-Reduzir-Elevar-Criar), que analisa quais atributos valorizados pela indústria podem ser eliminados ou reduzidos, e quais novos elementos de valor podem ser elevados ou criados para atrair um novo público e redefinir as fronteiras do mercado.

### 1.1 Resumo executivo

Este resumo da Matriz do Oceano Azul identifica que o mercado atual de reabilitação da mão é um "Oceano Vermelho", dominado por concorrentes internacionais de alto custo (como Neofect ou Syrebo) que oferecem plataformas fechadas e gamificadas. Essas soluções competem com a "prática atual" dos terapeutas, que tem custo zero, mas não permite a coleta de dados. A estratégia do RehabSense é criar um Oceano Azul ao Eliminar a complexidade robótica e a rigidez do software, Reduzindo drasticamente o custo de aquisição. Em contrapartida, aumenta o foco na medição de força individual e Cria o valor principal: uma Interface de Desenvolvimento (IDE) flexível, que permite ao terapeuta programar e personalizar exercícios , alinhando a reabilitação aos protocolos clínicos (SHAP) e tornando a tecnologia acessível a profissionais de saúde.

### 1.2. Contexto do problema

Sintoma: Barreiras significativas no acesso da população a tecnologias assistivas (TA), que são essenciais para promover a funcionalidade, autonomia e inclusão social de pessoas com deficiência ou mobilidade reduzida. No dia a dia clínico, terapeutas ocupacionais frequentemente utilizam técnicas simples e com baixo nível de tecnologia para a reabilitação da preensão manual, limitando a capacidade de coleta de dados precisos sobre a evolução do paciente ao longo do tempo.

Causa Principal: A Organização Mundial da Saúde (OMS) aponta diversas causas para as barreiras de acesso à TA, como impedimentos financeiros e falta de produtos disponíveis<sub>[1](#ref1)</sub>. Isso é agravado pelo fato de que equipamentos de reabilitação com sensores, quando existentes, são muito caros, tornando a tecnologia de difícil acesso para muitas instituições. Além disso, mesmo quando tecnologias avançadas são adquiridas, elas por vezes não são intuitivas ou exigem capacidade técnica que os profissionais de saúde não possuem, levando ao subaproveitamento ou abandono desses equipamentos.

Risco de Impacto Social/Clínico: A falta de acesso a tecnologias assistivas acessíveis e utilizáveis perpetua a dificuldade de pessoas com limitações funcionais em alcançar independência e qualidade de vida. Clinicamente, o risco é a dificuldade em aplicar planos de tratamento customizados e realizar o acompanhamento detalhado dos ganhos de força e coordenação dos pacientes, limitando o potencial terapêutico e a eficiência do tratamento ao longo do tempo.

Oportunidade: Existe a oportunidade de desenvolver uma Interface de Desenvolvimento (IDE) que se posicione como uma tecnologia assistiva nacional, mais acessível financeiramente. A diferenciação do projeto está em criar uma ferramenta que implementa mais tecnologia no acompanhamento diário, mas que é projetada para ser intuitiva e programável pelo próprio terapeuta. Isso resolve o problema de usabilidade, permitindo a customização do tratamento e o registro de métricas para um acompanhamento funcional eficiente ao longo do tempo de tratamentos, sem exigir conhecimento técnico avançado em programação por parte do profissional de saúde.

### 1.3. Contexto competitivo

O mercado de tecnologia para reabilitação da mão, embora crescente, apresenta lacunas significativas de custo, flexibilidade e acessibilidade que o projeto RehabSense visa solucionar. Os principais concorrentes falham em entregar uma solução que combine acessibilidade financeira com a alta capacidade de customização exigida pelos terapeutas.

Além disso, é notável que essa tecnologia específica de reabilitação sensorial não é fortemente desenvolvida no mercado nacional. O cenário competitivo é dominado por players internacionais, como os listados abaixo, que são majoritariamente norte-americanos ou asiáticos. No Brasil, o que se observa são distribuidores de equipamentos importados — o que agrava o problema do alto custo e da falta de produtos disponíveis  — ou startups focadas em tecnologias adjacentes, mas não em luvas sensoriais integradas a uma IDE flexível. Esta lacuna reforça a oportunidade do projeto e seu alinhamento com o estímulo à criação de tecnologias assistivas nacionais.

#### Neofect (ex: Rapael Smart Glove):

Descrição: Player global líder em reabilitação gamificada. A plataforma utiliza sensores de movimento (IMU de 9 eixos e sensores de flexão) para medir os movimentos dos dígitos, punho e antebraço.\
Capacidade Sensorial: Focado primariamente em movimento e timing da preensão. Embora meça o movimento individual dos dedos, não é otimizado para a coleta e análise de dados de pressão graduada de cada dedo, um requisito chave do projeto RehabSense para que o terapeuta possa avaliar a força aplicada.\
Usabilidade (Terapeuta): A interface é "fechada". O terapeuta seleciona jogos e a IA ajusta a dificuldade, mas ele não pode programar novos exercícios. Isso se alinha ao problema de "falta de intuição" para customização; é fácil de operar, mas impossível de adaptar clinicamente sem capacidade técnica de programação (que a plataforma nem oferece).\
Preço: Alto custo. A aquisição de sistemas clínicos completos exige contato para demonstração e orçamento (modelo "Request a Demo"), e as versões domésticas são oferecidas em modelos de assinatura caros (ex: $99/mês para aluguel) <sub>[2](#ref2)</sub>.

#### Flint Rehab (ex: MusicGlove):

Descrição: Player com forte foco em reabilitação domiciliar de alta repetição, baseado em uma mecânica de jogo de ritmo musical. \
Capacidade Sensorial: O sensor é focado em timing e contato (tocar o polegar nos dedos), não em medir a força ou pressão aplicada em cada dedo. É insuficiente para o acompanhamento detalhado de força exigido pelos terapeutas da FMUSP. \
Usabilidade (Terapeuta): Extremamente fácil de usar (intuitivo) para o paciente, mas oferece customização terapêutica quase nula. O terapeuta não pode criar atividades nem adaptar o software para os seis padrões de preensão do SHAP. \
Preço: Mais acessível que a Neofect, mas ainda representa um custo <sub>[3](#ref3)</sub>. A versão doméstica é vendida por $449. As versões clínicas (com múltiplas luvas) são vendidas sob orçamento, sendo significativamente mais caras.

#### Sistemas Robóticos Clínicos (ex: Syrebo):

Descrição: Categoria de "exo-luvas" robóticas, muitas vezes de fabricação internacional (OEM) e revendidas no Brasil<sub>[4](#ref4)</sub>.\
Capacidade Sensorial: O foco principal é a atuação passiva (luvas pneumáticas que movem a mão do paciente). A tecnologia não é focada em medir o feedback sensorial (pressão ativa) do paciente, mas sim em executar movimento.\
Usabilidade (Terapeuta): A interface é geralmente um controle físico com modos pré-programados (ex: "passivo", "espelho"). É simples de operar, mas não é uma plataforma de software; a customização é zero, exemplificando o problema de equipamentos que não podem ser adaptados pelo terapeuta.\
Preço: Altíssimo custo. Modelos clínicos de ponta representam a barreira de "equipamentos caros". Mesmo as versões domésticas mais simples (foco pneumático) custam entre $199 e $599, sem oferecer a capacidade de medição de dados que o RehabSense propõe.

### 1.4. Strategy Canvas
Para construir a nova curva de valor do projeto RehabSense, foram definidos 8 fatores de competição relevantes para o público-alvo (terapeutas ocupacionais e fisioterapeutas). Estes fatores foram analisados sob a ótica da Matriz ERRC (Eliminar, Reduzir, Aumentar, Criar) para diferenciar a solução das alternativas existentes.

Matriz ERRC - RehabSense

**Eliminar:**

Foco em Atuação Passiva (Robótica): O projeto elimina a complexidade e o custo de componentes robóticos (motores, atuadores pneumáticos) que movem a mão do paciente. O foco é 100% em sensores para reabilitação ativa.

Dependência de "Catálogo" Fechado: O projeto elimina o modelo de "plataforma fechada" (catálogo de jogos) dos concorrentes. O terapeuta não é um mero operador, mas o programador.

**Reduzir:**

Custo de Aquisição: Sendo um projeto nacional  e eliminando o hardware robótico caro, o custo final da solução (luva + IDE) será drasticamente reduzido em comparação com os sistemas importados (Neofect, Syrebo).

Complexidade Técnica (para Terapeuta): O projeto reduz a barreira de uso. Enquanto concorrentes são fáceis de operar, mas impossíveis de customizar, o RehabSense foca em uma IDE intuitiva, projetada para que profissionais de saúde sem conhecimento técnico avançado possam programar exercícios.

**Aumentar:**

Coleta e Análise de Dados Digitais: Aumenta a capacidade de registrar a evolução clínica com métricas objetivas, superando a prática atual (manual) e se igualando ou superando concorrentes (Neofect).

Medição de Força/Pressão (por Dedo): Aumenta o foco na captura de dados de força e pressão, um requisito chave dos terapeutas, enquanto concorrentes (Flint, Neofect) focam mais em movimento ou timing.

**Criar:**

Customização de Exercícios (IDE): O projeto cria o principal diferencial: uma Interface de Desenvolvimento (IDE) real para terapeutas. Este é o "Oceano Azul", permitindo a criação de terapias personalizadas.

Métricas Digitais de Protocolos (SHAP): Cria a capacidade de medir digitalmente o desempenho do paciente com base em protocolos clínicos específicos (como os 6 padrões de preensão do SHAP), algo que as plataformas genéricas não oferecem.

#### Tabela de Dados do Strategy Canvas

Analisando os principais concorrentes e a prática atual, elaborou-se a Tabela 1, que elenca valores de 0 a 10 para cada fator com base na qualidade ou ênfase fornecida por cada alternativa.

<div align="center"> <sub>Tabela 1 - Tabela de dados do Strategy Canvas (RehabSense)</sub>

| Fator de competição                          | Neofect | Flint Rehab | Syrebo (Robótico) | Prática Atual (FMUSP) | Proposta RehabSense |
| ---------------------- | :-------------------------------------: | :----------------------: | :----------------: | :-------------------------------: |  :----------------: |
| Custo de Aquisição                            |                       2 |                      4 |                  1 |                                 10 |   8|
| Complexidade Técnica (p/ Terapeuta)           |                       4 |                      8 |                  7 |                                 10 |   8|
| Foco em Atuação Passiva (Robótica)            |                       0 |                      0 |                  9 |                                 0 |   0|
| Dependência de "Catálogo" Fechado             |                       9 |                      10|                  2 |                                 0 |   0|
| Medição de Força/Pressão (por Dedo)           |                       3 |                      1 |                  0 |                                 0 |   9|
| Coleta e Análise de Dados Digitais            |                       8 |                      3 |                  1 |                                 0 |   9|
| Customização Digital (IDE)                    |                       1 |                      0 |                  0 |                                 0 |   10|
| Métricas Digitais de Protocolos (SHAP)        |                       3 |                      1 |                  0 |                                 0 |   10|


<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

#### Justificativa dos Fatores Escolhidos:

Os 8 fatores foram selecionados para refletir diretamente os problemas e oportunidades identificados no contexto do projeto:

Custo de Aquisição: Aborda diretamente o problema de "impedimentos financeiros" e o alto custo dos concorrentes importados. A "Prática Atual" (sem tecnologia) tem nota 10 por ser virtualmente gratuita (massinhas, elásticos).

Complexidade Técnica (p/ Terapeuta): Aborda o problema de tecnologias existentes serem "não intuitivas" e subutilizadas. A "Prática Atual" é nota 10 por ser simples, e a proposta RehabSense tenta ser o mais intuitiva possível, mas ainda é mais complexa.

Foco em Atuação Passiva (Robótica): Fator de eliminação. É a tecnologia principal da Syrebo, mas não faz parte do escopo do RehabSense, que foca em sensores.

Dependência de "Catálogo" Fechado: Fator de eliminação. É o modelo de negócio da Neofect e Flint Rehab (software fechado), que impede a customização desejada pelos terapeutas.

Medição de Força/Pressão (por Dedo): Fator de aumento/criação. É um requisito técnico central do projeto que os concorrentes, focados em movimento, não atendem bem.

Coleta e Análise de Dados Digitais: Fator de aumento. É um objetivo específico para permitir o "registro da evolução clínica", substituindo a coleta manual (nota 0) da prática atual.

Customização Digital (IDE): Fator de criação. Este é o core do Oceano Azul, o objetivo geral do projeto. Nenhum concorrente oferece uma IDE para terapeutas (notas 0 ou 1).

Métricas Digitais de Protocolos (SHAP): Fator de criação. Mede a capacidade da solução de se alinhar a protocolos clínicos formais, como o SHAP, um requisito específico do projeto.

</div>

A partir das informações anteriores, elaborou-se o gráfico a seguir, na Figura 1, que permite uma visualização simplificada de como as forças e fraquezas de cada competidor se relacionam:

<div align="center">
<sub>Figura x - Strategy Canvas</sub>

![Strategy Canvas](/artefatos/assets/Neofect,%20Flint%20Rehab,%20Syrebo%20(Robótico),%20Prática%20Atual%20(FMUSP)%20e%20Proposta%20RehabSense%20(1).png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

Nesse contexto, nota-se que a expectativa é que o projeto possa superar os competidores, principalmente em pontos que eles sejam menos proeminentes.

###     Fontes:

<a id="ref1"></a>[1]  WORLD HEALTH ORGANIZATION. Global Report on Assistive Technology. Disponível em: <https://www.who.int/publications/i/item/9789240049451>.\
<a id="ref2"></a>[2]  Neofect Smart Glove. Disponível em: <https://www.neofect.com/smart-glove>. Acesso em: 23 out. 2025.\
<a id="ref3"></a>[3]  Order the MusicGlove Hand Therapy Glove for Stroke Patients. Disponível em: <https://www.flintrehab.com/product/musicglove-hand-therapy/>.\
<a id="ref4"></a>[4]  Shanghai Siyi Intelligent Technology Co., Ltd. Disponível em: <https://www.syrebo.com/>.
