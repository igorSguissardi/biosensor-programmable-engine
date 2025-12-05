
class SemanticException(Exception):
    """
    Define uma classe (vazia) que representa um erro semântico.
    Herda da classe Exception.
    """
    def __init__(self, message, linha=None, token=None):
        self.message = message
        self.linha = linha
        self.token = token
        super().__init__(self.format_message())
    
    def format_message(self):
        partes = []
        
        if self.linha:
            partes.append(f"linha {self.linha}")
        
        if self.token:
            partes.append(f"token '{self.token}'")
        
        if partes:
            return f"{' - '.join(partes)}: {self.message}"
        else:
            return self.message

class NoTabela:
    """
    Classe que representa uma linha da tabela de símbolos da análise semântica.
        - valor: um valor qualquer, a depender do que se queira armazenar (None, um ID, um inteiro, um valor booleano, um operador, etc);
        - tipo: tipo do valor armazenado;
        - kwargs: um conjunto de parâmetros nomeados que serão armazenados como um dicionário (atributo d).
    Dica: é possível construir o analisador semântico sem utilizar o kwargs. Ele está disponível como um facilitador, caso você deseje utilizá-lo.
    Por simplicidade, mantenha os atributos públicos.
    """

    def __init__(self, valor, tipo, **kwargs):
        self.valor = valor
        self.tipo = tipo
        self.d = {}
        for k, v in kwargs.items():
            self.d[k] = v

    def to_dict(self):
        return {
            "valor": self.valor,
            "tipo": self.tipo,
            "d": self.d
        }

    def get(self, k):
        return self.d.get(k)

    def __repr__(self):
        return f'NoTabela(valor={self.valor}, tipo={self.tipo}, kwargs={self.d})'
