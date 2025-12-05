class GeradorCodigo:
    def __init__(self, arvoreSintatica):
        self.saida = ""
        self.arvore = arvoreSintatica
        self.indentacao = 0
        
    # -------------------------------------------------------------------------
    # MÉTODOS AUXILIARES
    # -------------------------------------------------------------------------
    
    def indent(self):
        """Retorna a string de indentação atual"""
        return "  " * self.indentacao
    
    def aumentar_indentacao(self):
        """Aumenta o nível de indentação"""
        self.indentacao += 1
    
    def diminuir_indentacao(self):
        """Diminui o nível de indentação"""
        self.indentacao = max(0, self.indentacao - 1)
    
    def adicionar_linha(self, codigo):
        """Adiciona uma linha de código com indentação"""
        self.saida += self.indent() + codigo + "\n"
    
    # -------------------------------------------------------------------------
    # MÉTODO PRINCIPAL
    # -------------------------------------------------------------------------
    
    def gerar(self):
        """
        Método principal que inicia a geração de código JavaScript.
        Retorna o código JavaScript gerado como string.
        """
        # Gera o código da sessão
        self.visitar_sessao(self.arvore)
        return self.saida
    
    # -------------------------------------------------------------------------
    # VISITADORES DA ÁRVORE SINTÁTICA
    # -------------------------------------------------------------------------
    
    def visitar_sessao(self, no_sessao):
        """
        Visita o nó raiz da sessão TOYA.
        Gera uma função async IIFE (Immediately Invoked Function Expression)
        """
        nome_sessao = no_sessao.get("nome")
        statement_list = no_sessao.get("statementList")
        
        # Cabeçalho da sessão
        self.adicionar_linha("// Sessão TOYA: " + nome_sessao.valor)
        self.adicionar_linha("(async () => {")
        self.aumentar_indentacao()
        
        # Inicializar EventEmitter
        self.adicionar_linha("// Sistema de Eventos TOYA")
        self.adicionar_linha("const toyaEventEmitter = new EventTarget();")
        self.adicionar_linha(f"const sessionId = 'toya_session_{nome_sessao.valor}_' + Date.now();")
        self.adicionar_linha("window[sessionId] = toyaEventEmitter;")
        self.adicionar_linha("")
        self.adicionar_linha("// Helper para emitir eventos")
        self.adicionar_linha("const emitEvent = (type, detail) => {")
        self.aumentar_indentacao()
        self.adicionar_linha("const event = new CustomEvent(type, { detail: { sessionId, ...detail } });")
        self.adicionar_linha("toyaEventEmitter.dispatchEvent(event);")
        self.adicionar_linha("console.log(`[TOYA Event] ${type}:`, detail);")
        self.diminuir_indentacao()
        self.adicionar_linha("};")
        self.adicionar_linha("")
        
        # Emitir evento de início de sessão
        self.adicionar_linha(f"emitEvent('session:start', {{ name: '{nome_sessao.valor}' }});")
        self.adicionar_linha("")

        # Variável de controle de pausa
        self.adicionar_linha("let __sessionPaused = false;")
        self.adicionar_linha("toyaEventEmitter.addEventListener('control:action', (e) => {")
        self.aumentar_indentacao()
        self.adicionar_linha("if (e.detail && e.detail.action === 'pause') __sessionPaused = true;")
        self.adicionar_linha("if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;")
        self.diminuir_indentacao()
        self.adicionar_linha("});")
        self.adicionar_linha("")
        
        # Comentário de início
        self.adicionar_linha("// Início da sessão " + nome_sessao.valor)
        self.adicionar_linha("")
        
        # Visita todos os statements
        if statement_list:
            self.visitar_statement_list(statement_list)
        
        # Rodapé da sessão
        self.adicionar_linha("")
        self.adicionar_linha("// Fim da sessão")
        self.adicionar_linha(f"emitEvent('session:end', {{ name: '{nome_sessao.valor}' }});")
        self.diminuir_indentacao()
        self.adicionar_linha("})();")
    
    def visitar_statement_list(self, no_statement_list):
        """
        Percorre a lista encadeada de statements
        """
        while no_statement_list is not None:
            statement = no_statement_list.get("statement")
            if statement:
                self.visitar_statement(statement)
            no_statement_list = no_statement_list.get("prox")
    
    def visitar_statement(self, no_statement):
        """
        Visita um statement e delega para o método apropriado
        """
        op = no_statement.op
        
        if op == "variableDeclaration":
            self.visitar_variable_declaration(no_statement)
        elif op == "assignmentStatement":
            self.visitar_assignment_statement(no_statement)
        elif op == "ifStatement":
            self.visitar_if_statement(no_statement)
        elif op == "repeatStatement":
            self.visitar_repeat_statement(no_statement)
        elif op == "whileStatement":
            self.visitar_while_statement(no_statement)
        elif op == "returnStatement":
            self.visitar_return_statement(no_statement)
        elif op in ["coreFunction", "sessionFunction", "exerciseFunction"]:
            # Chamada de função como statement
            codigo_funcao = self.visitar_function_call(no_statement)
            self.adicionar_linha(codigo_funcao + ";")
    
    def visitar_variable_declaration(self, no_var_declaration):
        """
        Processa declaração de variável.
        TOYA: numero x = 5
        JavaScript: let x = 5;
        """
        id_node = no_var_declaration.get("id")
        expr_node = no_var_declaration.get("expressao")
        
        id_name = id_node.valor
        expr_code = self.visitar_expression(expr_node)
        
        self.adicionar_linha(f"let {id_name} = {expr_code};")
    
    def visitar_assignment_statement(self, no_assignment):
        """
        Processa atribuição a variável existente.
        TOYA: x = 10
        JavaScript: x = 10;
        """
        id_node = no_assignment.get("id")
        expr_node = no_assignment.get("expressao")
        
        id_name = id_node.valor
        expr_code = self.visitar_expression(expr_node)
        
        self.adicionar_linha(f"{id_name} = {expr_code};")
    
    def visitar_if_statement(self, no_if):
        """
        Processa estrutura condicional SE/SENAO.
        TOYA: se (x > 5) { ... } senao { ... }
        JavaScript: if (x > 5) { ... } else { ... }
        """
        condition = no_if.get("expression")
        then_block = no_if.get("statementList")
        else_block = no_if.get("elsePart")
        
        # Avalia a condição
        cond_code = self.visitar_expression(condition)
        
        # if
        self.adicionar_linha(f"if ({cond_code}) {{")
        self.aumentar_indentacao()
        
        if then_block:
            self.visitar_statement_list(then_block)
        
        self.diminuir_indentacao()
        
        # else
        if else_block:
            self.adicionar_linha("} else {")
            self.aumentar_indentacao()
            self.visitar_statement_list(else_block)
            self.diminuir_indentacao()
        
        self.adicionar_linha("}")
    
    def visitar_repeat_statement(self, no_repeat):
        """
        Processa estrutura de repetição REPITA com contagem.
        TOYA: repita (5) { ... }
        JavaScript: for (let _i = 0; _i < 5; _i++) { ... }
        """
        count_expr = no_repeat.get("expression")
        body = no_repeat.get("statementList")
        
        count_code = self.visitar_expression(count_expr)
        
        # Gera um for loop em JavaScript
        self.adicionar_linha(f"for (let _i = 0; _i < {count_code}; _i++) {{")
        self.aumentar_indentacao()
        
        if body:
            self.visitar_statement_list(body)
        
        self.diminuir_indentacao()
        self.adicionar_linha("}")
    
    def visitar_while_statement(self, no_while):
        """
        Processa estrutura de repetição REPITA ENQUANTO.
        TOYA: repita enquanto (x < 10) { ... }
        JavaScript: while (x < 10) { ... }
        """
        condition = no_while.get("expression")
        body = no_while.get("statementList")
        
        cond_code = self.visitar_expression(condition)
        
        self.adicionar_linha(f"while ({cond_code}) {{")
        self.aumentar_indentacao()
        
        if body:
            self.visitar_statement_list(body)
        
        self.diminuir_indentacao()
        self.adicionar_linha("}")
    
    def visitar_return_statement(self, no_return):
        """
        Processa o comando RETORNA.
        TOYA: retorna x
        JavaScript: return x;
        """
        expr = no_return.get("expressao")
        
        if expr is not None:
            expr_code = self.visitar_expression(expr)
            self.adicionar_linha(f"return {expr_code};")
        else:
            self.adicionar_linha("return;")
    
    # -------------------------------------------------------------------------
    # EXPRESSÕES
    # -------------------------------------------------------------------------
    
    def visitar_expression(self, no_expression):
        """
        Visita uma expressão e retorna o código JavaScript correspondente
        """
        if no_expression is None:
            return "null"
        
        op = no_expression.op
        
        # Folhas (literais e identificadores)
        if op == "T_INT_LITERAL":
            return no_expression.valor
        elif op == "T_FLOAT_LITERAL":
            return no_expression.valor
        elif op == "T_STRING_LITERAL":
            return no_expression.valor
        elif op == "LOGICO_LITERAL":
            # Converte verdadeiro/falso para true/false
            return "true" if no_expression.valor == "verdadeiro" else "false"
        elif op == "DEDO_LITERAL":
            # Converte literais de dedo para strings
            return f'"{no_expression.valor}"'
        elif op == "T_IDENTIFICADOR":
            return no_expression.valor
        
        # Operações binárias (criadas pelo analisador sintático com op='binaryOp')
        elif op == "binaryOp":
            return self.visitar_binary_op(no_expression)
        
        # Operações binárias (tokens diretos)
        elif op == "OP_SUM" or op == "OP_MULT":
            return self.visitar_binary_op(no_expression)
        
        # Operações relacionais
        elif op in ["IGUAL", "DIFERENTE", "MAIOR", "MENOR"]:
            return self.visitar_binary_op(no_expression)
        
        # Operação unária
        elif op == "unaryOp":
            return self.visitar_unary_op(no_expression)
        
        # Chamadas de função
        elif op in ["coreFunction", "sessionFunction", "exerciseFunction"]:
            return self.visitar_function_call(no_expression)
        
        # Expressão entre parênteses ou nós intermediários
        elif op == "expression" or op == "sumExpression" or op == "multExpression" or op == "relationalExpression" or op == "unaryExpression" or op == "primaryExpression":
            # Para nós intermediários da gramática, tenta visitar seus filhos
            # Primeiro tenta obter o campo padrão
            expr = no_expression.get("expression")
            if expr:
                return self.visitar_expression(expr)
            
            # Senão, tenta processar como operação binária
            left = no_expression.get("esquerda")
            right = no_expression.get("direita")
            if left and right:
                return self.visitar_binary_op(no_expression)
            
            # Se só tem esquerda, retorna ela
            if left:
                return self.visitar_expression(left)
                
            # Tenta outros campos comuns
            operando = no_expression.get("operando")
            if operando:
                return self.visitar_expression(operando)
            
            return "null"
        
        else:
            # Caso genérico para nós internos com filhos esquerdo/direito
            left = no_expression.get("esquerda")
            right = no_expression.get("direita")
            
            if left and right:
                left_code = self.visitar_expression(left)
                right_code = self.visitar_expression(right)
                
                # Mapeia operadores TOYA para JavaScript
                if op == "+":
                    return f"({left_code} + {right_code})"
                elif op == "-":
                    return f"({left_code} - {right_code})"
                elif op == "*":
                    return f"({left_code} * {right_code})"
                elif op == "/":
                    return f"({left_code} / {right_code})"
                elif op == "//":
                    return f"Math.floor({left_code} / {right_code})"
                elif op == "%":
                    return f"({left_code} % {right_code})"
                elif op == "ou" or op == "OU":
                    return f"({left_code} || {right_code})"
                elif op == "E" or op == "e":
                    return f"({left_code} && {right_code})"
                elif op == "==":
                    return f"({left_code} === {right_code})"
                elif op == "!=":
                    return f"({left_code} !== {right_code})"
                elif op == ">":
                    return f"({left_code} > {right_code})"
                elif op == "<":
                    return f"({left_code} < {right_code})"
            elif left:
                # Se só tem esquerda, pode ser uma expressão simples encapsulada
                return self.visitar_expression(left)
            
            return "null"
    
    def visitar_binary_op(self, no_binary_op):
        """
        Visita uma operação binária
        """
        left = no_binary_op.get("esquerda")
        right = no_binary_op.get("direita")
        op_token = no_binary_op.get("operador")
        
        if left and right:
            left_code = self.visitar_expression(left)
            right_code = self.visitar_expression(right)
            
            if op_token:
                op = op_token.valor
            else:
                op = no_binary_op.op
            
            # Mapeia operadores TOYA para JavaScript
            if op == "+":
                return f"({left_code} + {right_code})"
            elif op == "-":
                return f"({left_code} - {right_code})"
            elif op == "*":
                return f"({left_code} * {right_code})"
            elif op == "/":
                return f"({left_code} / {right_code})"
            elif op == "//":
                return f"Math.floor({left_code} / {right_code})"
            elif op == "%":
                return f"({left_code} % {right_code})"
            elif op == "ou" or op == "OU":
                return f"({left_code} || {right_code})"
            elif op == "E" or op == "e":
                return f"({left_code} && {right_code})"
            elif op == "==":
                return f"({left_code} === {right_code})"
            elif op == "!=":
                return f"({left_code} !== {right_code})"
            elif op == ">":
                return f"({left_code} > {right_code})"
            elif op == "<":
                return f"({left_code} < {right_code})"
        
        return "null"
    
    def visitar_unary_op(self, no_unary_op):
        """
        Visita uma operação unária (ex: -x)
        """
        operador = no_unary_op.get("operador")
        operando = no_unary_op.get("operando")
        
        if operador and operando:
            op = operador.valor
            operando_code = self.visitar_expression(operando)
            
            if op == "-":
                return f"(-{operando_code})"
            elif op == "+":
                return f"(+{operando_code})"
        
        return "null"
    
    # -------------------------------------------------------------------------
    # FUNÇÕES NATIVAS
    # -------------------------------------------------------------------------
    
    def visitar_function_call(self, no_function_call):
        """
        Processa chamada de função nativa e retorna o código JavaScript
        """
        funcao_node = no_function_call.get("funcao")
        arg_list = no_function_call.get("argumentList")
        
        func_type = funcao_node.op
        
        # Coleta os argumentos
        args = self.coletar_argumentos(arg_list)
        
        # Chama o método específico para cada função
        if func_type == "FUNC_MOSTRAR":
            return self.gerar_mostrar(args)
        elif func_type == "FUNC_ESPERAR":
            return self.gerar_esperar(args)
        elif func_type == "FUNC_ENTRADA":
            return self.gerar_entrada()
        elif func_type == "FUNC_CONECTAR_LUVA":
            return self.gerar_conectar_luva()
        elif func_type == "FUNC_ADICIONAR_LUVA":
            return self.gerar_adicionar_luva(args)
        elif func_type == "FUNC_CALIBRAR_LUVA":
            return self.gerar_calibrar_luva()
        elif func_type == "FUNC_CRIAR_EXERCICIO":
            return self.gerar_criar_exercicio(args)
        elif func_type == "FUNC_CONFIG_EX_FORCA":
            return self.gerar_configurar_exercicio_forca(args)
        elif func_type == "FUNC_CONFIG_EX_TEMPO":
            return self.gerar_configurar_exercicio_tempo(args)
        elif func_type == "FUNC_CONFIG_FORCA_ALVO":
            return self.gerar_configurar_forca_alvo(args)
        elif func_type == "FUNC_LER_FORCA":
            return self.gerar_ler_forca(args)
        elif func_type == "FUNC_EXECUTAR_EXERCICIO":
            return self.gerar_executar_exercicio(args)
        
        return "null"
    
    def coletar_argumentos(self, no_argument_list):
        """
        Coleta os argumentos de uma chamada de função e retorna uma lista de strings
        """
        args = []
        
        while no_argument_list is not None:
            expr = no_argument_list.get("expression")
            if expr:
                arg_code = self.visitar_expression(expr)
                args.append(arg_code)
            
            no_argument_list = no_argument_list.get("prox")
        
        return args
    
    # -------------------------------------------------------------------------
    # 4.1 FUNÇÕES DE NÚCLEO (CORE)
    # -------------------------------------------------------------------------
    
    def gerar_mostrar(self, argumentos):
        """
        Transpila: mostrar(valorOuTexto)
        JavaScript: console.log(...)
        """
        args_str = ', '.join(argumentos) if isinstance(argumentos, list) else str(argumentos)
        return f"(console.log({args_str}), emitEvent('output:show', {{ value: {args_str} }}), window.log ? window.log.push({args_str}) : null)"
    
    def gerar_esperar(self, argumentos):
        """
        Transpila: esperar(ms)
        JavaScript: await new Promise(...)
        """
        ms = argumentos[0] if isinstance(argumentos, list) and len(argumentos) > 0 else str(argumentos)
        return f"await new Promise(resolve => setTimeout(resolve, {ms}))"
    
    def gerar_entrada(self):
        """
        Transpila: entrada()
        JavaScript: prompt(...)
        """
        return "(emitEvent('input:request', {}), prompt('Digite sua entrada:'))"
    
    # -------------------------------------------------------------------------
    # 4.2 FUNÇÕES DE SESSÃO E LUVA
    # -------------------------------------------------------------------------
    
    def gerar_conectar_luva(self, argumentos=[]):
        """
        Transpila: conectar_luva()
        JavaScript: Conexão BLE real com dispositivo de sensores
        """
        # Valores padrão se não fornecidos
        service = '"19b10000-e8f0-537e-4f6c-d104768a1214"'
        characteristic = '"19b10001-e8f0-537e-4f6c-d104768a1214"'
        device = '"E32ZE"'
        
        return f"""(async () => {{
  try {{
    emitEvent('glove:connecting', {{ device: {device} }});
    if (!navigator.bluetooth) {{
      emitEvent('glove:error', {{ error: 'Bluetooth not supported' }});
      return false;
    }}
    const deviceName = {device};
    const bleService = {service};
    const sensorCharacteristic = {characteristic};
    const device = await navigator.bluetooth.requestDevice({{
      filters: [{{ name: deviceName }}],
      optionalServices: [bleService]
    }});
    device.addEventListener('gattserverdisconnected', () => {{
      emitEvent('glove:disconnected', {{}});
      window.bleServer = null;
      window.sensorCharacteristic = null;
    }});
    window.bleServer = await device.gatt.connect();
    const bleServiceFound = await window.bleServer.getPrimaryService(bleService);
    window.sensorCharacteristic = await bleServiceFound.getCharacteristic(sensorCharacteristic);
    window.sensorCharacteristic.addEventListener('characteristicvaluechanged', (event) => {{
      const value = event.target.value;
      const decoder = new TextDecoder('utf-8');
      const decodedValue = decoder.decode(value);
      const values = decodedValue.split(' ').map(v => parseInt(v.trim()));
      if (values.length >= 5) {{
        window.sensor0 = values[0];
        window.sensor1 = values[1];
        window.sensor2 = values[2];
        window.sensor3 = values[3];
        window.sensor4 = values[4];
        emitEvent('glove:data', {{ sensors: values }});
      }}
    }});
    await window.sensorCharacteristic.startNotifications();
    emitEvent('glove:connected', {{ device: deviceName }});
    return true;
  }} catch (error) {{
    emitEvent('glove:error', {{ error: error.message }});
    return false;
  }}
}})()"""
    
    def gerar_adicionar_luva(self, argumentos):
        """
        Transpila: adicionar_luva(nome, mao)
        JavaScript: IIFE para registrar luva
        """
        nome = argumentos[0] if len(argumentos) > 0 else '"default"'
        mao = argumentos[1] if len(argumentos) > 1 else '"direita"'
        return f"""(() => {{
  const luvaId = Math.floor(Math.random() * 1000);
  return luvaId;
}})()"""
    
    def gerar_calibrar_luva(self, argumentos=[]):
        """
        Transpila: calibrar_luva()
        JavaScript: await delay para calibração
        """
        return "await new Promise(resolve => setTimeout(resolve, 2000))"
    
    # -------------------------------------------------------------------------
    # 4.3 FUNÇÕES DE CRIAÇÃO E CONFIGURAÇÃO DE EXERCÍCIOS
    # -------------------------------------------------------------------------
    
    def gerar_criar_exercicio(self, argumentos):
        """
        Transpila: criar_exercicio(nome, dedo1, dedo2, ...)
        JavaScript: IIFE para criar exercício
        """
        nome = argumentos[0] if len(argumentos) > 0 else '"exercicio"'
        dedos = ', '.join(argumentos[1:]) if len(argumentos) > 1 else ''
        return f"""(() => {{
  if (!window.exercicios) window.exercicios = {{}};
  const exercicioId = Math.floor(Math.random() * 1000);
  const exercicio = {{
    id: exercicioId,
    nome: {nome},
    dedos: [{dedos}],
    forca_alvo: null,
    repeticoes: null,
    tempo_execucao: null,
    forcas_por_dedo: {{}}
  }};
  window.exercicios[exercicioId] = exercicio;
  emitEvent('exercise:created', {{ id: exercicioId, name: {nome}, fingers: [{dedos}] }});
  return exercicioId;
}})()"""
                
    def gerar_configurar_exercicio_forca(self, argumentos):
        """
        Transpila: configurar_exercicio_forca(exercicio, forca_alvo, repeticoes)
        JavaScript: Bloco de configuração de força
        """
        exercicio_id = argumentos[0] if len(argumentos) > 0 else '0'
        forca_alvo = argumentos[1] if len(argumentos) > 1 else '0'
        repeticoes = argumentos[2] if len(argumentos) > 2 else '0'
        return f"""(() => {{
  const exercicio = window.exercicios[{exercicio_id}];
  if (exercicio) {{
    exercicio.forca_alvo = {forca_alvo};
    exercicio.repeticoes = {repeticoes};
  }}
}})()"""
    
    def gerar_configurar_exercicio_tempo(self, argumentos):
        """
        Transpila: configurar_exercicio_tempo(exercicio, tempo_execucao_ms)
        JavaScript: Bloco de configuração de tempo
        """
        exercicio_id = argumentos[0] if len(argumentos) > 0 else '0'
        tempo_ms = argumentos[1] if len(argumentos) > 1 else '0'
        return f"""(() => {{
  const exercicio = window.exercicios[{exercicio_id}];
  if (exercicio) {{
    exercicio.tempo_execucao = {tempo_ms};
  }}
}})()"""
    
    def gerar_configurar_forca_alvo(self, argumentos):
        """
        Transpila: configurar_forca_alvo(exercicio, dedo_especifico, min, max)
        JavaScript: Bloco de configuração de força por dedo
        """
        exercicio_id = argumentos[0] if len(argumentos) > 0 else '0'
        dedo = argumentos[1] if len(argumentos) > 1 else '0'
        min_forca = argumentos[2] if len(argumentos) > 2 else '0'
        max_forca = argumentos[3] if len(argumentos) > 3 else '0'
        return f"""(() => {{
  const exercicio = window.exercicios[{exercicio_id}];
  if (exercicio) {{
    exercicio.forcas_por_dedo[{dedo}] = {{ min: {min_forca}, max: {max_forca} }};
  }}
}})()"""
    
    # -------------------------------------------------------------------------
    # 4.4 FUNÇÕES DE EXECUÇÃO E LEITURA DE SENSORES
    # -------------------------------------------------------------------------
    
    def gerar_ler_forca(self, argumentos):
        """
        Transpila: ler_forca(dedo)
        JavaScript: IIFE para ler força dos sensores BLE
        """
        dedo = argumentos[0] if len(argumentos) > 0 else '0'
        return f"""(() => {{
  const dedoMap = {{'polegar': 0, 'indicador': 1, 'medio': 2, 'anelar': 3, 'minimo': 4}};
  const dedoIndex = typeof ({dedo}) === 'string' ? dedoMap[{dedo}] : ({dedo} - 1);
  return window['sensor' + dedoIndex] || 0;
}})()"""
    
    def gerar_executar_exercicio(self, argumentos):
        """
        Transpila: executar_exercicio(exercicio)
        JavaScript: Bloco de execução de exercício com logs de progresso
        """
        exercicio_id = argumentos[0] if len(argumentos) > 0 else '0'
        return f"""(async () => {{
  const exercicio = window.exercicios[{exercicio_id}];
  if (exercicio) {{
    let __action = 'repeat';
    while (__action === 'repeat') {{
        // Aguardar sinal de início da plataforma
        console.log("Aguardando sinal de início para o exercício " + exercicio.nome);
        emitEvent('output:show', {{ value: "Aguardando início do exercício: " + exercicio.nome }});
        
        await new Promise(resolve => {{
          const handler = (e) => {{
            if (e.detail && e.detail.action === 'start') {{
               toyaEventEmitter.removeEventListener('control:action', handler);
               resolve();
            }}
          }};
          toyaEventEmitter.addEventListener('control:action', handler);
        }});

        emitEvent('exercise:start', {{ id: exercicio.id, name: exercicio.nome, repetitions: exercicio.repeticoes }});
        for (let rep = 1; rep <= exercicio.repeticoes; rep++) {{
          emitEvent('exercise:repetition:start', {{ id: exercicio.id, repetition: rep, total: exercicio.repeticoes }});
          let __gerador_tempoExercicio = 0;
          while (__gerador_tempoExercicio < exercicio.tempo_execucao) {{
            // Verificar sinal de pausa/stop
            while (__sessionPaused) {{
                await new Promise(resolve => setTimeout(resolve, 100));
            }}

            let forcas = [];
            let sucesso = true;
            for (const dedo of exercicio.dedos) {{
                const dedoMap = {{'polegar': 0, 'indicador': 1, 'medio': 2, 'anelar': 3, 'minimo': 4}};
                const dedoIndex = typeof dedo === 'string' ? dedoMap[dedo] : (dedo - 1);
                const forca = window['sensor' + dedoIndex] || 0;
                forcas.push(forca);
                const config = exercicio.forcas_por_dedo[dedo];
                if (config) {{
                if (forca < config.min || forca > config.max) {{
                    sucesso = false;
                }}
                }} else {{
                if (forca < exercicio.forca_alvo * 0.8) {{
                    sucesso = false;
                }}
                }}
            }}
            const forcaMedia = Math.round(forcas.reduce((a,b) => a + b, 0) / forcas.length);
            const status = sucesso ? 'SUCESSO' : 'ABAIXO DO ALVO';
            console.log(`${{exercicio.nome}} - Repeticao ${{rep}}/${{exercicio.repeticoes}}: forca media ${{forcaMedia}} (${{status}})`);
            emitEvent('exercise:progress', {{
              id: exercicio.id,
              repetition: rep,
              time: __gerador_tempoExercicio,
              forces: forcas,
              averageForce: forcaMedia,
              success: sucesso,
              status: status
            }});
            __gerador_tempoExercicio += 100;
            await new Promise(resolve => setTimeout(resolve, 100));
          }}
          emitEvent('exercise:repetition:end', {{ id: exercicio.id, repetition: rep }});
        if (rep < exercicio.repeticoes) {{
            await new Promise(resolve => setTimeout(resolve, 1000));
        }}
        }}

        // Aguardar decisão do usuário (Próximo ou Repetir)
        emitEvent('exercise:decision_request', {{ id: exercicio.id, name: exercicio.nome }});
        emitEvent('output:show', {{ value: "Exercício concluído. Aguardando decisão..." }});
        
        await new Promise(resolve => {{
          const handler = (e) => {{
            if (e.detail && (e.detail.action === 'next' || e.detail.action === 'repeat')) {{
               __action = e.detail.action;
               toyaEventEmitter.removeEventListener('control:decision', handler);
               resolve();
            }}
          }};
          toyaEventEmitter.addEventListener('control:decision', handler);
        }});
    }}
    emitEvent('exercise:end', {{ id: exercicio.id, name: exercicio.nome }});
  }}
}})()"""
    