class SyntaxException(Exception):
    """
    Exceção para erros sintáticos
    """
    
    def __init__(self, message, linha=None, coluna=None, arquivo=None, token=None):
        self.message = message
        self.linha = linha
        self.coluna = coluna
        self.arquivo = arquivo
        self.token = token
        super().__init__(self.format_message())
    
    def format_message(self):
        partes = []
        
        if self.arquivo:
            partes.append(f"Arquivo '{self.arquivo}'")
        
        if self.linha:
            partes.append(f"linha {self.linha}")
        
        if self.coluna:
            partes.append(f"coluna {self.coluna}")
        
        if self.token:
            partes.append(f"token '{self.token}'")
        
        if partes:
            return f"{' - '.join(partes)}: {self.message}"
        else:
            return self.message
		

class Token:
	"""
	Classe que representa um token.
	Por simplicidade, mantenha os atributos públicos.
	"""

	def __init__(self, tipo, valor, linha):
		self.tipo = tipo
		self.valor = valor
		self.linha = linha
	
	
	def __repr__(self):
		"""
		Método auxiliar que é chamado automaticamente quando desejamos converter
		um objeto token em string. Exemplo: print(token)
		"""
		return f"({self.tipo} {self.valor} {self.linha})"


class NoInterno:
	"""
	Classe que representa um nó interno na árvore sintática.
	Recebe como parâmetros:
		- uma string op (operador). Por padrão, use o nome do método que criou o objeto;
		- **kwargs: um conjunto de parâmetros nomeados que serão armazenados como um dicionário (atributo d);
	"""

	def __init__(self, op, **kwargs):
		self.op = op
		self.d = dict(kwargs)
	
	def get(self, k):
		return self.d.get(k)


	def __repr__(self):
		listaParametros = []
		for k in sorted(self.d.keys()):
			valor = self.d[k]
			if type(valor) == str:
				valor = f'"{valor}"'
			listaParametros.append(f"{k}={valor}")
		parametrosStr = ", ".join(listaParametros)
		if len(parametrosStr) > 0:
			parametrosStr = ", " + parametrosStr
		return f'NoInterno(op="{self.op}"{parametrosStr})'


	def toString(self, nivel=0):
		"""
		Função que imprime a árvore sintática formatada.
		"""
		s = f'NoInterno(op="{self.op}", \n'
		for i, k in enumerate(self.d.keys()):
			valor = self.d[k]
			if type(valor) == str:
				valor = f'"{valor}"'
			elif type(valor) == NoInterno:
				valor = valor.toString(nivel+1)
			s += "    "*nivel + f"{k}=\n{'    '*(nivel+1)}{valor}"
			if i < len(self.d.keys())-1:
				s += ",\n"
			else:
				s += "\n"
		s += "    "*nivel + ")"
		return s


class NoFolha:
	"""
	Classe que representa um nó folha da árvore sintática.
	Um nó folha pode ser: um TYPE, ID, NUMBER, BOOLEAN.
	"""

	def __init__(self, op, valor, linha):
		self.op = op
		self.valor = valor
		self.linha = linha
	

	def __repr__(self):
		return f'NoFolha(op="{self.op}", valor="{self.valor}", linha={self.linha})'

