from ClassesAuxiliares import Token, LexicalException


class AnalisadorLexico:

	# Tabela de símbolos
	simbolos = {
		# Palavras-chave (Estrutura)
		'se': 'SE',
		'senao': 'SENAO',
		'repita': 'REPITA',
		'retorna': 'RETORNA',
		
		# Palavras-chave (Tipos)
		'numero': 'TIPO_NUMERO',
		'texto': 'TIPO_TEXTO',
		'logico': 'TIPO_LOGICO',
		
		# Funções Nativas
		'imprime': 'FUNC_IMPRIME',
		
		# Literais
		'verdadeiro': 'LOGICO_LITERAL',
		'falso': 'LOGICO_LITERAL',
		
		# Operadores (Atribuição)
		'=': 'RECEBA',
		
		# Operadores (Aritméticos)
		'+': 'MAIS',
		'-': 'MENOS',
		'*': 'VEZES',
		'/': 'DIVIDE',
		'//': 'DIVISAO_INTEIRA',
		'%': 'MODULO',
		
		# Operadores (Relacionais)
		'==': 'IGUAL',
		'!=': 'DIFERENTE',
		'>': 'MAIOR',
		'<': 'MENOR',
		
		# Operadores (Lógicos)
		'&&': 'E',
		'||': 'OU',
		
		# Delimitadores/Pontuação
		'{': 'ABRE_CHAVES',
		'}': 'FECHA_CHAVES',
		'(': 'ABRE_PARENTESES',
		')': 'FECHA_PARENTESES',
	}

	
	def __init__(self, codigoFonte, nomeArquivo=None):
		self.codigo = codigoFonte
		self.nomeArquivo = nomeArquivo if nomeArquivo else "<código>"
		self.removeComentarios()
	
	
	def removeComentarios(self):
		resultado = []
		i = 0
		
		while i < len(self.codigo):
			if i < len(self.codigo) - 1 and self.codigo[i:i+2] == '/*':
				i += 2
				while i < len(self.codigo) - 1:
					if self.codigo[i] == '\n':
						resultado.append('\n')
					if self.codigo[i:i+2] == '*/':
						i += 2
						break
					i += 1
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
			
			# Preserva espaços em branco
			if char in ' \t\r':
				i += 1
				continue
			
			# Preserva quebras de linha
			if char == '\n':
				linha += 1
				inicio_linha = i + 1
				i += 1
				continue
			
			# Strings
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
			
			# F-strings
			if char == 'f' and i + 1 < len(self.codigo) and self.codigo[i + 1] in '"\'':
				string_delim = self.codigo[i + 1]
				string_value = 'f' + string_delim
				string_linha_inicio = linha
				string_coluna_inicio = coluna
				i += 2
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
						f"F-string não fechada (esperado {string_delim})",
						linha=string_linha_inicio,
						coluna=string_coluna_inicio,
						arquivo=self.nomeArquivo,
						caractere=string_delim
					)
				
				adicionar_token('T_STRING_LITERAL', string_value, string_linha_inicio)
				continue
			
			# Int e Float
			if char.isdigit():
				numero = char
				numero_coluna = coluna
				i += 1
				tem_ponto = False
				
				while i < len(self.codigo) and (self.codigo[i].isdigit() or self.codigo[i] == '.'):
					if self.codigo[i] == '.':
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
			
			# Keywords e identificadores
			if char.isalpha() or char == '_':
				identificador = char
				i += 1
				
				while i < len(self.codigo) and (self.codigo[i].isalnum() or self.codigo[i] == '_'):
					identificador += self.codigo[i]
					i += 1
				
				# Else if
				if identificador == 'else':
					j = i
					while j < len(self.codigo) and self.codigo[j] in ' \t':
						j += 1
					if j + 2 <= len(self.codigo) and self.codigo[j:j+2] == 'if':
						if j + 2 >= len(self.codigo) or not (self.codigo[j+2].isalnum() or self.codigo[j+2] == '_'):
							# Captura o espaço entre else e if
							espacos = self.codigo[i:j]
							adicionar_token('T_ELSE_IF', f"else{espacos}if", linha)
							i = j + 2
							continue
				
				# Keyword ou identificador
				if identificador in self.simbolos:
					adicionar_token(self.simbolos[identificador], identificador, linha)
				else:
					adicionar_token('T_IDENTIFICADOR', identificador, linha)
				continue
			
			# Operadores de 2 caracteres
			if i + 1 < len(self.codigo):
				dois_chars = self.codigo[i:i+2]
				if dois_chars in self.simbolos:
					adicionar_token(self.simbolos[dois_chars], dois_chars, linha)
					i += 2
					continue
			
			# Operadores de 1 caractere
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
