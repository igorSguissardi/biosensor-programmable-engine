# IDE – Versão Final

## 1. Visão Geral da IDE

Esta seção apresenta a versão final da IDE do projeto **Rehab Sense**, consolidada ao longo das sprints e finalizada com foco em estabilidade, usabilidade e integração completa entre interface gráfica, compilador da linguagem TOYA e dispositivos sensoriais (luva, sensores simulados e periféricos equivalentes).

A IDE foi projetada para permitir que terapeutas criem, configurem e executem exercícios terapêuticos de forma intuitiva, enquanto também oferece um ambiente avançado para desenvolvedores testarem e depurarem aplicações escritas em TOYA, garantindo o fluxo completo **entrada → análise → geração de código → execução → saída**.

---

## 2. Arquitetura Geral da Solução

Descrever de forma conceitual:

* Interface Web (Dashboard, Programação de Exercícios, Minigames, Código Runner)
* Compilador TOYA:

  * Análise Léxica
  * Análise Sintática
  * Análise Semântica
  * Geração de Código JavaScript
* Camada de Execução
* Integração com dispositivos sensoriais (real ou simulada)

---

## Parte A – Experiência do Terapeuta (Usabilidade e Acessibilidade)

### 3. Correções e Melhorias Implementadas (Sprint 4 → Versão Final)

Esta seção responde diretamente ao item **(1)** da Parte A.

Organize em subtópicos:

#### 3.1 Correções de Usabilidade

* Simplificação do fluxo de criação de exercícios
* Separação clara entre:

  * Interface do terapeuta
  * Interface técnica (Código Runner)
* Redução de telas sobrecarregadas
* Acesso rápido às funcionalidades principais pelo Dashboard

#### 3.2 Clareza de Mensagens e Feedbacks

* Mensagens de erro compreensíveis (ex.: falha de conexão com a luva)
* Feedback visual de sucesso na compilação
* Indicação clara de estados do sistema:

  * Compilado
  * Em execução
  * Pausado
  * Finalizado

#### 3.3 Acessibilidade (WCAG 2.1)

* Uso consistente de contraste e cores
* Tipografia legível
* Botões com rótulos claros
* Navegação simples por clique ou toque
* Não exigir conhecimento técnico para interpretar resultados

---

### 4. Manual do Terapeuta

> **Referência direta ao artefato obrigatório**

Nesta seção você **não repete o manual**, apenas documenta:

* O manual do terapeuta foi atualizado e está disponível em:

  ```
  /artefatos/documentacao-usuario.md
  ```
* O documento descreve:

  * Acesso à plataforma
  * Criação e gerenciamento de pacientes
  * Programação de exercícios por blocos
  * Execução de sessões
  * Uso de minigames terapêuticos
  * Interpretação de resultados

---

## Parte B – Execução Técnica e Integração Completa

### 5. Execução Completa de Aplicações

Aqui você conecta **diretamente com o vídeo**.

#### 5.1 Aplicações Demonstradas

Descrever textualmente:

* Aplicação 1: (exemplo de treino de força / coordenação)
* Aplicação 2: (exemplo com lógica condicional, repetição ou sensores)

Cada aplicação demonstra:

* Escrita do código TOYA
* Análise léxica, sintática e semântica
* Geração automática de código JavaScript
* Execução integrada com sensores

> Link do vídeo:

```
/src/video-ide.md
```

---

### 6. Código Runner (Ambiente Técnico para Programadores)

#### 6.1 Objetivo do Código Runner

O **Código Runner** foi adicionado como uma interface dedicada a programadores e desenvolvedores, permitindo a inspeção detalhada do funcionamento interno do compilador TOYA, sem impactar a experiência do terapeuta.

#### 6.2 Funcionalidades Disponíveis

* Editor de código TOYA
* Compilação manual
* Visualização de:

  * Tokens gerados (Análise Léxica)
  * Árvore Sintática Abstrata (AST)
  * Tabela de Símbolos
* Execução passo a passo
* Monitoramento de sensores
* Console de saída
* Log de eventos

#### 6.3 Importância para Validação do Compilador

Explique que o Código Runner:

* Facilita testes e depuração
* Garante transparência do pipeline do compilador
* Permite validar semanticamente regras da linguagem
* Serve como ferramenta de apoio ao desenvolvimento e manutenção futura

---

### 7. Estabilidade e Integração Final

Responder diretamente ao item **(2)** da Parte B.

* Integração estável entre IDE e compilador
* Execução contínua sem falhas críticas
* Tratamento de erros e entradas inválidas
* Simulação de sensores quando hardware não está disponível

> Processo documentado em:

```
/artefatos/documentacao-ide.md
```

---

### 8. Testes e Evidências de Execução

Descrever os artefatos de teste:

```
/testes/
├── aplicacoes/
├── logs_execucao/
```

* Aplicações completas executadas com sucesso
* Registro de erros corrigidos
* Evidência de funcionamento estável da IDE

---

### 9. Controle de Versões e Changelog

Informar que o histórico de evolução foi mantido em:

```
/artefatos/changelog.md
```

Destacar:

* Correções de bugs
* Refinamentos de usabilidade
* Inclusão do Código Runner
* Ajustes finais de integração

---

## 10. Considerações Finais

Encerrar conectando com o artigo científico:

* A IDE final valida a integração entre linguagem, compilador e aplicação real
* Demonstra viabilidade técnica e usabilidade clínica
* Consolida o projeto como uma solução funcional e extensível
* Evidência concreta para a Sprint 5 (artigo científico)

