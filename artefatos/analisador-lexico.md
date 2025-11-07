# Analisador Léxico da Linguagem TOYA

Este documento descreve o artefato de análise léxica entregue para a linguagem TOYA. Ele complementa a especificação formal registrada em `documentacao-linguagem.md`, detalhando arquitetura, funcionalidades, testes automatizados e evidências de execução.

**Vídeo do Compilador:** [Link do Vídeo](https://drive.google.com/file/u/1/d/1PCwqavGhNv1oBoc2dCaH_sIB5_lXJrcX/view?usp=sharing)

## 1. Visão Geral

O analisador léxico é implementado em Python no módulo `src/compilador/analisador-lexico/AnalisadorLexico.py`. Ele recebe um código-fonte `.to`, remove comentários, reconhece tokens válidos definidos na Tabela de Tokens da linguagem e sinaliza erros léxicos com mensagens informativas.

Componentes principais:

- `AnalisadorLexico`: responsável por tokenizar o código.
- `Token`: classe de apoio que representa cada token com tipo, lexema e linha.
- `LexicalException`: exceção especializada que registra arquivo, linha, coluna e caractere inválido.
- `test_all_cases.py`: script de regressão que varre todos os programas localizados em `/testes`, produz a listagem de tokens gerada e preenche os arquivos de log.
- `src/compilador/api/main.py`: expõe o analisador por uma API REST FastAPI.

## 2. Funcionamento Interno

1. **Pré-processamento:** `removeComentarios` percorre o código e substitui comentários de linha (`// ...`) por quebras de linha e remove blocos (`/* ... */`), mantendo contagem correta de linhas e colunas.
2. **Percurso único:** `getTokens` lê o código caractere a caractere, rastreia a posição (linha/coluna) e produz uma lista de objetos `Token`.
3. **Categorias tratadas:**
   - Strings com aspas simples ou duplas + suporte a F-strings (`f"..."`).
   - Números inteiros e floats, com validação contra múltiplos pontos ou encerramento incorreto.
   - Identificadores e palavras-chave conforme tabela.
   - Operadores de 1 e 2 caracteres, inclusive `..` (intervalo) e `:=`.
   - Delimitadores e pontuação.
   - Espaços e quebras de linha são ignorados na lista final (apenas usados para posicionamento).
4. **Erros léxicos:** quando encontra símbolo inválido ou string/número malformado, lança `LexicalException` com mensagem detalhada como `Símbolo '@' inválido - linha 3 coluna 5`.

O retorno padrão é uma lista de `Token`, e o utilitário `tokens_para_texto` (em `ClassesAuxiliares.py`) transforma essa lista em texto no formato `(TIPO LEXEMA LINHA)` para API e logs.

## 3. Uso e Execução

### 3.1 Script Local

```bash
cd src/compilador/analisador-lexico
python3 test_all_cases.py
```

O script:
- Procura automaticamente por arquivos `.to` no diretório raiz `/testes`;
- Gera para cada arquivo um `.log` correspondente dentro de `testes/logs`;
- Imprime no terminal o mesmo conteúdo salvo em log;
- Retorna mensagens específicas quando encontra erros léxicos.

### 3.2 API REST

```bash
cd src/compilador/api
uvicorn main:app --reload
```

Endpoint `POST /analyze`:
- aceita upload de arquivo `.to`;
- retorna a listagem de tokens como texto estruturado;
- responde com HTTP 400 em caso de `LexicalException` e detalha a posição do erro.

## 4. Testes e Exemplos

O diretório `/testes` contém seis programas estruturados escritos em TOYA. Cada cenário válido possui uma variação com erro léxico proposital. Os logs produzidos ficam em `testes/logs/*.log`.

| Arquivo válido | Arquivo com erro | Descrição |
| :--- | :--- | :--- |
| `testes/programa01_controle_valido.to` | `testes/programa01_controle_erro.to` | Monitoramento de temperatura com `if/else` e loop `for`. A versão inválida usa símbolo `@` em identificador. |
| `testes/programa02_rotina_valido.to` | `testes/programa02_rotina_erro.to` | Configuração de rotina diária com `function`, `return` e listas. A variação possui literal string não fechada. |
| `testes/programa03_relatorio_valido.to` | `testes/programa03_relatorio_erro.to` | Geração de relatório com `try/catch` e acumulação. O erro altera um número float para conter dois pontos decimais. |

Cada log possui:
- Cabeçalho com nome do arquivo;
- Listagem de tokens um por linha no formato `(TIPO LEXEMA LINHA)` para casos válidos;
- Mensagem `ERRO LÉXICO` com detalhes quando aplicável.

## 5. Evidências e Próximos Passos

- **Documentação formal:** `documentacao-linguagem.md`.
- **Fontes do analisador:** `src/compilador/analisador-lexico/*.py`.
- **Testes e evidências:** códigos em `/testes` e logs em `/testes/logs`.
- **Vídeo demonstrativo:** deverá ser gravado (3 a 7 minutos) demonstrando a execução dos três casos válidos e inválidos. Recomenda-se registrar o arquivo final em `artefatos/video-analisador.mp4` (a ser incluído pelo grupo).

Este artefato garante alinhamento entre especificação, implementação e exemplos, servindo de base para as próximas etapas do compilador.
