from ClassesAuxiliares import Token, LexicalException


class AnalisadorLexico:

	# Tabela de símbolos
	simbolos = {
		# Palavras-chave (Estrutura)
		'if': 'T_IF',
		'else': 'T_ELSE',
		'for': 'T_FOR',
		'in': 'T_IN',
		'try': 'T_TRY',
		'catch': 'T_CATCH',
		'import': 'T_IMPORT',
		'from': 'T_FROM',
		'continue': 'T_CONTINUE',
		'break': 'T_BREAK',
		'return': 'T_RETURN',
		'function': 'T_FUNCTION',
		'class': 'T_CLASS',
		
		# Palavras-chave (Modificadores)
		'const': 'T_CONSTANTE',
		'mut': 'T_MUTAVEL',
		'public': 'T_PUBLIC',
		'private': 'T_PRIVATE',
		
		# Palavras-chave (Tipos)
		'int': 'T_TIPO_INT',
		'float': 'T_TIPO_FLOAT',
		'str': 'T_TIPO_STR',
		'string': 'T_TIPO_STR',
		'lista': 'T_TIPO_LISTA',
		'tupla': 'T_TIPO_TUPLA',
		'bool': 'T_TIPO_BOOL',
		'dict': 'T_TIPO_DICT',
		'void': 'T_VAZIO',
		
		# Funções Nativas
		'print': 'T_FUNC_PRINT',
		'println': 'T_FUNC_PRINTLN',
		'input': 'T_FUNC_INPUT',
		
		# Literais
		'true': 'T_BOOL_LITERAL',
		'false': 'T_BOOL_LITERAL',
		'null': 'T_NULL_LITERAL',
		
		# Operadores (Atribuição)
		'=': 'T_ATRIBUICAO',
		'+=': 'T_MAIS_IGUAL',
		'-=': 'T_MENOS_IGUAL',
		'*=': 'T_VEZES_IGUAL',
		'/=': 'T_DIVIDE_IGUAL',
		':=': 'T_ATRIBUICAO_TIPO',
		
		# Operadores (Aritméticos)
		'+': 'T_MAIS',
		'-': 'T_MENOS',
		'*': 'T_VEZES',
		'/': 'T_DIVIDE',
		'//': 'T_DIVISAO_INTEIRA',
		'%': 'T_MODULO',
		'**': 'T_EXPONENCIACAO',
		
		# Operadores (Relacionais)
		'==': 'T_IGUAL_IGUAL',
		'!=': 'T_DIFERENTE',
		'>': 'T_MAIOR',
		'<': 'T_MENOR',
		'>=': 'T_MAIOR_IGUAL',
		'<=': 'T_MENOR_IGUAL',
		
		# Operadores (Lógicos/Ternário)
		'!': 'T_NEGACAO',
		'?': 'T_INTERROGACAO',
		'&&': 'T_AND',
		'||': 'T_OR',
		
		# Delimitadores/Pontuação
		'{': 'T_ABRE_CHAVES',
		'}': 'T_FECHA_CHAVES',
		'(': 'T_ABRE_PARENTESES',
		')': 'T_FECHA_PARENTESES',
		'[': 'T_ABRE_COLCHETES',
		']': 'T_FECHA_COLCHETES',
		':': 'T_DOIS_PONTOS',
		';': 'T_PONTO_VIRGULA',
		',': 'T_VIRGULA',
		'.': 'T_PONTO',
		'..': 'T_RANGE',
	}

	
	def __init__(self, codigoFonte):
		self.codigo = codigoFonte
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
		tokens = []
		i = 0
		linha = 1
		
		while i < len(self.codigo):
			char = self.codigo[i]
			
			if char in ' \t\r':
				i += 1
				continue
			
			if char == '\n':
				linha += 1
				i += 1
				continue
			
			# Strings
			if char in '"\'':
				string_delim = char
				string_value = char
				i += 1
				
				while i < len(self.codigo):
					if self.codigo[i] == string_delim:
						string_value += self.codigo[i]
						i += 1
						break
					elif self.codigo[i] == '\n':
						linha += 1
					string_value += self.codigo[i]
					i += 1
				
				tokens.append(Token('T_STRING_LITERAL', string_value, linha))
				continue
			
			# Strings com concatenação
			if char == 'f' and i + 1 < len(self.codigo) and self.codigo[i + 1] in '"\'':
				string_delim = self.codigo[i + 1]
				string_value = 'f' + string_delim
				i += 2
				
				while i < len(self.codigo):
					if self.codigo[i] == string_delim:
						string_value += self.codigo[i]
						i += 1
						break
					elif self.codigo[i] == '\n':
						linha += 1
					string_value += self.codigo[i]
					i += 1
				
				tokens.append(Token('T_STRING_LITERAL', string_value, linha))
				continue
			
			# Int e Float
			if char.isdigit():
				numero = char
				i += 1
				tem_ponto = False
				
				while i < len(self.codigo) and (self.codigo[i].isdigit() or self.codigo[i] == '.'):
					if self.codigo[i] == '.':
						# Verifica operador de range (..)
						if i + 1 < len(self.codigo) and self.codigo[i + 1] == '.':
							break
						if tem_ponto:
							break
						tem_ponto = True
					numero += self.codigo[i]
					i += 1
				
				if tem_ponto:
					tokens.append(Token('T_FLOAT_LITERAL', numero, linha))
				else:
					tokens.append(Token('T_INT_LITERAL', numero, linha))
				continue
			
			# Key words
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
					# if
					if j + 2 <= len(self.codigo) and self.codigo[j:j+2] == 'if':
						
						if j + 2 >= len(self.codigo) or not (self.codigo[j+2].isalnum() or self.codigo[j+2] == '_'):
							tokens.append(Token('T_ELSE_IF', 'else if', linha))
							i = j + 2
							continue
				
				# Key word e identificador
				if identificador in self.simbolos:
					tokens.append(Token(self.simbolos[identificador], identificador, linha))
				else:
					tokens.append(Token('T_IDENTIFICADOR', identificador, linha))
				continue
			
      # Operadores de 2 caracteres
			if i + 1 < len(self.codigo):
				dois_chars = self.codigo[i:i+2]
				if dois_chars in self.simbolos:
					tokens.append(Token(self.simbolos[dois_chars], dois_chars, linha))
					i += 2
					continue
			
			# Operadores de 1 caractere
			if char in self.simbolos:
				tokens.append(Token(self.simbolos[char], char, linha))
				i += 1
				continue
			
			# Símbolo inválido
			raise LexicalException(f"Símbolo inválido na linha {linha}: {char}")
		
		# EOF para finalizar arquivo
		tokens.append(Token('T_EOF', 'EOF', linha))
		return tokens
