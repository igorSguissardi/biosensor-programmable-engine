# **Analisador Léxico da Linguagem TOYA — Documentação Atualizada**

Este documento descreve o artefato de análise léxica implementado para a linguagem **TOYA**, conforme definido na especificação oficial em `documentacao-linguagem.md`. O analisador é responsável por transformar o código-fonte `.to` em uma lista de tokens válidos, emitindo erros léxicos quando encontra símbolos inválidos ou estruturas malformadas.

**Vídeo do Compilador:**
[Link do Vídeo](https://drive.google.com/file/u/1/d/1PCwqavGhNv1oBoc2dCaH_sIB5_lXJrcX/view?usp=sharing)

---

## 1. Visão Geral

O analisador léxico TOYA está localizado em:

```
src/compilador/analisador-lexico/AnalisadorLexico.py
```

Componentes principais:

| Arquivo                                     | Função                                                |
| ------------------------------------------- | ----------------------------------------------------- |
| **AnalisadorLexico.py**                     | Tokenização do código `.to`                           |
| **Token (ClassesAuxiliares.py)**            | Representa cada token com tipo, valor e linha         |
| **LexicalException (ClassesAuxiliares.py)** | Exceções com linha, coluna, arquivo e caractere       |
| **test_all_cases.py**                       | Executa todos os `.to` da pasta `/testes` e gera logs |
| **api/main.py**                             | Disponibiliza o analisador via FastAPI                |

O analisador foi construído para seguir **exatamente** a Tabela de Tokens definida na documentação da Linguagem TOYA.

---

## 2. Funcionamento Interno do Analisador

O funcionamento se dá em **4 etapas principais**:

### **2.1 Remoção de Comentários**

A função `removeComentarios()` trata:

- `// comentário de linha` → substituído por `\n`
- `/* comentário de bloco */` → removido, preservando quebras de linha internas

Isso garante que a contagem de linhas usada nos erros continua correta.

### **2.2 Percurso Caractere a Caractere**

O método `getTokens()` percorre o código inteiro com:

- posição global do caractere
- número da linha
- coluna atual
- início da linha para calcular coluna real

Cada categoria de token é reconhecida em blocos distintos.

### **2.3 Reconhecimento de Tokens**

### **Strings**

Aceita:

- `"texto"`
- `'texto'`

> Não há suporte a F-string (as removemos do léxico real).

---

### **Números**

Suporta:

- inteiros (`T_INT_LITERAL`)
- floats (`T_FLOAT_LITERAL`)

Erros tratados:

- múltiplos pontos decimais: `123.45.67`
- float que termina em ponto: `123.`

### **Operadores Relacionais**

Os operadores relacionais são usados para comparar valores. Suportados:

- `==` (igualdade): verifica se dois valores são iguais
- `!=` (desigualdade): verifica se dois valores são diferentes
- `>` (maior que): verifica se o primeiro valor é maior que o segundo
- `<` (menor que): verifica se o primeiro valor é menor que o segundo
- `>=` (maior ou igual): verifica se o primeiro valor é maior ou igual ao segundo
- `<=` (menor ou igual): verifica se o primeiro valor é menor ou igual ao segundo

**Exemplo de uso:**

```to
numero x = 10
numero y = 5

se (x > y) {
    mostrar "x é maior que y"
}

se (x >= y) {
    mostrar "x é maior ou igual a y"
}

se (y < x) {
    mostrar "y é menor que x"
}

se (y <= x) {
    mostrar "y é menor ou igual a x"
}

se (x == 10) {
    mostrar "x é igual a 10"
}

se (x != y) {
    mostrar "x é diferente de y"
}
```

### **Identificadores e Palavras-chave**

Reconhecimento automático de:

- `INICIA_SESSAO`
- `FINALIZA_SESSAO`
- controle de fluxo (`se`, `senao`, `repita`, `retorna`)
- tipos (`numero`, `texto`, `logico`)
- funções nativas (`mostrar`, `conectar_luva`, `criar_exercicio`, etc.)
- operadores lógicos (`E`, `OU`)

> Se não for palavra reservada → vira `T_IDENTIFICADOR`.

### **Operadores Suportados**

De acordo com a Tabela da TOYA:

**Aritméticos:**
`+`, `-`, `*`, `/`, `//`, `%`

**Relacionais:**
`==`, `!=`, `>`, `<`, `>=`, `<=`

**Lógicos:**
`E` e `OU` (não aceita `&&` ou `||`)

**Atribuição:**
`=`

**Delimitadores:**
`(`, `)`, `{`, `}`, **`,` (recém adicionado)**

### **Token Final**

O último token é sempre:

```
(T_EOF EOF <linha_final>)
```

### **2.4 Gestão de Erros Léxicos**

Quando encontra um símbolo inválido (ex.: `@`, `&&`, `ß`, `&`, `` ` ``), ou strings/números malformados, lança:

```
LexicalException(
    message="Descrição do erro",
    linha=<num>,
    coluna=<num>,
    arquivo=<nome>,
    caractere=<caractere>
)
```

A mensagem é extremamente informativa:

```
Arquivo '06_caractere_invalido_errado.to' - linha 7 - coluna 19 - caractere '@': Caractere '@' não é válido na linguagem
```

---

## 3. Execução

### **3.1 Execução Local (CLI)**

```bash
cd src/compilador/analisador-lexico
python3 test_all_cases.py
```

O script:

- procura **todos os .to** em `/testes`
- roda o analisador em cada arquivo
- gera logs em `/testes/logs/*.log`
- imprime a saída no terminal

### **3.2 Execução via API FastAPI**

```bash
cd src/compilador/api
uvicorn main:app --reload
```

**POST /analyze**

- recebe `.to`
- gera a lista de tokens
- retorna erro estruturado em caso de `LexicalException`

---

## 4. Casos de Teste Oficiais

A pasta `/testes` contém **6 programas TOYA** (3 válidos + 3 inválidos).
Logs gerados automaticamente ficam em `/testes/logs`.

| Arquivo Válido                 | Arquivo com Erro                    | Observação                                                      |
| ------------------------------ | ----------------------------------- | --------------------------------------------------------------- |
| `01_sessao_simples_correto.to` | —                                   | Sessão mínima com `mostrar`                                     |
| `02_exercicio_ex1_correto.to`  | —                                   | Exercício configurado com vírgulas (importante para testar `,`) |
| `03_modo_livre_correto.to`     | —                                   | Exercício manual usando `E` lógico                              |
| —                              | `04_string_nao_fechada_errado.to`   | Deve gerar erro de “String não fechada”                         |
| —                              | `05_numero_mal_formatado_errado.to` | Float com múltiplos pontos                                      |
| —                              | `06_caractere_invalido_errado.to`   | Caractere proibido `@`                                          |

Esses 6 casos cobrem:

- sesssões simples
- criação e execução de exercícios
- leitura de força
- operadores lógicos
- vírgulas (importante para funções variádicas)
- strings malformadas
- números inválidos
- caracteres proibidos

---

## 5. Evidências e Próximos Passos

- **Código fonte:** `src/compilador/analisador-lexico/AnalisadorLexico.py`

- **Documentação da linguagem:** `documentacao-linguagem.md`

- **Testes e logs oficiais:** `testes/` e `testes/logs/`

- **Vídeo de demonstração:** Vídeo gravado mostrando execução dos 3 válidos e 3 inválidos.

- **Próxima Etapa:** Implementar o Analisador Sintático (parser) com base nos tokens gerados.
