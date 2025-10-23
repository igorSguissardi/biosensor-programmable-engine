# Entendimento de Negócio

## 5. Análise Financeira

O projeto **RehabSense** — parceria entre o **Inteli** e o curso de **Terapia Ocupacional da FMUSP (FOFITO)** — tem como objetivo desenvolver uma **Interface de Desenvolvimento (IDE)** que permita a terapeutas e fisioterapeutas **programar e personalizar atividades de reabilitação motora** voltadas à **preensão manual**.  

A solução contempla:

- **Hardware:** par de **luvas sensoriais inteligentes**, equipadas com sensores FSR e módulos ESP32-C3 Mini.  
- **Software:** **plataforma web interativa (IDE)** para criação e execução de programas terapêuticos personalizados, conectada às luvas via Wi-Fi/Bluetooth.  


### 5.1. **Componentes para Luvas Inteligentes**

Para montar o par de luvas inteligentes (6 sensores FSR por luva, total 12; ESP32-C3 Mini no pulso; CR2032 no suporte; fios, velcro, case e luvas de lã), foram identificados os itens abaixo com fornecedores no Brasil. A Tabela 1 resume os componentes, quantidades, preços unitários (R$) e links para compra. Em seguida, são comentadas características e fontes.

#### Sensores FSR (Force Sensing Resistor)

