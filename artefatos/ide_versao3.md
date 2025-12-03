# **IDE – Versão 3 (Sprint 4)**

Documento técnico de evolução e validação da IDE da linguagem **TOYA**.
Este arquivo descreve: testes de usabilidade com profissionais da saúde, melhorias aplicadas, integração semântica, geração de código, integração com IA e orientações para reprodutibilidade.

---

# **1. Visão Geral da Versão 3**

Nesta versão, a IDE foi ampliada para suportar todo o pipeline do compilador TOYA:

* análise léxica
* análise sintática
* análise semântica
* geração de código
* integração com IA generativa
* visualização semântica e de código intermediário
* testes de usabilidade com terapeutas ocupacionais/fisioterapeutas

Resumo das principais entregas da sprint (bullet ponto curto e objetivo).

---

# **2. Testes de Usabilidade com Profissionais da Saúde**

## **2.1. Metodologia**

* Descrição do protocolo usado (com referência ao template sugerido).
* Perfil dos participantes (quantidade, formação, contexto).
* Ambiente dos testes (online, laboratório, notebook/tablet etc.).
* Critérios avaliados: clareza das tarefas, tempo de execução, dificuldades, erros e percepção de usabilidade.

## **2.2. Tarefas Aplicadas**

Lista clara das tarefas testadas, por exemplo:

* Criar um novo exercício.
* Editar parâmetros.
* Rodar um código TOYA.
* Conferir saída semântica.
* Exportar código gerado.
* Etc.

Cada tarefa deve conter:

* **Objetivo**
* **Etapas esperadas**
* **Resultado observado (preencher depois)**
* **Problemas encontrados**

## **2.3. Registros Detalhados dos Testes**

Tabela ou texto narrativo contendo:

* Participantes
* Tempo de execução
* Erros ocorridos
* Comportamentos observados
* Dificuldades relatadas

*(Aqui é onde você copia os dados do Excel, mas sem anexar)*

## **2.4. Problemas Detectados, Severidade e Melhorias**

Tabela recomendada:

| ID | Descrição do Problema | Severidade | Categoria | Causa | Proposta de Melhoria | Prioridade |
| -- | --------------------- | ---------- | --------- | ----- | -------------------- | ---------- |

Critérios de severidade: baixa / média / alta / crítica.

## **2.5. Melhorias Implementadas Nesta Sprint**

Descrever:

* Quais problemas críticos foram resolvidos
* O que foi redesenhado na interface
* Correções de acessibilidade
* Melhoria na visualização semântica
* Ajustes na interação com o compilador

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

