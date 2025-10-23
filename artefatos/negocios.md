# Entendimento de Negócio

## TAM, SAM e SOM - RehabSense

### TAM (Mercado Total Endereçável)

O TAM representa o potencial total de receita se o produto atingisse 100% do mercado alvo<sup>[1](#ref1)</sup>. Para o RehabSense, estimamos 50.000 clínicas de reabilitação no Brasil. Cada clínica investiria em média R$ 1.222,79 em hardware (par de luvas sensoriais) e R$ 1.384,80/ano em assinatura do software (R$ 115,40/mês × 12 meses). Assim, o faturamento total potencial é de aproximadamente 50.000 × (1.222,79 + 1.384,80) ≈ R$ 130,4 milhões.

A tabela abaixo resume esse cálculo:

| Critério | Clínicas | Preço HW (R$) | Receita HW (R$) | SaaS/ano (R$) | Receita SaaS (R$) | Total (R$) |
|--------------|-------------:|------------------:|--------------------:|------------------:|----------------------:|---------------:|
| TAM (Brasil) | 50.000 | 1.222,79 | 61.139.500 | 1.384,80 | 69.240.000 | 130.379.500 |

Essa estimativa segue a metodologia tradicional de calcular o TAM como (clientes potenciais) × (receita média por cliente)<sup>[1](#ref1)</sup>. Adotamos os valores de hardware e SaaS fornecidos, obtendo cerca de R$ 61,14 milhões em hardware e R$ 69,24 milhões em SaaS, totalizando ~R$ 130,4 milhões.

---

### SAM (Mercado Endereçável Acessível)

O SAM é a parcela do TAM que é realmente acessível e relevante para o negócio<sup>[2](#ref2)</sup>. Considerando apenas as clínicas mais propensas à adoção digital (por exemplo, instituições já informatizadas e abertas a novas tecnologias), projetamos que isso corresponda a 30–40% do TAM. 

Essa faixa baseia-se no perfil de mercado – sabemos que 89% dos estabelecimentos de saúde brasileiros já usam sistemas eletrônicos de registro<sup>[3](#ref3)</sup>, mas a adesão a novas tecnologias ainda cresce gradualmente (apenas ~30% dos médicos fizeram treinamento recente em TI em saúde<sup>[4](#ref4)</sup>). 

Dessa forma, estimamos 15.000 clínicas (30%) a 20.000 clínicas (40%) como nosso SAM. A tabela abaixo mostra o faturamento anual resultante para esses cenários:

| **Critério** | **Clínicas** | **Preço HW (R$)** | **Receita HW (R$)** | **SaaS/ano (R$)** | **Receita SaaS (R$)** | **Total (R$)** |
|--------------|-------------:|------------------:|--------------------:|------------------:|----------------------:|---------------:|
| SAM (30% do TAM) | 15.000 | 1.222,79 | 18.341.850 | 1.384,80 | 20.772.000 | 39.113.850 |
| SAM (40% do TAM) | 20.000 | 1.222,79 | 24.455.800 | 1.384,80 | 27.696.000 | 52.151.800 |

No cenário de 30% do TAM, a receita anual projetada seria ~R$ 39,1 milhões (18,34M em hardware + 20,77M em SaaS). No de 40%, chega a R$ 52,2 milhões (24,46M + 27,70M). Esses valores refletem um mercado atingível de forma conservadora, filtrando apenas as clínicas mais engajadas tecnologicamente<sup>[2](#ref2)[3](#ref3)[4](#ref4)</sup>.

---

### SOM (Mercado Obtido Realisticamente)

O SOM é a parte do SAM que a empresa pode capturar realisticamente no horizonte considerado<sup>[5](#ref5)</sup>. Para o RehabSense, fizemos uma projeção conservadora de 3 anos, com os seguintes pressupostos:

#### **Ano 1 (Validação do MVP)**
Foco em testes com até 50 usuários simultâneos (em contexto acadêmico ou pilotos clínicos), sem vendas ou receita esperadas neste estágio inicial.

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

### Referências

<a id="ref1"></a>[1] TAM, SAM e SOM: o que significam e como são calculados | Amazon Ads  
https://advertising.amazon.com/pt-br/library/guides/tam-sam-som

<a id="ref2"></a>[2] TAM, SAM e SOM: o que significam e como são calculados | Amazon Ads  
https://advertising.amazon.com/pt-br/library/guides/tam-sam-som

<a id="ref3"></a>[3] Região do Centro-Oeste é destaque na adoção de tecnologias que otimizam a assistência ao paciente - FBH  
https://fbh.com.br/regiao-do-centro-oeste-e-destaque-na-adocao-de-tecnologias-que-otimizam-a-assistencia-ao-paciente/

<a id="ref4"></a>[4] Região do Centro-Oeste é destaque na adoção de tecnologias que otimizam a assistência ao paciente - FBH  
https://fbh.com.br/regiao-do-centro-oeste-e-destaque-na-adocao-de-tecnologias-que-otimizam-a-assistencia-ao-paciente/

<a id="ref5"></a>[5] TAM, SAM e SOM: o que significam e como são calculados | Amazon Ads  
https://advertising.amazon.com/pt-br/library/guides/tam-sam-som

---