Foram adotados sensores tipo FSR 0,5″ (FSR402) para a ponta dos dedos e palma. Cada sensor responde à pressão de aproximadamente 0,1 a 10 kg<sub>[1](#ref1)</sub>. No Usinainfo, o FSR402 sai por R$ 86,96 (pix/boleto)<sub>[2](#ref2)</sub>. Esses sensores são discretos e fáceis de fixar (ex.: cola ou fita) nas luvas.

<div align="center">
  <img src="./assets/sensor.png" alt="Sensor FSR402" width="400"/>
  <p><em>Figura 1: Sensor de Força Resistivo FSR 0,5″ (FSR402)</em></p>
</div>

#### Módulo ESP32-C3 Mini

Foi escolhida a placa ESP32-C3 Super Mini USB-C (16 pinos), que integra Wi-Fi e Bluetooth low-energy, suficiente para ler até 6 sensores analógicos por grupo. Cada módulo custa cerca de R$ 29,93 (pix) no Usinainfo<sub>[3](#ref3)</sub>. A placa possui saída USB-C para programação e saída de pinos preparados, facilitando conexão ao case. Duas unidades são necessárias (uma para cada luva/pulso), totalizando R$ 59,86.

<div align="center">
  <img src="./assets/esp.png" alt="ESP32-C3 Mini" width="400"/>
  <p><em>Figura 2: Módulo ESP32-C3 Mini (placa de desenvolvimento)</em></p>
</div>

#### Pilha CR2032 e Suporte

Cada relógio-pulso será alimentado por 1 CR2032 (3 V). Sugere-se comprar em cartela de 5 unidades (exemplo Elgin, aproximadamente R$ 15,72)<sub>[4](#ref4)</sub>, ficando 2 usadas (restam sobras). Para fixar a pilha na placa, um suporte horizontal para CR2032 custa R$ 1,80 cada (vendido no site RMS Componentes<sub>[5](#ref5)</sub>). Portanto, 2 suportes saem R$ 3,60. Destaca-se que suportes com chave liga/desliga (ex. MakerHero) existem, mas o suporte básico é mais barato e ocupa menos espaço.

<div align="center">
  <img src="./assets/bateria.png" alt="Bateria CR2032 e suporte" width="400"/>
  <p><em>Figura 3: Bateria CR2032 e suporte horizontal para fixação</em></p>
</div>

#### Fios Jumpers 4 Vias

Utilizam-se cabos multiconectores (fêmea-macho) para unir os sensores ao microcontrolador. Como medida de custo, pode-se adquirir um kit de jumper (ex. 5 cabos 4‑vias com pinagem 2,54 mm) por cerca de R$ 10 a 15 ou kits maiores (25 peças por aproximadamente R$ 40). Na estimativa abaixo, foram considerados R$ 40 para suprir cabos extras e eventuais reposições. Não foi encontrado fornecedor nacional específico, mas MercadoLivre e lojas de componentes vendem esses fios genéricos com várias cores.

<div align="center">
  <img src="./assets/jumper.png" alt="Cabos jumper" width="400"/>
  <p><em>Figura 4: Cabos jumper fêmea-macho de 4 vias</em></p>
</div>

#### Velcro Adesivo

Necessário para prender o módulo no pulso (como "pulseira") e organizar cabos. Uma fita autocolante de velcro (25 mm × 1 m) sai em torno de R$ 24,99<sub>[6](#ref6)</sub>. Exemplo: Fita Velfix autoadesiva 25 mm × 1 m (preto) por R$ 24,99 no Magalu. Cobre mais de um pulso e ainda sobra material para ajustes. Em todo caso, velcro pode ser comprado em outras larguras conforme necessidade (5 a 20 mm).

<div align="center">
  <img src="./assets/velcro.png" alt="Fita velcro" width="400"/>
  <p><em>Figura 5: Fita velcro autoadesiva para fixação</em></p>
</div>

#### Case para o Módulo

Não foi encontrado um modelo específico pronto; sugere-se usar uma caixa plástica genérica (ABS) ou case impresso em 3D. Por exemplo, caixas de montagem eletrônica (aproximadamente 50 × 30 × 15 mm) custam em torno de R$ 20,00. Alternativamente, kits que incluem case customizado para ESP32 C3 estão na faixa de R$ 60 a 80 (módulo incluso), mas como a placa já está disponível, um case simples é suficiente. O valor em tabela (R$ 20) é estimado para caixa ABS neutra.

#### Luvas de Tecido (4 fios)

Foram escolhidas luvas simples de algodão tricotado (pigmentadas ou não) para suportar os sensores. Um par sai muito barato: por exemplo, um kit de 3 pares custa R$ 22,66 (pix)<sub>[7](#ref7)</sub>, ou cerca de R$ 7,55 por par. Assim, dois pares (um por montagem) custam aproximadamente R$ 15,10. Na tabela foram utilizados R$ 15,10 (valor de 2 pares). Em geral essas luvas são flexíveis e permitem colar ou costurar os FSR na ponta dos dedos e palma.

<div align="center">
  <img src="./assets/luva.png" alt="Luvas de algodão" width="400"/>
  <p><em>Figura 6: Luvas de algodão tricotado 4 fios</em></p>
</div>

---

#### Resumo de Custos

Em resumo, usando os menores preços encontrados, o custo estimado por par de luvas é: **R$ 1.222,79**. A Tabela 1 abaixo detalha cada item, quantidade, preços unitários e links. Observações de qualidade/prazo: sensores FSR são precisos apenas para detectar pressão qualitativamente<sub>[1](#ref1)</sub> (não fornecem leitura exata de força), mas servem bem a protótipos. Os prazos variam por fornecedor (lojas locais como Usinainfo entregam em dias; compras via ML/AliExpress podem demorar semanas). Opções de entrega grátis aparecem em alguns anúncios (veja tabela).

##### Tabela 1: Lista de Componentes e Custos

| Item | Qtde | Preço unitário (R$) | Total (R$) | Link para compra | Fornecedor |
|------|------|---------------------|------------|------------------|------------|
| Sensor de força resistivo FSR 0,5″ | 12 | 86,96 | 1.043,52 | [FSR 0,5" – Usinainfo]<sub>[2](#ref2)</sub> | Usinainfo (RS) |
| ESP32-C3 Mini (16 pinos, USB-C) | 2 | 29,93 | 59,86 | [ESP32-C3 Mini – Usinainfo]<sub>[3](#ref3)</sub> | Usinainfo (RS) |
| Bateria CR2032 3V (cartela c/5) | 1 | 15,72 | 15,72 | [Bateria CR2032 – Magalu]<sub>[4](#ref4)</sub> | Magazine Luiza (via Napatinha) |
| Suporte para CR2032 (porta-pilha) | 2 | 1,80 | 3,60 | [Suporte CR2032 – RMS]<sub>[5](#ref5)</sub> | RMS Componentes |
| Cabos jumper 4 vias | — | ~10,00 (unid.) | ~40,00 | Kit genérico fêmea-macho | MercadoLivre (vários) |
| Fita velcro autoadesiva (25×1000 mm) | 1 | 24,99 | 24,99 | [Velcro 25×1000mm – Magalu]<sub>[6](#ref6)</sub> | Magazine Luiza (Velfix) |
| Case protetor (ABS ou similar) | 1 | 20,00 (est.) | 20,00 | — | Eletrônica genérica |
| Luva tricotada 4 fios (par) | 2 | 7,55 (par) | 15,10 | [Kit 3 pares luva 4 fios – Magalu]<sub>[7](#ref7)</sub> | Magazine Luiza (via MR Vendas) |
| **Total estimado (por par de luvas)** | — | — | **1.222,79** | | |


### 5.2. **Análise de Custos Tecnológicos**

O desenvolvimento de uma IDE sensorial para reabilitação motora demanda não apenas componentes físicos, mas uma **infraestrutura tecnológica robusta e escalável**. Esta seção detalha os investimentos necessários em servidores, banco de dados, domínio e ferramentas de software que sustentarão o sistema durante os três primeiros meses de operação — período crítico para validação do MVP (Produto Mínimo Viável) e testes com usuários reais.

A estratégia adotada prioriza **serviços em nuvem de baixo custo** e **ferramentas com camadas gratuitas**, permitindo que o projeto acadêmico mantenha custos controlados sem comprometer a qualidade técnica ou a experiência do usuário. À medida que o sistema demonstrar viabilidade e atrair mais usuários, os custos poderão ser reavaliados e escalados de forma gradual.

#### **Infraestrutura em Nuvem e Hospedagem**

Para hospedar a API REST que processa os dados sensoriais das luvas e gerencia a comunicação com o frontend, optou-se por plataformas como **Railway** ou **Render**. Essas soluções oferecem deploy simplificado, escalabilidade automática e integração com Git, facilitando atualizações contínuas durante o desenvolvimento. O custo estimado é de **R$ 40,00 mensais**, totalizando **R$ 120,00** no trimestre inicial.

O **banco de dados PostgreSQL** será hospedado no **Neon.tech** ou Railway, serviços especializados que fornecem backups automáticos, alta disponibilidade e recursos de análise. Com um custo de **R$ 50,00 por mês** (R$ 150,00 no total), essa escolha garante que os dados dos exercícios, métricas de desempenho e histórico dos pacientes sejam armazenados com segurança e acessados rapidamente.

O **frontend da IDE** — interface onde terapeutas e pacientes interagem com o sistema — será hospedado no **Vercel** ou **Netlify**, plataformas que oferecem planos gratuitos para projetos acadêmicos e startups. Essa decisão elimina custos de hospedagem web no período inicial, permitindo foco total no desenvolvimento das funcionalidades essenciais.

#### **Tabela 2 — Custos Tecnológicos (3 meses de operação)**

| **Recurso** | **Descrição / Serviço** | **Custo mensal (R$)** | **Custo total (R$)** | **Fornecedor** |
|--------------|--------------------------|-----------------------:|---------------------:|----------------|
| Backend (API REST) | Hospedagem da API (Render / Railway) | 40,00 | 120,00 | Railway / Render |
| Banco de Dados | PostgreSQL (Neon.tech / Railway) | 50,00 | 150,00 | Neon.tech |
| Hospedagem Web | Frontend (Vercel / Netlify) | 0,00 | 0,00 | Vercel |
| **Total (3 meses)** | — | — | **270,00** | — |

**Observações importantes:**
- A infraestrutura foi dimensionada para suportar **até 50 usuários simultâneos** durante a fase de testes, suficiente para validação clínica.
- Todos os serviços escolhidos **permitem migração facilitada** caso o projeto precise de recursos mais robustos no futuro.
- O uso estratégico de **planos gratuitos e de baixo custo** reduz barreiras financeiras, permitindo que o orçamento seja concentrado no desenvolvimento humano e nos componentes de hardware.

---

### 5.3. **Custos de Desenvolvimento Humano**

O coração do projeto está no trabalho da equipe multidisciplinar de **sete desenvolvedores estudantes do Inteli**, que combinarão conhecimentos em engenharia de software, design de interfaces, sistemas embarcados e análise de dados. Cada integrante dedicará **100 horas** ao longo de dez semanas, trabalhando de forma integrada para criar uma solução completa e funcional.

O valor-hora foi estimado em **R$ 30,00**, considerando a natureza acadêmica do projeto e a formação técnica avançada dos participantes. Esse investimento totaliza **R$ 21.000,00**, representando a maior parcela do orçamento e refletindo a complexidade do desenvolvimento de uma IDE sensorial com integração hardware-software.

| **Descrição** | **Quantidade** | **Valor Hora (R$)** | **Custo Total (R$)** |
|----------------|:--------------:|--------------------:|---------------------:|
| 7 desenvolvedores × 100h | 700 horas | 30,00 | **21.000,00** |

---

### **Resumo Geral dos Custos**

Consolidando todas as frentes de investimento, o projeto apresenta um orçamento equilibrado entre **desenvolvimento humano, infraestrutura tecnológica e hardware físico**. A maior parte dos recursos é direcionada ao time de desenvolvimento, refletindo a natureza inovadora e customizada da solução proposta.

| **Categoria** | **Descrição** | **Custo (R$)** |
|----------------|----------------|----------------:|
| **Desenvolvimento humano** | 7 devs × 100h × R$30/h | **21.000,00** |
| **Infraestrutura tecnológica** | Servidores, domínio, banco de dados | **270,00** |
| **Hardware (luvas sensoriais)** | Componentes físicos (FSR, ESP32 etc.) | **1.222,79** |
| **Total estimado** | — | **22.492,79** |

Esse investimento inicial de **R$ 22.562,79** representa o capital necessário para desenvolver, testar e validar a solução ao longo de três meses. É importante ressaltar que se trata de um **projeto de pesquisa aplicada**, cujo objetivo primário é demonstrar viabilidade técnica e clínica, e não gerar receita imediata.

---

### **Projeção Anual e Sustentabilidade Financeira**

Por se tratar de um **projeto acadêmico vinculado ao Inteli e à FMUSP**, não há expectativa de receita no primeiro ano de operação. O foco está em construir uma prova de conceito robusta, coletar dados clínicos e publicar resultados que possam contribuir para o avanço da reabilitação motora assistida por tecnologia.

**Investimento total projetado no 1º ano: R$ 22.562,79**

Esse valor será alocado da seguinte forma:
- **93,1%** em desenvolvimento humano (expertise técnica)
- **5,4%** em componentes de hardware (protótipo funcional)
- **1,5%** em infraestrutura tecnológica (operação digital)

#### **Planejamento para Escalabilidade e Comercialização**

Caso os resultados dos testes clínicos sejam positivos e haja interesse de instituições de saúde em adotar a tecnologia, o projeto poderá evoluir para uma **fase de produção em escala e comercialização**. Nesse cenário, os custos aumentarão, mas serão compensados por receitas provenientes de licenciamento, venda de dispositivos ou parcerias institucionais.

A tabela abaixo apresenta uma projeção conservadora dos custos operacionais a partir do **segundo ano**, considerando um modelo de negócio sustentável:

| **Categoria** | **Custo mensal (R$)** | **Custo anual (R$)** | **Observações** |
|----------------|----------------------:|----------------------:|----------------|
| Hospedagem e manutenção da plataforma | 120,00 | 1.440,00 | Escalabilidade para 200+ usuários ativos |
| Produção de 10 pares/mês (escala industrial) | 600,00 / unidade | 72.000,00 | Redução de 50% no custo unitário por economia de escala |
| Suporte técnico e atualizações | 1.000,00 | 12.000,00 | Equipe dedicada para manutenção e novos recursos |
| Licenciamento, domínio e certificações | 100,00 | 1.200,00 | Certificados SSL, conformidade LGPD |
| **Total anual (ano 2 em diante)** | — | **~86.640,00** | — |

#### **Formação do Preço de Assinatura (Modelo SaaS)**

Para garantir a sustentabilidade financeira do projeto, é necessário calcular o valor da assinatura mensal da plataforma considerando custos operacionais, margem de lucro e impostos. Considerando uma meta de **120 assinaturas ativas** (clínicas e profissionais de saúde):

**Cálculo do custo por assinatura:**
- Custo operacional anual: R$ 86.640,00
- Custo mensal total: R$ 7.220,00
- Custo por assinatura/mês: R$ 7.220,00 ÷ 120 = **R$ 60,17**

**Composição do preço final:**

| **Item** | **Valor (R$)** | **% sobre preço final** |
|----------|---------------:|------------------------:|
| Custo operacional base | 60,17 | 33,4% |
| Margem de lucro (40%) | 72,20 | 40,0% |
| Impostos (27%: PIS 1,65% + COFINS 7,6% + ISS 5% + Simples 12,75%) | 48,63 | 27,0% |
| **Preço de assinatura mensal** | **R$ 180,00** | **100%** |

**Receita anual projetada:**
- 120 assinaturas × R$ 180,00 × 12 meses = **R$ 259.200,00/ano**
- Lucro líquido anual: R$ 259.200,00 - R$ 86.640,00 (custos) - R$ 69.984,00 (impostos) = **R$ 102.576,00**

Este modelo de precificação garante **cobertura total dos custos operacionais**, **margem de lucro saudável** para reinvestimento em melhorias e **conformidade com obrigações fiscais**.

---

É importante destacar que, com a **entrada de receitas** a partir do segundo ano, esses custos deixam de ser apenas investimento e passam a integrar o **custo operacional** de um produto consolidado no mercado. Possíveis fontes de receita incluem:

- **Venda direta de kits de luvas sensoriais** para clínicas e hospitais
- **Assinatura mensal da plataforma** (modelo SaaS) para terapeutas
- **Parcerias com planos de saúde** para reembolso de tratamentos
- **Licenciamento da tecnologia** para fabricantes de dispositivos médicos

Dessa forma, o projeto **equilibra rigor acadêmico com visão de mercado**, garantindo que a solução desenvolvida tenha potencial de impacto real na vida de pacientes e profissionais de saúde.

#### Referências

<a id="ref1"></a>[1] [Sensor de Força Resistivo 0.5″ FSR402 - Usinainfo](https://www.usinainfo.com.br/outros-sensores-arduino/sensor-de-forca-resistivo-05-fsr402-5124.html)

<a id="ref2"></a>[2] [Sensor de Força Resistivo 0.5″ FSR402 - Usinainfo](https://www.usinainfo.com.br/outros-sensores-arduino/sensor-de-forca-resistivo-05-fsr402-5124.html)

<a id="ref3"></a>[3] [ESP32-C3 Super Mini com WiFi e Bluetooth com USB-C - Usinainfo](https://www.usinainfo.com.br/esp32/esp32-c3-super-mini-com-wifi-e-bluetooth-com-usb-c-8967.html?srsltid=AfmBOoqiWNqGh3vScVmvJXPSKz3HUcMmWijMI7q4UDKxluGGk2yzklzT)

<a id="ref4"></a>[4] [Bateria Cr2032 em Promoção no Magazine Luiza](https://www.magazineluiza.com.br/busca/bateria+cr2032/)

<a id="ref5"></a>[5] [Suporte para Bateria CR2032 Horizontal – Porta Pilha 3V](https://www.rmscomponentes.com.br/site/suporte-para-bateria-cr2032-horizontal-porta-pilha-3v)

<a id="ref6"></a>[6] [Fita Fecho De Contato em Promoção no Magazine Luiza](https://www.magazineluiza.com.br/busca/fita+fecho+de+contato/)

<a id="ref7"></a>[7] [Kit 3 Pares de Luva Cotton Preta Tricotada 4 fios Volk - Magazine Luiza](https://www.magazineluiza.com.br/kit-3-pares-de-luva-cotton-preta-tricotada-4-fios-volk-ca36348-luva-algodao-frio-flexivel-confortavel-respiraveis-oem/p/gfkf2dd279/pi/lvpo/?seller_id=mrvendasonline)