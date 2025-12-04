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
    
    def gerar_conectar_luva(self, service_uuid=None, characteristic_uuid=None, device_name=None):
        """
        Transpila: conectar_luva()
        JavaScript: Conexão BLE real com dispositivo de sensores
        """
        # Valores padrão se não fornecidos
        service = service_uuid or '"19b10000-e8f0-537e-4f6c-d104768a1214"'
        characteristic = characteristic_uuid or '"19b10001-e8f0-537e-4f6c-d104768a1214"'
        device = device_name or '"E32ZE"'
        
        self.saida += f"""(async () => {{
            try {{
            if (!navigator.bluetooth) {{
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
            window.bleServer = null;
            window.sensorCharacteristic = null;
            }});

            window.bleServer = await device.gatt.connect();
            const bleServiceFound = await window.bleServer.getPrimaryService(bleService);
            window.sensorCharacteristic = await bleServiceFound.getCharacteristic(sensorCharacteristic);

            window.sensorCharacteristic.addEventListener('characteristicvaluechanged', (event) => {{
            const value = event.target.value;
            window.sensor0 = value.getUint16(0, true);
            window.sensor1 = value.getUint16(2, true);
            window.sensor2 = value.getUint16(4, true);
            window.sensor3 = value.getUint16(6, true);
            window.sensor4 = value.getUint16(8, true);
            }});

            await window.sensorCharacteristic.startNotifications();

            return true;
            }} catch (error) {{
            return false;
            }}
            }})();\n"""
    
    # def gerar_adicionar_luva(self, nome, mao):
    #     """
    #     Transpila: adicionar_luva(nome, mao)
    #     JavaScript: IIFE para registrar luva
    #     """
    #     self.saida += """(() => {
    #         const luvaId = Math.floor(Math.random() * 1000);
    #         return luvaId;
    #         })();\n"""
    
    # def gerar_calibrar_luva(self):
    #     """
    #     Transpila: calibrar_luva()
    #     JavaScript: await delay para calibração
    #     """
    #     self.saida += "await new Promise(resolve => setTimeout(resolve, 2000));\n"
    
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
        JavaScript: IIFE para ler força dos sensores BLE
        """
        self.saida += f"""(() => {{
const dedoMap = {{'polegar': 0, 'indicador': 1, 'medio': 2, 'anelar': 3, 'minimo': 4}};
const dedoIndex = typeof ({dedo}) === 'string' ? dedoMap[{dedo}] : ({dedo} - 1);
return window['sensor' + dedoIndex] || 0;
}})();\n"""
    
    def gerar_executar_exercicio(self, exercicio_id):
        """
        Transpila: executar_exercicio(exercicio)
        JavaScript: Bloco de execução de exercício com logs de progresso
        """
        self.saida += f"""{{
const exercicio = window.exercicios[{exercicio_id}];
if (exercicio) {{
for (let rep = 1; rep <= exercicio.repeticoes; rep++) {{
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
if (rep < exercicio.repeticoes) {{
await new Promise(resolve => setTimeout(resolve, 1000));
}}
}}
}}
}}\n"""
    