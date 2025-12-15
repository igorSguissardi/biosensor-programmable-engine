from ClassesAuxiliares import Token, LexicalException


class AnalisadorLexico:

    # Tabela de símbolos (lexema -> tipo de token)
    simbolos = {
        # Palavras-chave (Estrutura de sessão)
        'INICIA_SESSAO': 'INICIA_SESSAO',
        'FINALIZA_SESSAO': 'FINALIZA_SESSAO',

        # Palavras-chave (Estrutura de controle)
        'se': 'SE',
        'senao': 'SENAO',
        'repita': 'REPITA',
        'enquanto': 'ENQUANTO',
        'retorna': 'RETORNA',

        # Palavras-chave (Tipos)
        'numero': 'TIPO_NUMERO',
        'texto': 'TIPO_TEXTO',
        'logico': 'TIPO_LOGICO',
        'dedo': 'TIPO_DEDO',

        # Funções Nativas (Sessão, Luva e Exercícios)
        'mostrar': 'FUNC_MOSTRAR',
        'esperar': 'FUNC_ESPERAR',
        'entrada': 'FUNC_ENTRADA',
        'conectar_luva': 'FUNC_CONECTAR_LUVA',
        'adicionar_luva': 'FUNC_ADICIONAR_LUVA',
        'calibrar_luva': 'FUNC_CALIBRAR_LUVA',
        'criar_exercicio': 'FUNC_CRIAR_EXERCICIO',
        'configurar_exercicio_forca': 'FUNC_CONFIG_EX_FORCA',
        'configurar_exercicio_tempo': 'FUNC_CONFIG_EX_TEMPO',
        'configurar_forca_alvo': 'FUNC_CONFIG_FORCA_ALVO',
        'ler_forca': 'FUNC_LER_FORCA',
        'executar_exercicio': 'FUNC_EXECUTAR_EXERCICIO',

        # Literais lógicos por palavra
        'verdadeiro': 'LOGICO_LITERAL',
        'falso': 'LOGICO_LITERAL',

        # Literais de dedo (tipo `dedo`)
        'polegar': 'DEDO_LITERAL',
        'indicador': 'DEDO_LITERAL',
        'medio': 'DEDO_LITERAL',
        'anelar': 'DEDO_LITERAL',
        'minimo': 'DEDO_LITERAL',

        # Operadores de negação lógica -> OP_NAO
        'nao': 'OP_NAO',
        'NAO': 'OP_NAO',

        # Operadores de soma (numérico + lógico) -> OP_SUM
        '+': 'OP_SUM',
        '-': 'OP_SUM',
        'ou': 'OP_SUM',   # disjunção lógica
        'OU': 'OP_SUM',   # opcional: aceita maiúsculo também

        # Operadores de multiplicação (numérico + lógico) -> OP_MULT
        '*': 'OP_MULT',
        '/': 'OP_MULT',
        '//': 'OP_MULT',
        '%': 'OP_MULT',
        'E': 'OP_MULT',   # conjunção lógica
        'e': 'OP_MULT',   # opcional: aceita minúsculo

        # Operadores (Relacionais)
        # (mantidos como antes; se mudar a gramática para OP_REL, trocar aqui)
        '==': 'IGUAL',
        '!=': 'DIFERENTE',
        '>': 'MAIOR',
        '<': 'MENOR',

        # Operador de atribuição
        '=': 'RECEBA',

        # Delimitadores/Pontuação
        '{': 'ABRE_CHAVES',
        '}': 'FECHA_CHAVES',
        '(': 'ABRE_PARENTESES',
        ')': 'FECHA_PARENTESES',
        ',': 'VIRGULA',
    }

    def __init__(self, codigoFonte, nomeArquivo=None):
        self.codigo = codigoFonte
        self.nomeArquivo = nomeArquivo if nomeArquivo else "<código>"
        self.removeComentarios()

    def removeComentarios(self):
        """
        Remove comentários de linha (// ...) e de bloco (/* ... */),
        preservando quebras de linha para manter a numeração correta.
        """
        resultado = []
        i = 0

        while i < len(self.codigo):
            # Comentário de bloco: /* ... */
            if i < len(self.codigo) - 1 and self.codigo[i:i+2] == '/*':
                i += 2
                while i < len(self.codigo) - 1:
                    if self.codigo[i] == '\n':
                        resultado.append('\n')  # preserva a quebra de linha
                    if self.codigo[i:i+2] == '*/':
                        i += 2
                        break
                    i += 1

            # Comentário de linha: // ...
            elif i < len(self.codigo) - 1 and self.codigo[i:i+2] == '//':
                while i < len(self.codigo) and self.codigo[i] != '\n':
                    i += 1
                if i < len(self.codigo):
                    resultado.append('\n')
                    i += 1

            else:
                resultado.append(self.codigo[i])
                i += 1

        self.codigo = ''.join(resultado)

    def getTokens(self):
        resultado = []
        i = 0
        linha = 1
        inicio_linha = 0

        def adicionar_token(tipo, lexema, linha_token):
            resultado.append(Token(tipo, lexema, linha_token))

        while i < len(self.codigo):
            char = self.codigo[i]
            coluna = i - inicio_linha + 1

            # Espaços em branco
            if char in ' \t\r':
                i += 1
                continue

            # Quebras de linha
            if char == '\n':
                linha += 1
                inicio_linha = i + 1
                i += 1
                continue

            # Strings: "..." ou '...'
            if char in '"\'':
                string_delim = char
                string_value = char
                string_linha_inicio = linha
                string_coluna_inicio = coluna
                i += 1
                string_fechada = False

                while i < len(self.codigo):
                    if self.codigo[i] == string_delim:
                        string_value += self.codigo[i]
                        i += 1
                        string_fechada = True
                        break
                    elif self.codigo[i] == '\n':
                        linha += 1
                        inicio_linha = i + 1
                    string_value += self.codigo[i]
                    i += 1

                if not string_fechada:
                    raise LexicalException(
                        f"String não fechada (esperado {string_delim})",
                        linha=string_linha_inicio,
                        coluna=string_coluna_inicio,
                        arquivo=self.nomeArquivo,
                        caractere=string_delim
                    )

                adicionar_token('T_STRING_LITERAL', string_value, string_linha_inicio)
                continue

            # Números (int ou float)
            if char.isdigit():
                numero = char
                numero_coluna = coluna
                i += 1
                tem_ponto = False

                while i < len(self.codigo) and (self.codigo[i].isdigit() or self.codigo[i] == '.'):
                    if self.codigo[i] == '.':
                        # Evita confundir com range "1..10"
                        if i + 1 < len(self.codigo) and self.codigo[i + 1] == '.':
                            break
                        if tem_ponto:
                            raise LexicalException(
                                f"Número com múltiplos pontos decimais: '{numero + self.codigo[i]}'",
                                linha=linha,
                                coluna=numero_coluna,
                                arquivo=self.nomeArquivo,
                                caractere=numero + self.codigo[i]
                            )
                        tem_ponto = True
                    numero += self.codigo[i]
                    i += 1

                if numero.endswith('.'):
                    raise LexicalException(
                        f"Número mal formatado (termina com ponto): '{numero}'",
                        linha=linha,
                        coluna=numero_coluna,
                        arquivo=self.nomeArquivo,
                        caractere=numero
                    )

                if tem_ponto:
                    adicionar_token('T_FLOAT_LITERAL', numero, linha)
                else:
                    adicionar_token('T_INT_LITERAL', numero, linha)
                continue

            # Palavras-chave, literais de dedo e identificadores
            if char.isalpha() or char == '_':
                identificador = char
                i += 1

                while i < len(self.codigo) and (self.codigo[i].isalnum() or self.codigo[i] == '_'):
                    identificador += self.codigo[i]
                    i += 1

                # Verifica se é palavra reservada / literal especial
                if identificador in self.simbolos:
                    adicionar_token(self.simbolos[identificador], identificador, linha)
                else:
                    adicionar_token('T_IDENTIFICADOR', identificador, linha)
                continue

            # Operadores de 2 caracteres (//, ==, !=, etc.)
            if i + 1 < len(self.codigo):
                dois_chars = self.codigo[i:i+2]
                if dois_chars in self.simbolos:
                    adicionar_token(self.simbolos[dois_chars], dois_chars, linha)
                    i += 2
                    continue

            # Operadores de 1 caractere (=, +, -, {, }, etc.)
            if char in self.simbolos:
                adicionar_token(self.simbolos[char], char, linha)
                i += 1
                continue

            # Símbolo inválido
            erro_msg = self._get_erro_msg_detalhada(char, i)
            raise LexicalException(
                erro_msg,
                linha=linha,
                coluna=coluna,
                arquivo=self.nomeArquivo,
                caractere=char
            )

        adicionar_token('T_EOF', 'EOF', linha)
        return resultado

    def _get_erro_msg_detalhada(self, char, posicao):
        if char in '@#$`~\\':
            return f"Caractere '{char}' não é válido na linguagem"

        # Caracteres de controle ou não imprimíveis
        if ord(char) < 32 or ord(char) > 126:
            return f"Caractere não imprimível ou de controle (código ASCII {ord(char)}) não é permitido"

        # Mensagem genérica para outros casos
        return f"Símbolo '{char}' inválido"
