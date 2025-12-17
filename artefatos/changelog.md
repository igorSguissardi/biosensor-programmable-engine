# Changelog - Sistema de Apoio a Terapeutas Ocupacionais

## [Sprint 5] - Dezembro 2025

### Contexto
Implementações baseadas nos testes de usabilidade realizados com 6 terapeutas ocupacionais (Patrick, Isabela Duarte, Agata, Isabela M., Marília, Isabela F.). As correções abaixo foram priorizadas para resolver problemas críticos identificados durante os testes.

---

### Branch: hotfix/integracao-gerador

#### [08/12/2025] - Componente CodeRunner: Sistema de Execução de Código TOYA
**Commits:** `7505e61`, `27cb2d4`, `f228260`

**Descrição:**
Implementação completa do componente CodeRunner (2.461 linhas) para execução de código TOYA transpilado em JavaScript dentro da IDE Electron. O componente permite compilar, executar e monitorar sessões terapêuticas programadas na linguagem TOYA.

**Funcionalidades Implementadas:**

1. **Sistema de Eventos Bidirecional**
   - Comunicação via `EventTarget` entre código TOYA e interface React
   - Eventos suportados: `session:start`, `session:end`, `exercise:start`, `exercise:progress`, `exercise:end`, `glove:connected`, `glove:data`, `output:show`
   - Publicação de eventos do frontend para controle: `control:action` (pause/resume/stop), `exercise:start-command`

2. **Gerenciamento de Sessão**
   - Criação dinâmica de `sessionId` único por execução
   - Injeção de script TOYA transpilado no DOM
   - Limpeza automática de event listeners ao finalizar sessão (`cleanupExecution`)
   - Prevenção de memory leaks com rastreamento de listeners em `eventListenersRef`

3. **Monitoramento de Exercícios**
   - Estado `ExerciseProgress` com: repetição atual, total de repetições, força média, tempo decorrido
   - Visualização em tempo real do progresso do exercício
   - Indicadores visuais de status (Iniciando, Em execução, Concluído)

4. **Dados dos Sensores**
   - Interface `SensorData` para 5 dedos: polegar, indicador, médio, anelar, mínimo
   - Atualização em tempo real via evento `glove:data`

5. **Painel de Controle de Eventos Customizados**
   - Botões configuráveis: Iniciar Exercício, Pausar, Retomar, Parar
   - Interface `CustomEventAction` com: id, label, eventType, payload, color, icon
   - Funções `addCustomEventAction` e `removeCustomEventAction` para extensibilidade

6. **Console de Saída e Logs**
   - Captura de mensagens `output:show` (função `mostrar()` do TOYA)
   - Log de eventos com timestamp (`ToyaEventLog`)
   - Funções de limpeza de console e logs

**Arquivos Modificados:**
- `src/frontend/src/renderer/pages/CodeRunner.tsx` (+2.461 linhas - componente completo)
- `src/frontend/src/renderer/pages/RehabilitationSession.tsx` (+380 linhas, -266 linhas)
- `src/frontend/src/renderer/pages/ResumoSessao.tsx` (+161 linhas)
- `src/frontend/src/renderer/services/compilerService.ts` (+84 linhas)

**Impacto:**
- Terapeutas podem executar exercícios programados em TOYA diretamente na IDE
- Feedback visual em tempo real durante sessões de reabilitação
- Controle completo de pausa/retomada/parada de exercícios
- Integração completa do ciclo: programação → compilação → execução → monitoramento

---

#### [06/12/2025] - Polyfill EventTarget e Gerador de Código
**Commit:** `27cb2d4`

**Mudanças no Gerador de Código (Python):**
- Adicionado polyfill para método `once` no EventTarget (não disponível nativamente)
- Implementação: `toyaEventEmitter.once = function(type, callback) { this.addEventListener(type, callback, { once: true }); }`
- Helper `emitEvent` para disparo padronizado de eventos customizados
- Sistema de controle de pausa via variável `__sessionPaused`
- Integração com `exercise:start-command` para sincronização de início de exercícios

**Arquivos Modificados:**
- `src/compilador/gerador-codigo/GeradorCodigo.py` (+37 linhas)
- `src/compilador/api/main.py` (+5 linhas)

---

#### [08/12/2025] - Integração do Gerador na Sessão de Reabilitação
**Commit:** `f228260`

