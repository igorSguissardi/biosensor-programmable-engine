from ClassesAuxiliares import NoFolha, NoInterno, SyntaxException, Token

class AnalisadorSintatico:

    def __init__(self, listaTokens):
        """
        Inicializa os atributos da classe.
        """
        self.tokens = listaTokens   # atributo tokens: contém a lista de objetos do tipo Token;
        self.tokenCorrente = None   # atributo tokenCorrente: contém o objeto Token que representa o token corrente;
        self.posicao = -1           # atributo posicao: inteiro que guarda o índice do token corrente (um dos tokens da lista de tokens)
        self.proximoToken()
    

    def proximoToken(self):
        """
        Avança o próximo token da lista de tokens.
        O token corrente ficará disponível no atributo tokenCorrente.
        """
        if self.posicao <= len(self.tokens)-2:  # Garante que vai estar sempre em uma faixa válida, caso contrário sempre retorna o último token (EOF)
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
        # print(f'  comparar: {self.tokenCorrente.tipo} {self.tokenCorrente.valor} {tipoEsperado}')  # remova o comentário se desejar visualizar as chamadas deste método. Pode ajudar na depuração
        tokenRetorno = self.tokenCorrente
        if self.tokenCorrente.tipo == tipoEsperado.upper():
            self.proximoToken()
        else:
            self.lancarErro(tipoEsperado)
        return tokenRetorno
    
    def programa(self):
        """
        Método que será chamado para inicializar a análise sintática.
        """
        return self.sessao() 


    def sessao(self):
        self.comparar("INICIA_SESSAO")
        token_nome_sessao = self.comparar("T_STRING_LITERAL")
        self.comparar("ABRE_CHAVES")
        statement_list = self.statementList()
        self.comparar("FECHA_CHAVES")
        self.comparar("FINALIZA_SESSAO")
        
        return NoInterno(op="sessao", token_nome_sessao=token_nome_sessao, statementList=statement_list)

    def statementList(self):
        statement = self.statement()
        statementList = self.statementList()
        
        return NoInterno(op="statementList", statement=statement, prox=statementList)
