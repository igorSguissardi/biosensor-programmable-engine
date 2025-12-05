# **IDE – Versão 3 (Sprint 4)**

Documento técnico de evolução e validação da IDE da linguagem **TOYA**.
Este arquivo descreve: 
- Testes de usabilidade com profissionais da saúde
- Melhorias aplicadas
- Integração semântica
- Geração de código
- Integração com IA 
- Orientações para reprodutibilidade.

---

# **1. Visão Geral da Versão 3**

Nesta versão, a IDE foi ampliada para suportar todo o pipeline do compilador TOYA:

* Análise léxica
* Análise sintática
* Análise semântica
* Geração de código
* Integração com IA generativa
* Visualização semântica e de código intermediário
* Testes de usabilidade com terapeutas ocupacionais/fisioterapeutas

---

# **2. Testes de Usabilidade com Profissionais da Saúde**

A planilha de testes de usabilidade pode ser encontrada no link abaixo:
[Planilha dos Testes de Usabilidade](./assets/resultados_teste_usabilidade.xlsx)

## **2.1. Metodologia**

* Descrição do protocolo usado (com referência ao template sugerido).
* Perfil dos participantes (quantidade, formação, contexto).
* Ambiente dos testes (online, laboratório, notebook/tablet etc.).
* Critérios avaliados: clareza das tarefas, tempo de execução, dificuldades, erros e percepção de usabilidade.

**Descrição do protocolo:** Foi utilizado um protocolo de teste de usabilidade baseado em tarefas (Task-Based Usability Testing). Os participantes foram convidados a realizar 7 fluxos principais do sistema, simulando o cotidiano de um Terapeuta Ocupacional. A coleta de dados foi híbrida, observando-se a taxa de sucesso, o tempo/facilidade de execução e a satisfação subjetiva (comentários verbais).

***nota**: Os testes foram realizados e documentados utilizando o template disponibilizado a seguir: https://docs.google.com/spreadsheets/d/13qnga48aDFGtKY6dnj-6_gJ7aHyvJw8auk77j5Y3DMM/edit?usp=sharing* 

**Perfil dos participantes:**
* Total de 6 testers (Patrick, Isabela Duarte, Agata, Isabela M., Marília, Isabela F.)
* Perfil: Usuários simulando a persona de Terapeutas Ocupacionais com variados níveis de familiaridade tecnológica

**Ambiente dos testes:** Ambiente desktop/web, com interação via mouse e teclado.

**Critérios avaliados:**
* **Eficácia:** O usuário conseguiu completar a tarefa?
* **Eficiência:** Quantos erros ou desvios ocorreram?
* **Satisfação:** Qual a percepção sobre a interface (UI) e o fluxo (UX)?
* **Acessibilidade:** Facilidade de uso das ferramentas de inclusão.