**Mudanças:**
- Refatoração completa do componente `RehabilitationSession`
- Integração do código JavaScript gerado pelo compilador TOYA
- Fluxo de execução de sessão terapêutica com código programado

**Arquivos Modificados:**
- `src/frontend/src/renderer/pages/RehabilitationSession.tsx` (+380 linhas, -266 linhas)

---

### Adicionado

#### [04/12/2025] - Remoção Automática de Exercícios Anteriores
**Commit:** `66d5130`  
**Problema Resolvido:** Conflitos e duplicações ao editar planos de exercícios existentes

**Mudanças:**
- Implementada lógica de remoção automática de exercícios anteriores ao atualizar um plano terapêutico
- Refatoração do serviço de planos para garantir consistência de dados
- Prevenção de acúmulo de exercícios duplicados ou obsoletos no sistema
- Melhoria na integridade referencial do banco de dados

**Arquivos Modificados:**
- `src/backend/src/plans/plans.controller.ts` (+1 linha)
- `src/backend/src/plans/plans.service.ts` (+25 linhas, -18 linhas)

**Impacto:**
- Edição limpa e consistente de planos terapêuticos
- Eliminação de resíduos de versões anteriores
- Prevenção de duplicações não intencionais

---

#### [03/12/2025] - Tolerância de Horário e Condição Médica
**Commit:** `8541fa3`  
**Problema Resolvido:** P01 (Parcial) - Validação de agendamentos e adição de informações clínicas

**Mudanças na Agenda:**
- Adicionada tolerância de horário para início de sessões (janela de tempo flexível)
- Validação que permite iniciar sessão considerando pequenos atrasos
- Melhoria na experiência do terapeuta ao lidar com situações realistas

**Mudanças no Detalhamento do Paciente:**
- Adição do campo "Condição Médica" na visualização de detalhes do paciente
- Exibição de informações clínicas relevantes durante o atendimento
- Acesso rápido a informações críticas sem navegar entre telas

**Arquivos Modificados:**
- `src/frontend/src/renderer/pages/Agenda.tsx` (+30 linhas, -1 linha)
- `src/frontend/src/renderer/pages/PatientDetail.tsx` (+25 linhas)

**Impacto:**
- Maior flexibilidade operacional no dia a dia
- Melhor acesso a informações médicas críticas
- Redução de fricção no fluxo de atendimento

---

#### [02/12/2025] - Validação de Campos no Cadastro de Pacientes
**Commit:** `976aa32`  
**Problema Resolvido:** P02 (Alta Severidade) - Usuários não identificam campos obrigatórios no cadastro

**Mudanças:**
- Validação completa de campos obrigatórios no formulário de cadastro
- Feedback visual com asteriscos (*) vermelhos em todos os campos obrigatórios
- Sistema de bloqueio de envio do formulário quando campos obrigatórios não estão preenchidos
- Mensagens de erro específicas para cada campo não preenchido
- Validação em tempo real durante o preenchimento do formulário

**Arquivos Modificados:**
- `src/frontend/src/renderer/pages/NovoPaciente.tsx` (+96 linhas, -8 linhas)

**Feedback dos Testers:**
- **Antes:** Isabela F., Patrick e Isabela D. não identificavam campos obrigatórios sem tentar salvar
- **Esperado:** Redução da carga cognitiva e clareza imediata sobre quais campos são necessários

---

### Corrigido

#### [02/12/2025] - Sistema de Deleção e Gerenciamento de Status
**Commit:** `dc159ab`  
**Problema Resolvido:** Inconsistências na atualização de status de sessões e exercícios

**Mudanças:**
- Removida lógica de atualização única de status que causava comportamentos inesperados
- Implementação de sistema de deleção mais robusto e consistente
- Melhoria no gerenciamento de estado de sessões e programações
- Prevenção de estados inconsistentes no banco de dados

**Impacto:**
- Maior controle sobre o ciclo de vida de sessões e programações
- Comportamento previsível e consistente
- Redução de bugs relacionados a estados inválidos

---

### ⚡ Changed (Modificado)

#### [02/12/2025] - Simplificação do Sistema de Edição de Planos
**Commit:** `6715d85`  
**Problema Resolvido:** Fluxo lento e complexo na criação/edição de programações de exercícios

**Mudanças:**
- Simplificação do fluxo de edição de planos terapêuticos
- Remoção de código redundante e complexidade desnecessária
- Otimização da interface de programação
- Melhoria na navegação entre páginas de detalhes do paciente e programação

