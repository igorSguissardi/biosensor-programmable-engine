from ClassesAuxiliares import NoFolha, NoInterno, SyntaxException, Token

class AnalisadorSintatico:
    
    """
    Métodos auxiliares da análise sintática e desenvolvimento da árvore sintática.
    """

    def __init__(self, listaTokens):
        """
        Inicializa os atributos da classe.
        """
        self.tokens = listaTokens
        self.tokenCorrente = None
        self.posicao = -1
        self.proximoToken()
    

    def proximoToken(self):
        """
        Avança o próximo token da lista de tokens.
        O token corrente ficará disponível no atributo tokenCorrente.
        """
        if self.posicao <= len(self.tokens)-2:
            self.posicao += 1
            self.tokenCorrente = self.tokens[self.posicao]
    

    def lancarErro(self, tipoEsperado=None):
        """
        Método que lança uma exceção do tipo SyntaxException.
        Ele será chamado pelo método comparar() quando o token esperado for diferente do token corrente.
        """
        if tipoEsperado:
            mensagem = f'Token inesperado "{self.tokenCorrente.tipo}" na linha {self.tokenCorrente.linha}, tipo esperado: "{tipoEsperado}"'
        else:
            mensagem = f'Token inesperado "{self.tokenCorrente.tipo}" na linha {self.tokenCorrente.linha}'
        
        raise SyntaxException(
            message=mensagem,
            linha=self.tokenCorrente.linha,
            token=self.tokenCorrente.valor
        )

    def comparar(self, tipoEsperado):
        """
        Compara o tokenCorrente com o tipo esperado (tipoEsperado) do token. Caso sejam diferentes, lança uma exceção do tipo SyntaxException. Retorna o Token que foi comparado. 
        """
        # print(f'  comparar: {self.tokenCorrente.tipo} {self.tokenCorrente.valor} {tipoEsperado}')
        tokenRetorno = self.tokenCorrente
        if self.tokenCorrente.tipo == tipoEsperado.upper():
            self.proximoToken()
        else:
            self.lancarErro(tipoEsperado)
        return tokenRetorno
    
    """
    Métodos da gramática. 
    """
    
    def programa(self):
        """
        Método que será chamado para inicializar a análise sintática.
        <programa> ::= <sessao>
        """
        return self.sessao() 


    def sessao(self):
        """
        <sessao> ::= INICIA_SESSAO T_STRING_LITERAL ABRE_CHAVES <statement_list> FECHA_CHAVES FINALIZA_SESSAO
        """
        self.comparar("INICIA_SESSAO")
        token_nome_sessao = self.comparar("T_STRING_LITERAL")
        self.comparar("ABRE_CHAVES")
        statement_list = self.statementList()
        self.comparar("FECHA_CHAVES")
        self.comparar("FINALIZA_SESSAO")
        
        return NoInterno(op="sessao", nome=NoFolha(op="T_STRING_LITERAL", valor=token_nome_sessao.valor, linha=token_nome_sessao.linha), statementList=statement_list)

     #Analisa se as variáveis do sistema estão em ordem correta
    def statementList(self):
        """
        <statement_list> ::= <statement> <statement_list> | ε
        """
        
        if self.tokenCorrente.tipo in ["FECHA_CHAVES", "FINALIZA_SESSAO", "T_EOF"]:
            return None
        
        statement = self.statement()
        statement_list_tail = self.statementList()
        
        return NoInterno(op="statementList", statement=statement, prox=statement_list_tail)


    def statement(self):
        """
        <statement> ::= <variable_declaration>
                      | <assignment_statement>
                      | <if_statement>
                      | <repeat_statement>
                      | <return_statement>
                      | <function_call_statement>
        """
        
        if self.tokenCorrente.tipo in ["TIPO_NUMERO", "TIPO_TEXTO", "TIPO_LOGICO", "TIPO_DEDO"]:
            return self.variableDeclaration()
        
        elif self.tokenCorrente.tipo == "T_IDENTIFICADOR":
            return self.assignmentStatement()
        
        elif self.tokenCorrente.tipo == "SE":
            return self.ifStatement()
        
        elif self.tokenCorrente.tipo == "REPITA":
            return self.repeatStatement()
        
        elif self.tokenCorrente.tipo == "RETORNA":
            return self.returnStatement()
        
        else:
            return self.functionCallStatement()


    def variableDeclaration(self):
        """
        <variable_declaration> ::= <type> T_IDENTIFICADOR RECEBA <expression>
        """
        type_token = self.type()
        type_node = NoFolha(op=type_token.tipo, valor=type_token.valor, linha=type_token.linha)

        id_token = self.comparar("T_IDENTIFICADOR")
        self.comparar("RECEBA")
        expr = self.expression()
        
        return NoInterno(
            op="variableDeclaration",
            tipo=type_node,
            id=NoFolha(op="T_IDENTIFICADOR", valor=id_token.valor, linha=id_token.linha),
            expressao=expr
        )


    def type(self):
        """
        <type> ::= TIPO_NUMERO
                 | TIPO_TEXTO
                 | TIPO_LOGICO
                 | TIPO_DEDO
        """
        if self.tokenCorrente.tipo == "TIPO_NUMERO":
            return self.comparar("TIPO_NUMERO")
        elif self.tokenCorrente.tipo == "TIPO_TEXTO":
            return self.comparar("TIPO_TEXTO")
        elif self.tokenCorrente.tipo == "TIPO_LOGICO":
            return self.comparar("TIPO_LOGICO")
        else:
            return self.comparar("TIPO_DEDO")

    
    def assignmentStatement(self):
        """
        <assignment_statement> ::= T_IDENTIFICADOR RECEBA <expression>
        """
        id_token = self.comparar("T_IDENTIFICADOR")
        self.comparar("RECEBA")
        expr = self.expression()
        
        return NoInterno(
            op="assignmentStatement",
            id=NoFolha(op="T_IDENTIFICADOR", valor=id_token.valor, linha=id_token.linha),
            expressao=expr
        )


    def ifStatement(self):
        """
        <if_statement> ::= SE ABRE_PARENTESES <expression> FECHA_PARENTESES ABRE_CHAVES <statement_list> FECHA_CHAVES [<else_part>]
        """
        self.comparar("SE")
        self.comparar("ABRE_PARENTESES")
        condition = self.expression()
        self.comparar("FECHA_PARENTESES")
        self.comparar("ABRE_CHAVES")
        then_block = self.statementList()
        self.comparar("FECHA_CHAVES")
        
        else_block = None
        if self.tokenCorrente.tipo == "SENAO":
            else_block = self.elsePart()
        
        return NoInterno(
            op="ifStatement",
            expression=condition,
            statementList=then_block,
            elsePart=else_block
        )


    def elsePart(self):
        """
        <else_part> ::= SENAO ABRE_CHAVES <statement_list> FECHA_CHAVES
        """
        self.comparar("SENAO")
        self.comparar("ABRE_CHAVES")
        statement_list = self.statementList()
        self.comparar("FECHA_CHAVES")
        
        return statement_list


    def repeatStatement(self):
        """
        <repeat_statement> ::= REPITA ABRE_PARENTESES <expression> FECHA_PARENTESES ABRE_CHAVES <statement_list> FECHA_CHAVES
                             | REPITA ENQUANTO ABRE_PARENTESES <expression> FECHA_PARENTESES ABRE_CHAVES <statement_list> FECHA_CHAVES
        """
        self.comparar("REPITA")

        # Verifica se é "repita enquanto" (while loop) ou apenas "repita" (for loop)
        if self.tokenCorrente.tipo == "ENQUANTO":
            self.comparar("ENQUANTO")
            self.comparar("ABRE_PARENTESES")
            condition_expr = self.expression()
            self.comparar("FECHA_PARENTESES")
            self.comparar("ABRE_CHAVES")
            body = self.statementList()
            self.comparar("FECHA_CHAVES")

            return NoInterno(
                op="whileStatement",
                expression=condition_expr,
                statementList=body
            )
        else:
            # Repita com contagem (loop tradicional)
            self.comparar("ABRE_PARENTESES")
            if self.tokenCorrente.tipo == "T_INT_LITERAL":
                count_token = self.comparar("T_INT_LITERAL")
                count_expr = NoFolha(op="T_INT_LITERAL", valor=count_token.valor, linha=count_token.linha)
            elif self.tokenCorrente.tipo == "T_FLOAT_LITERAL":
                count_token = self.comparar("T_FLOAT_LITERAL")
                count_expr = NoFolha(op="T_FLOAT_LITERAL", valor=count_token.valor, linha=count_token.linha)
            else:
                self.lancarErro("T_INT_LITERAL ou T_FLOAT_LITERAL")
            self.comparar("FECHA_PARENTESES")
            self.comparar("ABRE_CHAVES")
            body = self.statementList()
            self.comparar("FECHA_CHAVES")

            return NoInterno(
                op="repeatStatement",
                expression=count_expr,
                statementList=body
            )


    def returnStatement(self):
        """
        <return_statement> ::= RETORNA [<expression>]
        """
        self.comparar("RETORNA")
        
        expr = None
        if self.tokenCorrente.tipo in [
            "T_IDENTIFICADOR", "T_INT_LITERAL", "T_FLOAT_LITERAL",
            "T_STRING_LITERAL", "LOGICO_LITERAL", "DEDO_LITERAL",
            "OP_SUM", "ABRE_PARENTESES",
            "FUNC_MOSTRAR", "FUNC_ESPERAR", "FUNC_ENTRADA", "FUNC_CONECTAR_LUVA",
            "FUNC_ADICIONAR_LUVA", "FUNC_CALIBRAR_LUVA",
            "FUNC_CRIAR_EXERCICIO", "FUNC_CONFIG_EX_FORCA",
            "FUNC_CONFIG_EX_TEMPO", "FUNC_CONFIG_FORCA_ALVO",
            "FUNC_LER_FORCA", "FUNC_EXECUTAR_EXERCICIO"]:
            expr = self.expression()
        
        return NoInterno(op="returnStatement", expressao=expr)


    def functionCallStatement(self):
        """
        <function_call_statement> ::= <function_call>
        """
        return self.functionCall()


    def functionCall(self):
        """
        <function_call> ::= <core_function>
                          | <session_function>
                          | <exercise_function>
        """
        
        if self.tokenCorrente.tipo in ["FUNC_MOSTRAR", "FUNC_ESPERAR", "FUNC_ENTRADA", "FUNC_PARA_NUMERO"]:
            return self.coreFunction()
        elif self.tokenCorrente.tipo in ["FUNC_CONECTAR_LUVA", "FUNC_ADICIONAR_LUVA", "FUNC_CALIBRAR_LUVA"]:
            return self.sessionFunction()
        else:
            return self.exerciseFunction()


    def coreFunction(self):
        """
        <core_function> ::= FUNC_MOSTRAR <expression>
                          | FUNC_MOSTRAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                          | FUNC_ESPERAR <expression>
                          | FUNC_ESPERAR ABRE_PARENTESES <expression> FECHA_PARENTESES
                          | FUNC_ENTRADA ABRE_PARENTESES FECHA_PARENTESES
                          | FUNC_PARA_NUMERO ABRE_PARENTESES <expression> FECHA_PARENTESES
        """
        if self.tokenCorrente.tipo == "FUNC_MOSTRAR":
            func_token = self.comparar("FUNC_MOSTRAR")
            arg = self.expression()

            return NoInterno(
            op="coreFunction",
            funcao=NoFolha(op="FUNC_MOSTRAR", valor=func_token.valor, linha=func_token.linha),
            argumentList=NoInterno(op="argumentList", expression=arg, prox=None)
            )

        elif self.tokenCorrente.tipo == "FUNC_ESPERAR":
            func_token = self.comparar("FUNC_ESPERAR")

            # Aceita tanto com quanto sem parênteses
            if self.tokenCorrente.tipo == "ABRE_PARENTESES":
                self.comparar("ABRE_PARENTESES")
                arg = self.expression()
                self.comparar("FECHA_PARENTESES")
            else:
                arg = self.expression()

            return NoInterno(
                op="coreFunction",
                funcao=NoFolha(op="FUNC_ESPERAR", valor=func_token.valor, linha=func_token.linha),
                argumentList=NoInterno(op="argumentList", expression=arg, prox=None)
            )

        elif self.tokenCorrente.tipo == "FUNC_ENTRADA":
            func_token = self.comparar("FUNC_ENTRADA")
            self.comparar("ABRE_PARENTESES")
            self.comparar("FECHA_PARENTESES")

            return NoInterno(
                op="coreFunction",
                funcao=NoFolha(op="FUNC_ENTRADA", valor=func_token.valor, linha=func_token.linha),
                argumentList=None
            )
        
        elif self.tokenCorrente.tipo == "FUNC_PARA_NUMERO":
            func_token = self.comparar("FUNC_PARA_NUMERO")
            self.comparar("ABRE_PARENTESES")
            arg = self.expression()
            self.comparar("FECHA_PARENTESES")

            return NoInterno(
                op="coreFunction",
                funcao=NoFolha(op="FUNC_PARA_NUMERO", valor=func_token.valor, linha=func_token.linha),
                argumentList=NoInterno(op="argumentList", expression=arg, prox=None)
            )


    def sessionFunction(self):
        """
        <session_function> ::= FUNC_CONECTAR_LUVA ABRE_PARENTESES FECHA_PARENTESES
                             | FUNC_ADICIONAR_LUVA ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                             | FUNC_CALIBRAR_LUVA ABRE_PARENTESES FECHA_PARENTESES
        """
        if self.tokenCorrente.tipo == "FUNC_CONECTAR_LUVA":
            func_token = self.comparar("FUNC_CONECTAR_LUVA")
            self.comparar("ABRE_PARENTESES")
            self.comparar("FECHA_PARENTESES")

            return NoInterno(
                op="sessionFunction",
                funcao=NoFolha(op="FUNC_CONECTAR_LUVA", valor=func_token.valor, linha=func_token.linha),
                argumentList=None
            )
        
        elif self.tokenCorrente.tipo == "FUNC_ADICIONAR_LUVA":
            func_token = self.comparar("FUNC_ADICIONAR_LUVA")
            self.comparar("ABRE_PARENTESES")
            args = self.argumentList()
            self.comparar("FECHA_PARENTESES")
            
            return NoInterno(
                op="sessionFunction",
                funcao=NoFolha(op="FUNC_ADICIONAR_LUVA", valor=func_token.valor, linha=func_token.linha),
                argumentList=args
            )
        
        elif self.tokenCorrente.tipo == "FUNC_CALIBRAR_LUVA":
            func_token = self.comparar("FUNC_CALIBRAR_LUVA")
            self.comparar("ABRE_PARENTESES")
            self.comparar("FECHA_PARENTESES")
            
            return NoInterno(
                op="sessionFunction",
                funcao=NoFolha(op="FUNC_CALIBRAR_LUVA", valor=func_token.valor, linha=func_token.linha),
                argumentList=None
            )


    def exerciseFunction(self):
        """
        <exercise_function> ::= FUNC_CRIAR_EXERCICIO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                              | FUNC_CONFIG_EX_FORCA ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                              | FUNC_CONFIG_EX_TEMPO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                              | FUNC_CONFIG_FORCA_ALVO ABRE_PARENTESES <argument_list> FECHA_PARENTESES
                              | FUNC_LER_FORCA ABRE_PARENTESES <expression> FECHA_PARENTESES
                              | FUNC_EXECUTAR_EXERCICIO ABRE_PARENTESES <expression> FECHA_PARENTESES
        """
        func_token = self.tokenCorrente
        func_type = func_token.tipo
        
        if func_type == "FUNC_CRIAR_EXERCICIO":
            self.comparar("FUNC_CRIAR_EXERCICIO")
            self.comparar("ABRE_PARENTESES")
            args = self.argumentList()
            self.comparar("FECHA_PARENTESES")
        
        elif func_type == "FUNC_CONFIG_EX_FORCA":
            self.comparar("FUNC_CONFIG_EX_FORCA")
            self.comparar("ABRE_PARENTESES")
            args = self.argumentList()
            self.comparar("FECHA_PARENTESES")
        
        elif func_type == "FUNC_CONFIG_EX_TEMPO":
            self.comparar("FUNC_CONFIG_EX_TEMPO")
            self.comparar("ABRE_PARENTESES")
            args = self.argumentList()
            self.comparar("FECHA_PARENTESES")
        
        elif func_type == "FUNC_CONFIG_FORCA_ALVO":
            self.comparar("FUNC_CONFIG_FORCA_ALVO")
            self.comparar("ABRE_PARENTESES")
            args = self.argumentList()
            self.comparar("FECHA_PARENTESES")
        
        elif func_type == "FUNC_LER_FORCA":
            self.comparar("FUNC_LER_FORCA")
            self.comparar("ABRE_PARENTESES")
            arg = self.expression()
            self.comparar("FECHA_PARENTESES")
            args = NoInterno(op="argumentList", expression=arg, prox=None)
        
        elif func_type == "FUNC_EXECUTAR_EXERCICIO":
            self.comparar("FUNC_EXECUTAR_EXERCICIO")
            self.comparar("ABRE_PARENTESES")
            arg = self.expression()
            self.comparar("FECHA_PARENTESES")
            args = NoInterno(op="argumentList", expression=arg, prox=None)
        
        return NoInterno(
            op="exerciseFunction",
            funcao=NoFolha(op=func_type, valor=func_token.valor, linha=func_token.linha),
            argumentList=args
        )


    def argumentList(self):
        """
        <argument_list> ::= <expression> <argument_list_tail>
        """
        arg = self.expression()
        tail = self.argumentListTail()
        
        return NoInterno(op="argumentList", expression=arg, prox=tail)


    def argumentListTail(self):
        """
        <argument_list_tail> ::= , <expression> <argument_list_tail> | ε
        """
        if self.tokenCorrente.tipo == "VIRGULA":
            self.comparar("VIRGULA")
            arg = self.expression()
            tail = self.argumentListTail()
            
            return NoInterno(op="argumentList", expression=arg, prox=tail)
        else:
            return None


    def expression(self):
        """
        <expression> ::= <sum_expression>
        """
        return self.sumExpression()


    def sumExpression(self):
        """
        <sum_expression> ::= <mult_expression> <sum_tail>
        """
        left = self.multExpression()
        return self.sumTail(left)


    def sumTail(self, left):
        """
        <sum_tail> ::= OP_SUM <mult_expression> <sum_tail> | ε
        """
        if self.tokenCorrente.tipo == "OP_SUM":
            op_token = self.comparar("OP_SUM")
            
            right = self.multExpression()
            node = NoInterno(
                op="binaryOp",
                operador=NoFolha(op=op_token.tipo, valor=op_token.valor, linha=op_token.linha),
                esquerda=left,
                direita=right
            )
            return self.sumTail(node)
        else:
            return left


    def multExpression(self):
        """
        <mult_expression> ::= <relational_expression> <mult_tail>
        """
        left = self.relationalExpression()
        return self.multTail(left)


    def multTail(self, left):
        """
        <mult_tail> ::= OP_MULT <relational_expression> <mult_tail> | ε
        """
        if self.tokenCorrente.tipo == "OP_MULT":
            op_token = self.tokenCorrente
            self.comparar("OP_MULT")
            
            right = self.relationalExpression()
            node = NoInterno(
                op="binaryOp",
                operador=NoFolha(op=op_token.tipo, valor=op_token.valor, linha=op_token.linha),
                esquerda=left,
                direita=right
            )
            return self.multTail(node)
        else:
            return left


    def relationalExpression(self):
        """
        <relational_expression> ::= <unary_expression> [<relational_operator> <unary_expression>]
        """
        left = self.unaryExpression()
        
        if self.tokenCorrente.tipo in ["IGUAL", "DIFERENTE", "MAIOR", "MENOR"]:
            op_token = self.relationalOperator()
            right = self.unaryExpression()
            
            return NoInterno(
                op="binaryOp",
                operador=NoFolha(op=op_token.tipo, valor=op_token.valor, linha=op_token.linha),
                esquerda=left,
                direita=right
            )
        else:
            return left


    def relationalOperator(self):
        """
        <relational_operator> ::= IGUAL | DIFERENTE | MAIOR | MENOR
        """
        if self.tokenCorrente.tipo == "IGUAL":
            return self.comparar("IGUAL")
        elif self.tokenCorrente.tipo == "DIFERENTE":
            return self.comparar("DIFERENTE")
        elif self.tokenCorrente.tipo == "MAIOR":
            return self.comparar("MAIOR")
        else:
            return self.comparar("MENOR")


    def unaryExpression(self):
        """
        <unary_expression> ::= OP_SUM <primary_expression>
                             | <primary_expression>
        """
        if self.tokenCorrente.tipo == "OP_SUM":
            op_token = self.tokenCorrente
            self.comparar("OP_SUM")
            
            expr = self.primaryExpression()
            
            return NoInterno(
                op="unaryOp",
                operador=NoFolha(op=op_token.tipo, valor=op_token.valor, linha=op_token.linha),
                expressao=expr
            )
        else:
            return self.primaryExpression()


    def primaryExpression(self):
        """
        <primary_expression> ::= T_IDENTIFICADOR
                               | T_INT_LITERAL
                               | T_FLOAT_LITERAL
                               | T_STRING_LITERAL
                               | LOGICO_LITERAL
                               | DEDO_LITERAL
                               | <function_call>
                               | ABRE_PARENTESES <expression> FECHA_PARENTESES
        """
        if self.tokenCorrente.tipo == "T_IDENTIFICADOR":
            token = self.comparar("T_IDENTIFICADOR")
            return NoFolha(op="T_IDENTIFICADOR", valor=token.valor, linha=token.linha)
        
        elif self.tokenCorrente.tipo == "T_INT_LITERAL":
            token = self.comparar("T_INT_LITERAL")
            return NoFolha(op="T_INT_LITERAL", valor=token.valor, linha=token.linha)
        
        elif self.tokenCorrente.tipo == "T_FLOAT_LITERAL":
            token = self.comparar("T_FLOAT_LITERAL")
            return NoFolha(op="T_FLOAT_LITERAL", valor=token.valor, linha=token.linha)
        
        elif self.tokenCorrente.tipo == "T_STRING_LITERAL":
            token = self.comparar("T_STRING_LITERAL")
            return NoFolha(op="T_STRING_LITERAL", valor=token.valor, linha=token.linha)
        
        elif self.tokenCorrente.tipo == "LOGICO_LITERAL":
            token = self.comparar("LOGICO_LITERAL")
            return NoFolha(op="LOGICO_LITERAL", valor=token.valor, linha=token.linha)
        
        elif self.tokenCorrente.tipo == "DEDO_LITERAL":
            token = self.comparar("DEDO_LITERAL")
            return NoFolha(op="DEDO_LITERAL", valor=token.valor, linha=token.linha)
        
        elif self.tokenCorrente.tipo in ["FUNC_MOSTRAR", "FUNC_ESPERAR", "FUNC_ENTRADA", "FUNC_PARA_NUMERO",
                                          "FUNC_CONECTAR_LUVA", "FUNC_ADICIONAR_LUVA", "FUNC_CALIBRAR_LUVA",
                                          "FUNC_CRIAR_EXERCICIO", "FUNC_CONFIG_EX_FORCA", "FUNC_CONFIG_EX_TEMPO",
                                          "FUNC_CONFIG_FORCA_ALVO", "FUNC_LER_FORCA", "FUNC_EXECUTAR_EXERCICIO"]:
            return self.functionCall()
        
        elif self.tokenCorrente.tipo == "ABRE_PARENTESES":
            self.comparar("ABRE_PARENTESES")
            expr = self.expression()
            self.comparar("FECHA_PARENTESES")
            return expr