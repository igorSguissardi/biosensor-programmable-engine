class LexicalException(Exception):
	"""Exceção para erros léxicos"""
	
	def __init__(self, message, linha=None, coluna=None, arquivo=None, caractere=None):
		self.message = message
		self.linha = linha
		self.coluna = coluna
		self.arquivo = arquivo
		self.caractere = caractere
		super().__init__(self.format_message())
	
	def format_message(self):
		partes = []
		
		if self.arquivo:
			partes.append(f"Arquivo '{self.arquivo}'")
		
		if self.linha:
			partes.append(f"linha {self.linha}")
		
		if self.coluna:
			partes.append(f"coluna {self.coluna}")
		
		if self.caractere:
			partes.append(f"caractere '{self.caractere}'")
		
		if partes:
			return f"{' - '.join(partes)}: {self.message}"
		else:
			return self.message


class Token:

	def __init__(self, tipo, valor, linha):
		self.tipo = tipo
		self.valor = valor
		self.linha = linha
	
	
	def __repr__(self):
		return f"({self.tipo} {self.valor} {self.linha})"


def tokens_para_texto(tokens):
	return '\n'.join(repr(token) for token in tokens)