**Arquivos Modificados:**
- `src/frontend/src/renderer/pages/PatientDetail.tsx` (4 alterações)
- `src/frontend/src/renderer/pages/Programacao.tsx` (-47 linhas líquidas)

**Feedback dos Testers:**
- **Antes:** Fluxo lento com múltiplas etapas, Isabela M. solicitou inserção em massa
- **Esperado:** Processo mais ágil e intuitivo para criar/editar programações

---

### Documentação

#### [04/12/2025] - Documentação Completa dos Testes de Usabilidade
**Commits:** `a957e48`, `bda12c4`

**Mudanças:**
- Preenchimento completo da planilha de testes de usabilidade com dados dos 6 participantes
- Adição de novas atualizações na documentação da IDE
- Consolidação dos resultados e análises comparativas
- Inclusão de links para planilhas e vídeos dos testes executados
- Documentação de 7 tarefas principais testadas
- Tabela de problemas detectados com severidade e propostas de melhoria

**Recursos Adicionados:**
- [Planilha dos Testes de Usabilidade](./resultados_teste_usabilidade.xlsx)
- [Vídeos dos Testes Executados](https://drive.google.com/drive/folders/1_WINEWtlzpkDdeWPfn5ZWn9kO9GTjyfX)
- [Relatório Completo](https://docs.google.com/spreadsheets/d/1u1atEWLyhjArcl-OY_0pgttc01zyOvDE8l0RxIfpehk/edit?usp=sharing)

---

## 📊 Resumo das Correções por Severidade

| Severidade | Problemas Abordados | Commits | Status |
|------------|-------------------|---------|--------|
| **Crítica** | P01 - Validação de agendamentos (parcial) | `8541fa3` | ✅ Implementado |
| **Alta** | P02 - Identificação de campos obrigatórios | `976aa32` | ✅ Implementado |
| **Média** | Fluxo de edição de exercícios | `6715d85`, `66d5130`, `dc159ab` | ✅ Implementado |
| **Funcional** | Informações clínicas e documentação | `8541fa3`, `a957e48`, `bda12c4` | ✅ Implementado |

---

## Próximos Passos

### Prioridade Alta
1. **P01 - Validação Completa de Datas Retroativas**
   - Embora a tolerância de horário tenha sido implementada, é necessário adicionar bloqueio completo de agendamentos em datas passadas no componente Datepicker
   - **Problema Original:** Isabela D. conseguiu agendar uma consulta para o passado

2. **P03 - Affordance dos Botões de Início de Sessão**
   - Ajustar cores dos botões de "Iniciar Sessão/Exercício" para melhorar a percepção de estado ativo
   - **Problema Original:** Marília relatou que o botão estava cinza, parecendo desabilitado

3. **P05 - Avatar de Libras**
   - Corrigir sincronização da API de tradução ou temporariamente ocultar funcionalidade
   - **Problema Original:** Marília identificou dessincronização - avatar não traduzia texto corretamente

### Prioridade Média
4. **P04 - Descobribilidade da Funcionalidade de IA**
   - Mover acesso à IA para uma aba principal ou botão de destaque
   - **Problema Original:** Testers 1 e 3 demoraram até 1 minuto procurando a funcionalidade

5. **P06 - Terminologia "Buildar"**
   - Renomear para "Testar Exercício" ou "Validar"
   - **Problema Original:** Isabela F. confundiu "Buildar" com "Salvar"

### Prioridade Baixa
6. **P07 - Interface do Parâmetro "Força Alvo"**
   - Substituir por Slider ou Input numérico com unidade (ex: Kg/N)
   - **Problema Original:** 100% dos testers não utilizaram o campo

7. **Teste de Regressão**
   - Executar nova rodada de testes com os mesmos terapeutas para validar as correções implementadas

---

## Links Úteis

- [Documentação Completa da IDE](./documentacao-ide.md)
- [Resultados dos Testes de Usabilidade](./resultados_teste_usabilidade.xlsx)
- [Vídeos dos Testes](https://drive.google.com/drive/folders/1_WINEWtlzpkDdeWPfn5ZWn9kO9GTjyfX)
- [Template de Testes](https://docs.google.com/spreadsheets/d/13qnga48aDFGtKY6dnj-6_gJ7aHyvJw8auk77j5Y3DMM/edit?usp=sharing)

---

Todas as mudanças notáveis do projeto estão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).