class GeradorCodigo:
    def __init__(self, arvoreSintatica):
        self.saida = ""
        self.arvore = arvoreSintatica
        
    # -------------------------------------------------------------------------
    # 4.1 FUNÇÕES DE NÚCLEO (CORE)
    # -------------------------------------------------------------------------
    
    def gerar_mostrar(self, argumentos):
        """
        Transpila: mostrar(valorOuTexto)
        JavaScript: console.log(...)
        """
        self.saida += f"console.log({argumentos});\n"
    
    def gerar_esperar(self, ms):
        """
        Transpila: esperar(ms)
        JavaScript: await new Promise(...)
        """
        self.saida += f"await new Promise(resolve => setTimeout(resolve, {ms}));\n"
    
    def gerar_entrada(self):
        """
        Transpila: entrada()
        JavaScript: prompt(...)
        """
        self.saida += "prompt('Digite sua entrada:');\n"
    
    # -------------------------------------------------------------------------
    # 4.2 FUNÇÕES DE SESSÃO E LUVA
    # -------------------------------------------------------------------------
    
    def gerar_conectar_luva(self):
        """
        Transpila: conectar_luva()
        JavaScript: async IIFE para conectar à luva
        """
        self.saida += """(async () => {
try {
const conectado = true;
if (conectado) {
return true;
} else {
return false;
}
} catch (error) {
return false;
}
})();\n"""
    
    def gerar_adicionar_luva(self, nome, mao):
        """
        Transpila: adicionar_luva(nome, mao)
        JavaScript: IIFE para registrar luva
        """
        self.saida += f"""(() => {{
const luvaId = Math.floor(Math.random() * 1000);
return luvaId;
}})();\n"""
    
    def gerar_calibrar_luva(self):
        """
        Transpila: calibrar_luva()
        JavaScript: await delay para calibração
        """
        self.saida += "await new Promise(resolve => setTimeout(resolve, 2000));\n"
    
    # -------------------------------------------------------------------------
    # 4.3 FUNÇÕES DE CRIAÇÃO E CONFIGURAÇÃO DE EXERCÍCIOS
    # -------------------------------------------------------------------------
    
    def gerar_criar_exercicio(self, nome, dedos):
        """
        Transpila: criar_exercicio(nome, dedo1, dedo2, ...)
        JavaScript: IIFE para criar exercício
        """
        self.saida += f"""(() => {{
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
return exercicioId;
}})();\n"""
                
    def gerar_configurar_exercicio_forca(self, exercicio_id, forca_alvo, repeticoes):
        """
        Transpila: configurar_exercicio_forca(exercicio, forca_alvo, repeticoes)
        JavaScript: Bloco de configuração de força
        """
        self.saida += f"""{{
const exercicio = window.exercicios[{exercicio_id}];
if (exercicio) {{
exercicio.forca_alvo = {forca_alvo};
exercicio.repeticoes = {repeticoes};
}}
}}\n"""
    
    def gerar_configurar_exercicio_tempo(self, exercicio_id, tempo_ms):
        """
        Transpila: configurar_exercicio_tempo(exercicio, tempo_execucao_ms)
        JavaScript: Bloco de configuração de tempo
        """
        self.saida += f"""{{
const exercicio = window.exercicios[{exercicio_id}];
if (exercicio) {{
exercicio.tempo_execucao = {tempo_ms};
}}
}}\n"""
    
    def gerar_configurar_forca_alvo(self, exercicio_id, dedo, min_forca, max_forca):
        """
        Transpila: configurar_forca_alvo(exercicio, dedo_especifico, min, max)
        JavaScript: Bloco de configuração de força por dedo
        """
        self.saida += f"""{{
const exercicio = window.exercicios[{exercicio_id}];
if (exercicio) {{
exercicio.forcas_por_dedo[{dedo}] = {{ min: {min_forca}, max: {max_forca} }};
}}
}}\n"""
    
    # -------------------------------------------------------------------------
    # 4.4 FUNÇÕES DE EXECUÇÃO E LEITURA DE SENSORES
    # -------------------------------------------------------------------------
    
    def gerar_ler_forca(self, dedo):
        """
        Transpila: ler_forca(dedo)
        JavaScript: IIFE para ler força
        """
        self.saida += f"""(() => {{
const dedoMap = {{'polegar': 1, 'indicador': 2, 'medio': 3, 'anelar': 4, 'minimo': 5}};
const dedoIndex = typeof ({dedo}) === 'string' ? dedoMap[{dedo}] : {dedo};
const forca = Math.floor(Math.random() * 5000);
return forca;
}})();\n"""
    
    def gerar_executar_exercicio(self, exercicio_id):
        """
        Transpila: executar_exercicio(exercicio)
        JavaScript: Bloco de execução de exercício
        """
        self.saida += f"""{{
const exercicio = window.exercicios[{exercicio_id}];
if (exercicio) {{
for (let rep = 1; rep <= exercicio.repeticoes; rep++) {{
let sucesso = true;
for (const dedo of exercicio.dedos) {{
const dedoMap = {{'polegar': 1, 'indicador': 2, 'medio': 3, 'anelar': 4, 'minimo': 5}};
const dedoIndex = typeof dedo === 'string' ? dedoMap[dedo] : dedo;
const forca = Math.floor(Math.random() * 5000);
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
if (rep < exercicio.repeticoes) {{
await new Promise(resolve => setTimeout(resolve, 1000));
}}
}}
}}
}}\n"""
    