**Resultados dos Testes:** Dados detalhados de todos os testers estão disponíveis no template oficial: [Relatório Completo de Testes de Usabilidade](https://docs.google.com/spreadsheets/d/1u1atEWLyhjArcl-OY_0pgttc01zyOvDE8l0RxIfpehk/edit?usp=sharing)


## **2.2. Tarefas Aplicadas**

Abaixo estão as 7 tarefas executadas pelos 6 participantes, com enunciados claros e etapas de navegação detalhadas:

### **Tarefa 1: Cadastrar um novo Paciente**
* **Objetivo:** Validar o fluxo de entrada de dados e formulários.
* **Etapas de Navegação:**
  1. Fazer login no sistema
  2. Acessar página de Pacientes via dashboard ou menu lateral
  3. Clicar no botão "Novo Paciente" ou "Cadastrar Paciente"
  4. Completar formulário seguindo as seções:
     - Dados básicos (nome, CPF, data de nascimento, etc.)
     - Dados de contato (e-mail, telefone, endereço)
     - Dados de trabalho
     - Atividades diárias
     - Histórico clínico e diagnóstico
  5. Clicar em "Salvar" ou "Cadastrar"
  6. Visualizar paciente cadastrado na listagem
* **Problemas Identificados:**
  - Formulário extenso gera alta carga cognitiva
  - Falta de indicação de campos obrigatórios (sem asterisco *)
  - Dúvidas no preenchimento de campos descritivos de texto livre ("Histórico", "Diagnóstico")
  - Falta de validação em e-mail e telefone
  - Pacientes podem não ter e-mail (campo deveria ser opcional)

### **Tarefa 2: Criar uma Programação de Exercícios**
* **Objetivo:** Configurar uma rotina de reabilitação com múltiplos exercícios.
* **Etapas de Navegação:**
  1. Acessar página de Pacientes
  2. Selecionar o paciente desejado na listagem
  3. Clicar em "Nova Programação" ou "Editar Programação"
  4. Criar programação com 3 exercícios:
     - Selecionar primeiro exercício do catálogo
     - Configurar parâmetros (repetições, séries, força alvo, etc.)
     - Adicionar exercício à programação
     - Repetir para segundo e terceiro exercícios
  5. Salvar programação completa
  6. Visualizar plano terapêutico na página do paciente
* **Problemas Identificados:**
  - Interface de parâmetros "Força Alvo" é confusa e abstrata (sem unidade de medida)
  - Fluxo lento: permite adicionar apenas um exercício por vez
  - Falta de visualização prévia da descrição do exercício no plano final
  - 100% dos testers não utilizaram o campo "Força Alvo"
  - Falta opção de exercícios padrões ou templates

### **Tarefa 3: Agendar Sessão**
* **Objetivo:** Marcar um horário de atendimento na agenda.
* **Etapas de Navegação:**
  1. Acessar módulo "Agenda" via menu lateral ou navbar
  2. Clicar em "Agendar Consulta" ou "Nova Sessão"
  3. Completar formulário de agendamento:
     - Selecionar paciente
     - Escolher data e horário
     - Selecionar sala/local
     - Adicionar observações (opcional)
  4. Confirmar agendamento
  5. Visualizar sessão agendada no calendário
* **Problemas Identificados:**
  - Sistema permite agendamento em datas retroativas (erro crítico de validação)
  - Expectativa frustrada de funcionalidade "arrastar e soltar" (drag & drop) no calendário
  - Possibilidade de conflito de horário, sala ou terapeuta não é validada

### **Tarefa 4: Configurar a Luva antes da Sessão**
* **Objetivo:** Conectar e testar o hardware de captura de movimentos.
* **Etapas de Navegação:**
  1. Acessar "Configurações da Luva" via menu ou ícone específico
  2. Verificar status de conexão da luva
  3. Escanear dispositivos Bluetooth disponíveis
  4. Selecionar e conectar dispositivo
  5. Testar sensores de movimento
  6. Confirmar funcionamento correto
* **Problemas Identificados:**
  - Tarefa concluída com sucesso por todos os testers
  - Sem observações críticas (possível viés de simulação, pois hardware real não estava conectado)
  - Feedback limitado sugere fluxo simples ou falta de profundidade no teste

### **Tarefa 5: Executar uma Sessão de Terapia**
* **Objetivo:** Simular o atendimento completo ao paciente durante uma sessão.
* **Etapas de Navegação:**
  1. Acessar módulo "Agenda"
  2. Selecionar a sessão agendada para o paciente
  3. Clicar em "Iniciar Sessão" ou botão equivalente
  4. Executar primeiro exercício da programação
  5. Pular segundo exercício (testar funcionalidade de skip)
  6. Executar terceiro exercício
  7. Finalizar sessão com observações do terapeuta
  8. Visualizar resultado e relatório da sessão
* **Problemas Identificados:**
  - Botão "Iniciar Sessão/Exercício" parece desabilitado (cor cinza) - problema grave de affordance
  - Usuários perdidos sobre onde clicar para começar
  - Falta de orientação visual durante execução
  - Descrição do movimento/exercício deveria aparecer na lateral durante execução
  - Momento de "Salvar" ao final não é intuitivo
  - Taxa de sucesso: 85% (1 falha de 6 testers)

### **Tarefa 6: Criar uma Programação via Código (IA)**
* **Objetivo:** Usar assistente de IA para gerar exercícios personalizados automaticamente.
* **Etapas de Navegação:**
  1. Acessar página de Pacientes
  2. Selecionar paciente desejado
  3. Acessar "Nova Programação" ou "Editar Programação"
  4. Localizar e clicar na aba/botão de "IA e Código" ou "Assistente IA"
  5. Escrever descrição em linguagem natural do exercício desejado (prompt)
  6. Clicar em "Gerar com IA"
  7. Revisar código TOYA gerado
  8. Clicar em "Buildar" ou "Validar Exercício" para compilar
  9. Verificar debug, tokens e possíveis erros
  10. Salvar programação gerada
* **Problemas Identificados:**
  - Alta fricção para encontrar funcionalidade (botão escondido em submenu)
  - Confusão com termo técnico "Buildar" vs "Salvar" (jargão de desenvolvimento)
  - Prompt da IA instável: gerou código com erro em alguns casos
  - Dúvida sobre tamanho/formato do prompt necessário
  - Falta de placeholder ou exemplo de comando (ex: "Crie um exercício de pinça...")

### **Tarefa 7: Ativar Acessibilidade**
* **Objetivo:** Testar ferramentas de inclusão (Libras, alto contraste, aumento de texto).
* **Etapas de Navegação:**
  1. Fazer login no sistema (se necessário)
  2. Localizar botão de acessibilidade (ícone universal ou menu)
  3. Ativar modo "Alto Contraste"
  4. Ativar "Aumento de Texto" (tamanho de fonte)
  5. Ativar "Avatar de Libras" (para usuários surdos)
  6. Testar funcionalidades em diferentes telas
* **Problemas Identificados:**
  - Avatar de Libras dessincronizado (não traduz texto selecionado corretamente)
  - Botão de Libras pouco visível e difícil de encontrar
  - Alto contraste e aumento de fonte funcionam bem (feedback positivo)
  - Cores dos botões não estão consistentes entre os modos

## **2.3. Registros Detalhados dos Testes**

Síntese dos comportamentos observados nos 6 testers:

| Tarefa | Taxa de Sucesso | Principais Dificuldades e Comportamentos |
|--------|-----------------|------------------------------------------|
| 1. Cadastro | 100% | Apesar do sucesso, houve alta carga cognitiva. Testers (Isabela F.) não sabiam quais campos eram obrigatórios pois não havia *. Testers (Isabela M.) travaram em campos de texto livre ("O que escrevo aqui?"). Patrick e Isabela D. notaram falta de validação em e-mail/telefone. |
| 2. Programação | 100% | O conceito de "Força Alvo" gerou confusão generalizada. Marília sentiu falta de ver a descrição do exercício no plano final. Isabela M. solicitou inserção em massa de exercícios para agilizar. |
| 3. Agenda | 100% | Tarefa mais fluida. O erro crítico foi lógico: Isabela D. conseguiu agendar uma consulta para o passado. Isabela M. tentou arrastar o agendamento (drag & drop) e falhou. |
| 4. Configurar Luva | 100% | Todos completaram. Feedback limitado, sugerindo que o fluxo é simples ou a simulação do hardware não gerou atrito real. |
| 5. Executar Sessão | 85% | Marília relatou um problema grave de UI: botão "Iniciar" estava cinza, parecendo inativo. Isabela F. não sabia que precisava "Salvar" ao final. Falta de orientação visual durante a execução. |
| 6. Código/IA | 100% | Alta fricção para encontrar a funcionalidade (Testers 1 e 3 demoraram a achar). Isabela F. confundiu "Buildar" com "Salvar". Isabela M. gerou um código com erro e ficou em dúvida sobre o tamanho do prompt necessário. |
| 7. Acessibilidade | 100% | Alto contraste e aumento de fonte funcionam bem. O recurso de Libras falhou para Marília (o avatar não correspondia ao texto selecionado). |

### **Análise Comparativa: Validação Cruzada dos Resultados**

A condução dos testes com 6 participantes permitiu identificar padrões consistentes e validar a severidade dos problemas detectados. Abaixo, uma análise consolidada por tarefa:

#### **Tarefa 1 - Cadastrar Paciente**
**O que se confirmou:**
- Formulário extenso e cansativo para todos os testers
- Problema de campos obrigatórios é recorrente e crítico

**Observações:**
- **Campos Obrigatórios (P02):** Confirmado por Isabela F., Patrick e Isabela D. - nenhum tester identificou quais campos eram obrigatórios sem tentar salvar
- **Dificuldade em Texto Livre:** Isabela M. travou nos campos descritivos ("Histórico", "Diagnóstico"), sugerindo necessidade de placeholders com exemplos
- **Validação Técnica:** Patrick e Isabela D. encontraram erros em e-mail/telefone que foram aceitos pelo sistema
- **Contradição de Percepção:** Enquanto 4 testers relataram fricção, Marília achou o fluxo "perfeito" - indica que o problema é mais de clareza/orientação do que técnico

#### **Tarefa 2 - Criar Programação**
**O que se confirmou:**
- Interface de parâmetros não é intuitiva
- **100% dos testers não utilizaram o campo "Força Alvo"** - forte indicador de problema de design

**Observações:**
- **Parâmetro "Força" (P07):** Todos ignoraram ou não compreenderam a função; abstrato demais sem unidade de medida
- **Inserção em Massa:** Isabela M. solicitou adicionar múltiplos exercícios de uma vez - fluxo atual é muito lento
- **Falta de Visualização:** Marília pediu que a descrição do exercício apareça no resumo do plano terapêutico
- **Indicadores Visuais:** Isabela F. novamente reclamou da falta de marcação de campos obrigatórios

#### **Tarefa 3 - Agendar Sessão**
**O que se confirmou:**
- É a tarefa mais fácil e intuitiva do sistema
- Alta taxa de sucesso (100%) com baixa fricção

**Observações:**
- **Validação de Data (P01):** Isabela D. conseguiu agendar sessão no passado - bug crítico de lógica
- **Expectativa de Drag & Drop:** Isabela M. tentou arrastar agendamento no calendário (estilo Google Calendar) e frustrou-se
- **Conflitos:** Não há validação de conflito de horário, sala ou terapeuta

#### **Tarefa 4 - Configurar Luva**
**Análise:**
- 100% de sucesso, mas sem detalhes críticos em ambos os grupos
- Possível viés: testes foram feitos sem hardware real conectado (apenas simulação de cliques)
- Recomendação: refazer teste com luva física para validar fluxo real

#### **Tarefa 5 - Executar Sessão**
**O que se confirmou:**
- Usuários se perdem sobre onde clicar para iniciar
- Taxa de sucesso menor: 85% (1 falha de 6 testers)

**Observações:**
- **Botão Inativo (P03):** Marília relatou que o botão de "Iniciar" estava cinza, parecendo desabilitado - problema grave de affordance
- **Falta de Orientação:** Múltiplos testers hesitaram sobre próximo passo; falta feedback visual de progresso
- **Descrição do Exercício:** Marília sugeriu mostrar instruções do movimento na lateral direita durante execução
- **Momento de Salvar:** Isabela F. não sabia quando/como salvar ao final da sessão

#### **Tarefa 6 - Código/IA**
**O que se confirmou:**
- Funcionalidade poderosa, mas difícil de encontrar
- Terminologia técnica confunde terapeutas

**Observações:**
- **Descoberta do Botão (P04):** Testers 1 e 3 demoraram até 1 minuto procurando a funcionalidade - botão escondido
- **Jargão Técnico (P06):** Isabela F. confundiu "Buildar" com "Salvar" - termos de programação assustam usuários não-técnicos
- **Instabilidade da IA:** Isabela M. gerou código com erro de compilação - IA precisa de refinamento
- **Falta de Orientação:** Dúvida sobre tamanho/formato do prompt; necessário placeholder com exemplo

#### **Tarefa 7 - Acessibilidade**
**O que se confirmou:**
- Funcionalidades básicas (contraste, texto) funcionam bem
- Libras tem problemas sérios

**Observações:**
- **Bug no Avatar (P05):** Marília identificou dessincronização - avatar não traduzia texto selecionado corretamente
- **Descobribilidade:** Isabela D. e Agata tiveram dificuldade em encontrar botão de Libras (pouco destaque visual)
- **Feedback Positivo:** Alto contraste e aumento de fonte elogiados por Isabela F. e Patrick
- **Inconsistência:** Cores dos botões mudam entre modos de acessibilidade

## **2.4. Problemas Detectados, Severidade e Melhorias**

| ID | Descrição do Problema | Severidade | Categoria | Causa | Proposta de Melhoria | Prioridade |
|----|----------------------|------------|-----------|-------|---------------------|------------|
| P01 | Sistema permite agendamento em datas retroativas. | Crítica | Lógica | Falta de validação no Datepicker. | Implementar bloqueio de datas passadas no componente de calendário. | Imediata |
| P02 | Usuários não identificam campos obrigatórios no cadastro. | Alta | UI | Ausência de indicador visual (*). | Adicionar asterisco vermelho e legenda em campos obrigatórios. | Imediata |
| P03 | Botão de "Iniciar Sessão/Exercício" parece desabilitado (cor cinza). | Alta | UI | Escolha de paleta de cores (Affordance). | Alterar cor do botão ativo para Azul ou Verde (Primary Color). | Imediata |
| P04 | Funcionalidade de IA/Código difícil de encontrar. | Média | UX | Botão oculto em submenus ou pouco destaque. | Mover acesso à IA para uma aba principal ou botão de destaque na tela de Programação. | Alta |
| P05 | Avatar de Libras não traduz o texto selecionado corretamente. | Alta | Bug | Falha na integração da API do avatar. | Corrigir sincronização ou ocultar funcionalidade até reparo. | Alta |
| P06 | Termo "Buildar" confunde terapeutas; confusão com "Salvar". | Média | Conteúdo | Uso de jargão de desenvolvimento. | Renomear para "Testar Exercício" ou "Validar". | Média |
| P07 | Parâmetro "Força Alvo" abstrato e confuso. | Média | UX | Input de texto sem unidade ou escala visual. | Substituir por Slider ou Input numérico com unidade (ex: Kg/N). | Baixa |

## **2.5. Melhorias Implementadas: Sprints Anteriores e Atuais**

Com base na análise consolidada dos 6 testers, as seguintes ações foram priorizadas para correção imediata:

| Ação | Descrição | Status |
|------|-----------|--------|
| **Correção de Affordance (UI)** | Alteração da cor dos botões de ação na tela de execução de terapia (de cinza para cor primária), garantindo que o usuário saiba onde clicar. | Implementado |
| **Feedback Visual de Formulários** | Inclusão de indicadores de obrigatoriedade (*) em todos os formulários de paciente e exercício. | Implementado |
| **Validação Lógica de Agenda** | Implementação de regra de negócio que impede seleção de datas anteriores ao dia atual (min-date = today). | Implementado |
| **Ajuste Semântico** | Substituição do termo técnico "Buildar" por "Validar Exercício" na tela de criação via código, adequando a linguagem à persona do Terapeuta. | Implementado |
| **Instrução de IA** | Adição de placeholder na caixa de texto da IA com um exemplo de comando ("Ex: Crie um exercício de pinça..."), para reduzir a dúvida do usuário sobre o que escrever. | Implementado |
| **Correção de Campos** | Adição de sinalização visual para campos obrigatórios e bloqueio de envio de formulário sem preenchimento dos mesmos | Implementado |
| **Periodo de inicio da sessão** | Adição de verificação extra no horário de início da sessão | Implementado |
| **Melhoria modal de execicios** | Correção do texto do modal de alteração de exercícios e melhoria de fluxo | Implementado |

---

# **3. Integração com o Compilador (Léxico, Sintático, Semântico e Geração de Código)**

## **3.1. Arquitetura Integrada**

Explicar como a IDE agora conversa com os módulos:

* Pipeline de execução do compilador
* Arquivos/tarefas chamados em cada etapa
* Diagrama de fluxo (inserir imagem depois)

## **3.2. Validação Semântica**

Descrever regras semânticas implementadas:

* Declaração de variáveis
* Tipagem
* Escopos
* Tipos permitidos (numero, logico, texto...)
* Verificação de funções nativas
* Regras da linguagem TOYA

## **3.3. Exibição de Erros Semânticos**

* Como a IDE captura exceções do compilador
* Como exibe linha e mensagem
* Exemplos de erros

## **3.4. Geração de Código Intermediário**

* Tipo de representação gerada (árvore anotada, TAC etc.)
* Como é exibida no painel `codegen_visualizer`
* Arquivos gerados no `/testes/logs_execucao/`

---

# **4. Integração com IA Generativa**

## **4.1. Objetivo da Integração**

Descrever o propósito:

* Ajudar o terapeuta a gerar código TOYA automaticamente
* Reduzir erros de escrita
* Criar scripts mais rápido

## **4.2. Fluxo da Integração**

1. Usuário escreve um prompt
2. IDE envia prompt para API (modelo X)
3. IA retorna um código TOYA
4. IDE compila automaticamente
5. IDE exibe erros ou confirma compilação

Diagrama (a ser adicionado nas imagens do repositório).

## **4.3. Vídeo Demonstrativo**

Descrever o vídeo a ser incluído:

* Link do vídeo não listado
* Conteúdo demonstrado
* Testes realizados

---

# **5. Documentação Técnica e Reprodutibilidade**

## **5.1. Atualizações desde a Sprint 3**

Listar:

* Ajustes técnicos
* Correções de integração
* Melhorias estruturais nos módulos
* Upgrade no analisador semântico
* Ajustes no codegen

## **5.2. Instruções de Instalação**

Passo a passo:

* Clonar repositório
* Instalar dependências
* Rodar IDE localmente
* Rodar testes do compilador
* Como reproduzir testes de usabilidade

## **5.3. Estrutura de Pastas da IDE**

Adicionar a estrutura final:

```
/artefatos
    ide_versao3.md
    relatorio_testes_usabilidade.xlsx
    changelog.md
/src
    /ide
        /semantic_viewer
        /codegen_visualizer
        /components
        /docs
/testes
    /aplicacoes/exemplos_semanticos.txt
    /logs_execucao
        erros_semanticos.txt
        codigos_intermediarios.txt
```

## **5.4. Diagramas**

Adicionar:

* Diagrama da arquitetura
* Fluxo do compilador
* Fluxo IA → IDE → Compilador
* Interação com terapeutas

---

# **6. Conclusões**

Seção final contendo:

* Síntese dos resultados dos testes
* Quadro geral de melhorias
* Confirmação da integração completa do compilador
* Validação do uso por profissionais da saúde
* Próximos passos para a versão final da IDE

---

# **7. Referências**

Citar:

* Documentação original da linguagem
* Templates utilizados
* Artigos e normas de usabilidade

