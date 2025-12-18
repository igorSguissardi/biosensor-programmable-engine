# -*- coding: utf-8 -*-
"""
Analisador Semântico para a Linguagem TOYA
- Instituto de Tecnologia e Liderança
- Compiladores (M8-CC)
"""

from ClassesAuxiliares import NoTabela, SemanticException


class AnalisadorSemantico:
    """
    Classe responsável pela análise semântica da linguagem TOYA.
    Verifica tipos, declarações, inicializações e compatibilidade de operações.
    """

    # Definição dos tipos de retorno das funções nativas
    FUNCOES_RETORNO = {
        "FUNC_MOSTRAR": None,
        "FUNC_ESPERAR": None,
        "FUNC_ENTRADA": "texto",
        "FUNC_CONECTAR_LUVA": "logico",
        "FUNC_ADICIONAR_LUVA": "numero",
        "FUNC_CALIBRAR_LUVA": None,
        "FUNC_CRIAR_EXERCICIO": "numero",
        "FUNC_CONFIG_EX_FORCA": None,
        "FUNC_CONFIG_EX_TEMPO": None,
        "FUNC_CONFIG_FORCA_ALVO": None,
        "FUNC_LER_FORCA": "numero",
        "FUNC_EXECUTAR_EXERCICIO": None,
        "FUNC_PARA_NUMERO": "numero",
    }

    # Definição dos parâmetros esperados pelas funções
    # Formato: (quantidade_min, quantidade_max, [tipos_esperados] ou None para qualquer tipo)
    FUNCOES_PARAMETROS = {
        "FUNC_MOSTRAR": (1, 1, None),  # Qualquer tipo
        "FUNC_ESPERAR": (1, 1, ["numero"]),
        "FUNC_ENTRADA": (0, 0, []),
        "FUNC_CONECTAR_LUVA": (0, 0, []),
        "FUNC_ADICIONAR_LUVA": (2, 2, ["texto", "texto"]),
        "FUNC_CALIBRAR_LUVA": (0, 0, []),
        "FUNC_CRIAR_EXERCICIO": (2, 10, None),  # nome + dedos variáveis
        "FUNC_CONFIG_EX_FORCA": (3, 3, ["numero", "numero", "numero"]),
        "FUNC_CONFIG_EX_TEMPO": (2, 2, ["numero", "numero"]),
        "FUNC_CONFIG_FORCA_ALVO": (4, 4, ["numero", None, "numero", "numero"]),  # dedo pode ser numero ou dedo
        "FUNC_LER_FORCA": (1, 1, None),  # numero ou dedo
        "FUNC_EXECUTAR_EXERCICIO": (1, 1, ["numero"]),
        "FUNC_PARA_NUMERO": (1, 1, ["texto"]),
    }

    def __init__(self, arvoreSintatica):
        """
        Construtor do analisador semântico.
        
        Args:
            arvoreSintatica: A árvore sintática gerada pelo analisador sintático
        """
        self.arvore = arvoreSintatica
        self.tabela = {}  # Tabela de símbolos: chave = nome, valor = NoTabela

    def analisar(self):
        """
        Método principal que inicializa o processo de análise semântica.
        """
        self.visitarSessao()

    def visitarSessao(self):
        """
        Visita o nó raiz da sessão TOYA.
        
        Nó esperado: NoInterno(op="sessao", nome=..., statementList=...)
        """
        # Adiciona o nome da sessão à tabela de símbolos
        nome_sessao = self.arvore.get("nome")
        if nome_sessao:
            self.tabela[nome_sessao.valor] = NoTabela(nome_sessao.valor, "sessao")
        
        # Visita a lista de statements
        statement_list = self.arvore.get("statementList")
        self.visitarStatementList(statement_list)

    def visitarStatementList(self, noStatementList):
        """
        Percorre a lista encadeada de statements.
        
        Nó esperado: NoInterno(op="statementList", statement=..., prox=...)
        """
        while noStatementList is not None:
            statement = noStatementList.get("statement")
            if statement:
                self.visitarStatement(statement)
            noStatementList = noStatementList.get("prox")

    def visitarStatement(self, noStatement):
        """
        Visita um statement e delega para o método apropriado.
        
        Tipos de statement:
        - variableDeclaration
        - assignmentStatement
        - ifStatement
        - repeatStatement / whileStatement
        - returnStatement
        - coreFunction / sessionFunction / exerciseFunction
        """
        op = noStatement.op

        if op == "variableDeclaration":
            self.visitarVariableDeclaration(noStatement)
        elif op == "assignmentStatement":
            self.visitarAssignmentStatement(noStatement)
        elif op == "ifStatement":
            self.visitarIfStatement(noStatement)
        elif op == "repeatStatement":
            self.visitarRepeatStatement(noStatement)
        elif op == "whileStatement":
            self.visitarWhileStatement(noStatement)
        elif op == "returnStatement":
            self.visitarReturnStatement(noStatement)
        elif op in ["coreFunction", "sessionFunction", "exerciseFunction"]:
            self.visitarFunctionCall(noStatement)

    # =========================================================================
    # MÉTODOS PARA DECLARAÇÃO E ATRIBUIÇÃO (serão implementados pelo outro membro)
    # =========================================================================

    def visitarVariableDeclaration(self, noVarDeclaration):
        """
        Processa declaração de variável.
        
        Nó esperado: NoInterno(op="variableDeclaration", tipo=..., id=..., expressao=...)
        
        Verificações:
        1. Se o identificador já foi declarado, lança erro
        2. Avalia a expressão e verifica compatibilidade de tipos
        3. Adiciona o identificador à tabela de símbolos
        """
        id_node = noVarDeclaration.get("id")
        type_node = noVarDeclaration.get("tipo")
        expr_node = noVarDeclaration.get("expressao")

        id_name = id_node.valor
        id_line = id_node.linha
        var_type = self._mapearTipo(type_node.op)

        # Verifica se já foi declarado
        if id_name in self.tabela:
            raise SemanticException(
                f'O identificador "{id_name}" na linha {id_line} foi declarado anteriormente',
                linha=id_line,
                token=id_name
            )

        # Avalia a expressão
        expr_result = self.visitarExpression(expr_node)

        # Verifica compatibilidade de tipos
        if expr_result and expr_result.tipo != var_type:
            raise SemanticException(
                f'O identificador "{id_name}" na linha {id_line} não pode receber uma expressão do tipo "{expr_result.tipo}"',
                linha=id_line,
                token=id_name
            )

        # Adiciona à tabela de símbolos (valor inicializado)
        self.tabela[id_name] = NoTabela(id_name, var_type)

    def visitarAssignmentStatement(self, noAssignment):
        """
        Processa atribuição a variável existente.
        
        Nó esperado: NoInterno(op="assignmentStatement", id=..., expressao=...)
        
        Verificações:
        1. Se o identificador não foi declarado, lança erro
        2. Avalia a expressão e verifica compatibilidade de tipos
        3. Atualiza o valor na tabela de símbolos
        """
        id_node = noAssignment.get("id")
        expr_node = noAssignment.get("expressao")

        id_name = id_node.valor
        id_line = id_node.linha

        # Verifica se foi declarado
        if id_name not in self.tabela:
            raise SemanticException(
                f'O identificador "{id_name}" na linha {id_line} não foi declarado',
                linha=id_line,
                token=id_name
            )

        # Avalia a expressão
        expr_result = self.visitarExpression(expr_node)

        # Verifica compatibilidade de tipos
        id_type = self.tabela[id_name].tipo
        if expr_result and expr_result.tipo != id_type:
            raise SemanticException(
                f'O identificador "{id_name}" na linha {id_line} não pode receber uma expressão do tipo "{expr_result.tipo}"',
                linha=id_line,
                token=id_name
            )

        # Atualiza o valor na tabela
        self.tabela[id_name].valor = id_name

    def visitarIfStatement(self, noIf):
        """
        Processa estrutura condicional SE/SENAO.
        
        Nó esperado: NoInterno(op="ifStatement", expression=..., statementList=..., elsePart=...)
        
        Verificações:
        1. A expressão de condição deve resultar em tipo lógico
        2. Visita os blocos then e else
        """
        condition = noIf.get("expression")
        then_block = noIf.get("statementList")
        else_block = noIf.get("elsePart")

        # Avalia a condição
        cond_result = self.visitarExpression(condition)
        
        # Verifica se a condição é do tipo lógico
        if cond_result and cond_result.tipo != "logico":
            linha = self._obterLinhaExpression(condition)
            raise SemanticException(
                f'A condição do "se" deve ser do tipo "logico", mas recebeu "{cond_result.tipo}"',
                linha=linha
            )

        # Visita o bloco then
        self.visitarStatementList(then_block)

        # Visita o bloco else se existir
        if else_block:
            self.visitarStatementList(else_block)

    def visitarRepeatStatement(self, noRepeat):
        """
        Processa estrutura de repetição REPITA com contagem.
        
        Nó esperado: NoInterno(op="repeatStatement", expression=..., statementList=...)
        
        Verificações:
        1. A expressão deve ser do tipo número (literal)
        2. O valor deve ser maior que 0
        3. Visita o bloco de repetição
        """
        count_expr = noRepeat.get("expression")
        body = noRepeat.get("statementList")

        # Avalia a expressão de contagem
        count_result = self.visitarExpression(count_expr)

        # Verifica se é do tipo número
        if count_result and count_result.tipo != "numero":
            linha = self._obterLinhaExpression(count_expr)
            raise SemanticException(
                f'A expressão do "repita" deve ser do tipo "numero", mas recebeu "{count_result.tipo}"',
                linha=linha
            )

        # Verifica se o valor é maior que 0 (apenas para literais)
        if count_expr.op in ["T_INT_LITERAL", "T_FLOAT_LITERAL"]:
            valor = float(count_expr.valor)
            if valor <= 0:
                raise SemanticException(
                    f'O valor do "repita" deve ser maior que 0, mas recebeu "{count_expr.valor}"',
                    linha=count_expr.linha
                )

        # Visita o corpo do loop
        self.visitarStatementList(body)
        
    def visitarWhileStatement(self, noWhile):
        """
        Processa estrutura de repetição REPITA ENQUANTO.
        
        Nó esperado: NoInterno(op="whileStatement", expression=..., statementList=...)
        
        Verificações:
        1. A expressão de condição deve resultar em tipo lógico
        2. Visita o bloco de repetição
        """
        condition = noWhile.get("expression")
        body = noWhile.get("statementList")

        # Avalia a condição
        cond_result = self.visitarExpression(condition)

        # Verifica se a condição é do tipo lógico
        if cond_result and cond_result.tipo != "logico":
            linha = self._obterLinhaExpression(condition)
            raise SemanticException(
                f'A condição do "repita enquanto" deve ser do tipo "logico", mas recebeu "{cond_result.tipo}"',
                linha=linha
            )

        # Visita o corpo do loop
        self.visitarStatementList(body)

    # =========================================================================
    # RETURN STATEMENT - A PARTIR DAQUI É SUA RESPONSABILIDADE
    # =========================================================================

    def visitarReturnStatement(self, noReturn):
        """
        Processa o comando RETORNA.
        
        Nó esperado: NoInterno(op="returnStatement", expressao=...)
        
        Verificações:
        1. Se há expressão, avalia-a (não há verificação de tipo de retorno em TOYA,
           pois sessões não têm tipo de retorno definido)
        """
        expr = noReturn.get("expressao")
        
        # Se há expressão, apenas validamos que ela é semanticamente correta
        if expr is not None:
            self.visitarExpression(expr)
        
        # Nota: Em TOYA, 'retorna' simplesmente encerra a sessão
        # Não há verificação de tipo de retorno como em funções tradicionais

    # =========================================================================
    # FUNCTION CALL
    # =========================================================================

    def visitarFunctionCall(self, noFunctionCall):
        """
        Processa chamada de função nativa.
        
        Nó esperado: NoInterno(op="coreFunction"|"sessionFunction"|"exerciseFunction", 
                               funcao=..., argumentList=...)
        
        Verificações:
        1. Valida número de argumentos
        2. Valida tipos dos argumentos
        3. Retorna o tipo de retorno da função
        """
        funcao_node = noFunctionCall.get("funcao")
        arg_list = noFunctionCall.get("argumentList")
        
        func_type = funcao_node.op  # Ex: "FUNC_MOSTRAR"
        func_line = funcao_node.linha
        func_name = funcao_node.valor
        
        # Coleta os argumentos e seus tipos
        args_tipos = self._coletarArgumentos(arg_list)
        
        # Obtém especificação da função
        if func_type in self.FUNCOES_PARAMETROS:
            min_args, max_args, tipos_esperados = self.FUNCOES_PARAMETROS[func_type]
            
            # Verifica quantidade de argumentos
            num_args = len(args_tipos)
            if num_args < min_args:
                raise SemanticException(
                    f'A função "{func_name}" espera no mínimo {min_args} argumento(s), mas recebeu {num_args}',
                    linha=func_line,
                    token=func_name
                )
            if num_args > max_args:
                raise SemanticException(
                    f'A função "{func_name}" espera no máximo {max_args} argumento(s), mas recebeu {num_args}',
                    linha=func_line,
                    token=func_name
                )
            
            # Verifica tipos dos argumentos
            if tipos_esperados is not None:
                for i, (arg_tipo, tipo_esperado) in enumerate(zip(args_tipos, tipos_esperados)):
                    if tipo_esperado is not None and arg_tipo != tipo_esperado:
                        # Exceção: dedo pode ser aceito como numero em algumas funções
                        if not (tipo_esperado == "numero" and arg_tipo == "dedo"):
                            raise SemanticException(
                                f'Argumento {i+1} da função "{func_name}" deve ser do tipo "{tipo_esperado}", mas recebeu "{arg_tipo}"',
                                linha=func_line,
                                token=func_name
                            )
        
        # Retorna o tipo de retorno da função
        tipo_retorno = self.FUNCOES_RETORNO.get(func_type)
        if tipo_retorno:
            return NoTabela(func_name, tipo_retorno)
        return None

    def _coletarArgumentos(self, noArgumentList):
        """
        Coleta e avalia todos os argumentos de uma lista.
        
        Nó esperado: NoInterno(op="argumentList", expression=..., prox=...)
        
        Retorna: Lista de tipos dos argumentos
        """
        tipos = []
        
        while noArgumentList is not None:
            expr = noArgumentList.get("expression")
            if expr:
                result = self.visitarExpression(expr)
                if result:
                    tipos.append(result.tipo)
                else:
                    tipos.append(None)
            noArgumentList = noArgumentList.get("prox")
        
        return tipos

    # =========================================================================
    # EXPRESSÕES
    # =========================================================================

    def visitarExpression(self, noExpression):
        """
        Processa uma expressão e retorna seu tipo.
        
        Nó esperado: Pode ser binaryOp, unaryOp, NoFolha, ou função
        
        Retorna: NoTabela com valor e tipo da expressão
        """
        if noExpression is None:
            return None
        
        op = noExpression.op
        
        # Operação binária (+, -, *, /, ==, !=, >, <, E, OU)
        if op == "binaryOp":
            return self.visitarBinaryOp(noExpression)
        
        # Operação unária (+x, -x)
        elif op == "unaryOp":
            return self.visitarUnaryOp(noExpression)
        
        # Chamada de função em expressão
        elif op in ["coreFunction", "sessionFunction", "exerciseFunction"]:
            return self.visitarFunctionCall(noExpression)
        
        # Literais e identificadores (NoFolha)
        elif op == "T_IDENTIFICADOR":
            return self.visitarIdentificador(noExpression)
        elif op == "T_INT_LITERAL":
            return NoTabela(noExpression.valor, "numero")
        elif op == "T_FLOAT_LITERAL":
            return NoTabela(noExpression.valor, "numero")
        elif op == "T_STRING_LITERAL":
            return NoTabela(noExpression.valor, "texto")
        elif op == "LOGICO_LITERAL":
            return NoTabela(noExpression.valor, "logico")
        elif op == "DEDO_LITERAL":
            return NoTabela(noExpression.valor, "dedo")
        
        # Tipo de declaração (não deveria chegar aqui em expressões normais)
        elif op in ["TIPO_NUMERO", "TIPO_TEXTO", "TIPO_LOGICO", "TIPO_DEDO"]:
            return NoTabela(noExpression.valor, self._mapearTipo(op))
        
        return None

    def visitarBinaryOp(self, noBinaryOp):
        """
        Processa operação binária.
        
        Nó esperado: NoInterno(op="binaryOp", operador=..., esquerda=..., direita=...)
        
        Verificações:
        1. Avalia operandos esquerdo e direito
        2. Verifica compatibilidade de tipos conforme o operador
        3. Retorna o tipo do resultado
        """
        operador = noBinaryOp.get("operador")
        esquerda = noBinaryOp.get("esquerda")
        direita = noBinaryOp.get("direita")
        
        op_valor = operador.valor  # "+", "-", "*", "/", "==", etc.
        op_linha = operador.linha
        
        # Avalia operandos
        val_esq = self.visitarExpression(esquerda)
        val_dir = self.visitarExpression(direita)
        
        if val_esq is None or val_dir is None:
            return None
        
        tipo_esq = val_esq.tipo
        tipo_dir = val_dir.tipo
        
        # Operadores aritméticos (+, -, *, /, //, %)
        if op_valor in ["+", "-", "*", "/", "//", "%"]:
            if tipo_esq != "numero" or tipo_dir != "numero":
                raise SemanticException(
                    f'Operador "{op_valor}" requer operandos do tipo "numero", mas recebeu "{tipo_esq}" e "{tipo_dir}"',
                    linha=op_linha
                )
            
            # Verifica divisão por zero (se detectável estaticamente)
            if op_valor in ["/", "//", "%"]:
                if val_dir.valor == "0" or val_dir.valor == "0.0":
                    raise SemanticException(
                        f'Divisão por zero na linha {op_linha}',
                        linha=op_linha
                    )

            return NoTabela(None, "numero")
        
        # Operadores lógicos (E, OU / ou)
        elif op_valor.upper() in ["E", "OU"]:
            if tipo_esq != "logico" or tipo_dir != "logico":
                raise SemanticException(
                    f'Operador "{op_valor}" requer operandos do tipo "logico", mas recebeu "{tipo_esq}" e "{tipo_dir}"',
                    linha=op_linha
                )
            return NoTabela(None, "logico")
        
        # Operadores relacionais (==, !=, >, <)
        elif op_valor in ["==", "!="]:
            # Igualdade/diferença: tipos devem ser iguais
            if tipo_esq != tipo_dir:
                raise SemanticException(
                    f'Operador "{op_valor}" requer operandos do mesmo tipo, mas recebeu "{tipo_esq}" e "{tipo_dir}"',
                    linha=op_linha
                )
            return NoTabela(None, "logico")
        
        elif op_valor in [">", "<"]:
            # Comparação: apenas números
            if tipo_esq != "numero" or tipo_dir != "numero":
                raise SemanticException(
                    f'Operador "{op_valor}" requer operandos do tipo "numero", mas recebeu "{tipo_esq}" e "{tipo_dir}"',
                    linha=op_linha
                )
            return NoTabela(None, "logico")
        
        return None

    def visitarUnaryOp(self, noUnaryOp):
        """
        Processa operação unária (+x, -x ou nao x).
        
        Nó esperado: NoInterno(op="unaryOp", operador=..., expressao=...)
        
        Verificações:
        1. Operadores + e - requerem tipo numero
        2. Operador NAO requer tipo logico
        """
        operador = noUnaryOp.get("operador")
        expressao = noUnaryOp.get("expressao")
        
        op_linha = operador.linha
        op_tipo = operador.op
        
        # Avalia a expressão
        val_expr = self.visitarExpression(expressao)
        
        if val_expr is None:
            return None
        
        # Operador NAO (negação lógica): requer tipo logico
        if op_tipo == "OP_NAO":
            if val_expr.tipo != "logico":
                raise SemanticException(
                    f'Operador "nao" requer operando do tipo "logico", mas recebeu "{val_expr.tipo}"',
                    linha=op_linha
                )
            return NoTabela(None, "logico")
        
        # Operadores + e - (unários numéricos): requerem tipo numero
        else:
            if val_expr.tipo != "numero":
                raise SemanticException(
                    f'Operador unário requer operando do tipo "numero", mas recebeu "{val_expr.tipo}"',
                    linha=op_linha
                )
            return NoTabela(None, "numero")

    def visitarIdentificador(self, noIdentificador):
        """
        Processa uso de identificador em expressão.
        
        Nó esperado: NoFolha(op="T_IDENTIFICADOR", valor=..., linha=...)
        
        Verificações:
        1. Se o identificador não existe, lança erro
        2. Se o identificador não foi inicializado, lança erro
        """
        id_name = noIdentificador.valor
        id_line = noIdentificador.linha
        
        # Verifica se foi declarado
        if id_name not in self.tabela:
            raise SemanticException(
                f'O identificador "{id_name}" na linha {id_line} não foi declarado',
                linha=id_line,
                token=id_name
            )
        
        # Verifica se foi inicializado
        if self.tabela[id_name].valor is None:
            raise SemanticException(
                f'O identificador "{id_name}" na linha {id_line} não foi inicializado',
                linha=id_line,
                token=id_name
            )
        
        return self.tabela[id_name]

    # =========================================================================
    # MÉTODOS AUXILIARES
    # =========================================================================

    def _mapearTipo(self, tipo_token):
        """
        Mapeia o tipo do token para o tipo semântico.
        
        Ex: "TIPO_NUMERO" -> "numero"
        """
        mapeamento = {
            "TIPO_NUMERO": "numero",
            "TIPO_TEXTO": "texto",
            "TIPO_LOGICO": "logico",
            "TIPO_DEDO": "dedo"
        }
        return mapeamento.get(tipo_token, tipo_token.lower())

    def _obterLinhaExpression(self, noExpression):
        """
        Tenta obter a linha de uma expressão para mensagens de erro.
        """
        if noExpression is None:
            return None
        
        # Se for NoFolha, tem linha diretamente
        if hasattr(noExpression, 'linha'):
            return noExpression.linha
        
        # Se for NoInterno, tenta encontrar nos filhos
        if hasattr(noExpression, 'get'):
            # Tenta pegar do operador
            operador = noExpression.get("operador")
            if operador and hasattr(operador, 'linha'):
                return operador.linha
            
            # Tenta pegar da esquerda
            esquerda = noExpression.get("esquerda")
            if esquerda:
                return self._obterLinhaExpression(esquerda)
            
            # Tenta pegar da expressão
            expressao = noExpression.get("expressao")
            if expressao:
                return self._obterLinhaExpression(expressao)
        
        return None

    def getTabela(self):
        """
        Retorna a tabela de símbolos para uso externo (ex: gerador de código).
        """
        return self.tabela