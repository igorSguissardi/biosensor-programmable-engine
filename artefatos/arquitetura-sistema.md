# Arquitetura do Sistema

## Introdução

&emsp;Este documento tem como finalidade apresentar a arquitetura completa do sistema RehabSense, especificando detalhadamente os componentes de hardware e software que compõem a solução. A documentação oferece uma visão da integração entre dispositivos computacionais, sensores e interfaces de comunicação, demonstrando como estes elementos trabalham em conjunto para viabilizar a funcionalidade do sistema.

## (1) Diagrama de Blocos do Hardware

<br>
<div align="center">
    <sub>Figura 1 - Arquitetura do Sistema</sub>
    <br>
    <img src="../assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura do Sistema">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## (2) Descrição da Arquitetura e Componentes do Sistema

### (1.a) Dispositivos Computacionais

<br>
<div align="center">
    <sub>Figura 2 - Arquitetura do Microcontrolador</sub>
    <br>
    <img src="../assets/arquitetura-sistema/esp32.png" width="50%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>


#### 1.1 ESP32-C3-SUPER-MINI (Sistema Embarcado - Módulo tipo Relógio)
**Funções principais:**
- Aquisição de dados dos sensores de pressão através de pinos ADC (Conversor Analógico-Digital)
- Processamento inicial dos sinais analógicos (filtragem e normalização)
- Gerenciamento do consumo de energia para maximizar vida útil da bateria
- Transmissão dos dados capturados via Bluetooth Low Energy
- Coordenação temporal das leituras dos 5 sensores FSR

**Componentes de software:**
- **Firmware embarcado customizado** (desenvolvido pelo grupo):
  - Módulo de aquisição de dados (ADC driver)
  - Biblioteca de calibração dos sensores FSR
  - Stack Bluetooth Low Energy (BLE)
  - Gerenciador de energia (sleep modes)
  - Buffer circular para armazenamento temporário de leituras

**Funcionalidades dos componentes:**
- **ADC Driver**: Realiza a conversão analógico-digital dos sinais de pressão dos sensores FSR com taxa de amostragem configurável
- **Biblioteca de calibração**: Converte valores brutos do ADC em unidades de pressão calibradas, compensando variações individuais de cada sensor
- **Stack BLE**: Implementa serviços GATT customizados para transmissão dos dados de pressão em tempo real com baixo consumo energético
- **Gerenciador de energia**: Alterna entre modos ativo e sleep profundo para otimizar consumo da bateria CR2032
- **Buffer circular**: Armazena leituras temporariamente caso a conexão BLE seja interrompida, permitindo sincronização posterior

#### 1.2 Dispositivo Computacional Externo (IDE para o terapeuta)

<br>
<div align="center">
    <sub>Figura 3 - Arquitetura da IDE</sub>
    <br>
    <img src="../assets/arquitetura-sistema/ide.png" width="50%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

**Funções principais:**
- Recepção dos dados via Bluetooth Low Energy
- Processamento avançado dos padrões de pressão capturados
- Apresentação da interface de usuário
- Armazenamento e sincronização de dados de leitura
- Interpretação dos padrões de toque para funcionalidades do RehabSense

**Componentes de software:**
- **Aplicação RehabSense** (desenvolvida pelo grupo):
  - Cliente BLE para conexão com as luvas
  - Motor de processamento de gestos/padrões
  - Interface de usuário (UI/UX)
  - Sistema de armazenamento local e sincronização cloud

**Funcionalidades dos componentes:**
- **Cliente BLE**: Estabelece conexão com o ESP32, recebe stream de dados dos sensores e gerencia reconexões automáticas
- **Motor de processamento**: Analisa padrões temporais e espaciais de pressão para identificar gestos de leitura, toques e interações
- **Interface de usuário**: Apresenta feedback visual das interações capturadas e configurações do sistema
- **Sistema de armazenamento**: Persiste dados de sessões de uso, sincroniza com backend para análises e machine learning

### (1.b) Dispositivos de Entrada (Sensores)

<br>
<div align="center">
    <sub>Figura 4 - Arquitetura do Protótipo da Luva</sub>
    <br>
    <img src="../assets/arquitetura-sistema/luva.png" width="50%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>    

#### 2.1 Sensores FSR 402 (10 unidades)
**Funções principais:**
- Captura da força/pressão aplicada em pontos específicos das mãos durante interação
- Detecção de toques nas pontas dos dedos (5 sensores por luva)
- Medição da pressão na região infradigital/palmar (1 sensor por luva)
- Fornecimento de dados analógicos proporcionais à força aplicada

**Localização:**
- **Luva Direita**: 5 FSR nas pontas dos dedos + 1 FSR infradigital
- **Luva Esquerda**: 5 FSR nas pontas dos dedos + 1 FSR infradigital

**Princípio de operação:**
Os sensores FSR 402 são resistores sensíveis à força que diminuem sua resistência quando pressionados. Conectados em circuitos divisores de tensão, geram sinais analógicos lidos pelos pinos ADC do ESP32-C3-SUPER-MINI.

### (1.b) Dispositivos de Saída (Atuadores)

#### 2.2 Interface de Usuário do Dispositivo Externo
**Funções principais:**
- Feedback visual através da tela do dispositivo (smartphone/tablet/computador)
- Feedback tátil através de vibração (quando disponível)
- Feedback sonoro para alertas e notificações
- Indicadores visuais de status da conexão BLE

**Características:**
- **Display**: Apresentação gráfica dos dados de pressão, padrões de toque e configurações
- **Vibração**: Confirmação tátil de gestos reconhecidos e alertas
- **Audio**: Sinais sonoros para feedback de interações e status do sistema
- **LEDs de status**: Indicação visual do estado da bateria e conexão (no módulo ESP32)

### (1.c) e (1.d) Interfaces de Comunicação

#### (1.d) Interface Sensores ↔ ESP32 (Analógica)
- **Tipo**: Conexões analógicas via divisores de tensão
- **Protocolo**: Leitura ADC (10-12 bits de resolução)
- **Conexão física**: Fios têxteis condutivos integrados nas luvas de lã 4 fios, saindo pela parte traseira e conectando ao módulo tipo relógio
- **Características**: 12 canais analógicos independentes, um para cada sensor FSR

#### (1.c) Interface ESP32 ↔ Dispositivo Externo (Sem fio)
- **Tipo**: Bluetooth Low Energy (BLE 5.0)
- **Protocolo**: GATT/ATT (Generic Attribute Profile)
- **Alcance**: Aproximadamente 10 metros
- **Taxa de transmissão**: Configurável (otimizada para baixo consumo)
- **Características**: Conexão sem fio de baixo consumo energético, ideal para dispositivos alimentados por bateria

### (2.a) Principais Funções dos Dispositivos

**Dispositivos Computacionais:**
- **ESP32-C3-SUPER-MINI**: Aquisição, processamento inicial e transmissão de dados dos sensores
- **Dispositivo Externo**: Processamento avançado, interface de usuário e armazenamento de dados

**Dispositivos de Entrada:**
- **Sensores FSR 402**: Captura de força/pressão aplicada durante interações táteis

**Dispositivos de Saída:**
- **Interface de usuário**: Feedback visual, tátil e sonoro para o usuário

### (2.b) Principais Componentes de Software Desenvolvidos pelo Grupo

#### No ESP32-C3-SUPER-MINI:
- **Firmware embarcado customizado RehabSense**:
  - Módulo de aquisição de dados (ADC driver)
  - Biblioteca de calibração dos sensores FSR
  - Stack Bluetooth Low Energy (BLE)
  - Gerenciador de energia (sleep modes)
  - Buffer circular para armazenamento temporário

#### No Dispositivo Externo:
- **Aplicação RehabSense**:
  - Cliente BLE para conexão com as luvas
  - Motor de processamento de gestos/padrões
  - Interface de usuário (UI/UX)
  - Sistema de armazenamento local e sincronização cloud

### (2.c) Funcionalidades e Interações dos Componentes de Software

#### Componentes do Firmware ESP32:
- **ADC Driver**: Realiza conversão analógico-digital dos sinais FSR com taxa configurável
- **Biblioteca de calibração**: Converte valores brutos em unidades de pressão calibradas
- **Stack BLE**: Implementa serviços GATT customizados para transmissão em tempo real
- **Gerenciador de energia**: Alterna entre modos ativo e sleep para otimizar bateria
- **Buffer circular**: Armazena leituras temporariamente durante interrupções de conexão

#### Componentes da Aplicação RehabSense:
- **Cliente BLE**: Estabelece conexão, recebe dados dos sensores e gerencia reconexões
- **Motor de processamento**: Analisa padrões temporais/espaciais para identificar gestos
- **Interface de usuário**: Apresenta feedback visual/tátil das interações capturadas
- **Sistema de armazenamento**: Persiste dados de sessões e sincroniza com backend

#### Interações entre Componentes:
1. **Fluxo de dados**: Sensores → ADC Driver → Calibração → Stack BLE → Cliente BLE → Motor de processamento
2. **Gerenciamento de energia**: Coordenação entre aquisição de dados e modos de economia
3. **Sincronização**: Buffer circular mantém dados durante falhas de conexão para posterior sincronização
4. **Feedback**: Motor de processamento aciona interface de usuário para feedback em tempo real
`
---

## (3) Arquitetura de Software

### 3.1 Frontend - IDE Desktop (Electron + React)

**Tecnologias:**
- **Electron + React 18**: Framework desktop cross-platform com interface moderna
- **TypeScript + Material-UI (MUI)**: Desenvolvimento tipado com componentes visuais
- **Vite + TailwindCSS**: Build moderno e estilização utilitária

**Arquitetura do Frontend:**

A IDE RehabSense é estruturada em **três camadas modulares**:

#### 1. Camada de Apresentação (UI)
- **17 páginas principais** (Login, Dashboard, Pacientes, Agenda, Sessões, Programação, Minigames)
- **Modo Blocos**: Interface drag-and-drop para criação visual de exercícios
- **Modo Código/IA**: Editor TOYA com syntax highlighting e assistente de IA
- **Recursos de Acessibilidade**: Libras, alto contraste, ajuste de fonte

#### 2. Camada de Comunicação
- **API REST** (Axios): Comunicação com backend NestJS
- **Compilador API** (FastAPI): Validação de código TOYA em tempo real
- **Web Bluetooth API**: Conexão direta com ESP32 via BLE
- **Event System**: Execução de código JavaScript transpilado

#### 3. Camada de Estado
- **Contextos React**: Autenticação, acessibilidade e estado dos sensores
- **State Management**: Gerenciamento local de sessões e leituras BLE

**📖 Documentação Detalhada:**
- **[Documentação Completa da IDE](./documentacao-ide.md)** - Arquitetura, testes de usabilidade com 6 terapeutas, melhorias implementadas e vídeo demonstrativo

---

### 3.2 Backend - API NestJS

**Tecnologias:**
- **NestJS**: Framework Node.js para APIs escaláveis
- **TypeScript**: Linguagem fortemente tipada
- **Prisma ORM**: Mapeamento objeto-relacional para PostgreSQL
- **PostgreSQL**: Banco de dados relacional principal
- **JWT**: Autenticação baseada em tokens

**Arquitetura do Backend:**


#### Módulos Principais

**1. Módulo de Autenticação (Auth)**
- Login e registro de terapeutas
- Geração e validação de tokens JWT
- Controle de sessões e refresh tokens
- Middleware de proteção de rotas

**2. Módulo de Pacientes**
- CRUD completo de pacientes
- Histórico clínico e diagnósticos
- Atividades de vida diária (AVDs)
- Dados de contato e trabalho

**3. Módulo de Agenda**
- Agendamento de sessões terapêuticas
- Validação de conflitos de horário
- Integração com calendário
- Notificações e lembretes

**4. Módulo de Programação de Exercícios**
- Criação e edição de programações
- Versionamento de protocolos terapêuticos
- Templates de exercícios baseados em SHAP
- Associação de exercícios a pacientes

**5. Módulo de Sessões**
- Registro de sessões executadas
- Armazenamento de métricas de desempenho
- Análise temporal de evolução do paciente
- Geração de relatórios clínicos

**6. Módulo Agent (IA)**
- Integração com OpenAI GPT-4
- Geração de código TOYA a partir de linguagem natural
- Correção e validação automática de código
- Sistema de prompts especializados para contexto terapêutico

**7. Módulo Minigames**
- Gerenciamento de jogos terapêuticos
- Registro de pontuações e métricas de desempenho
- Análise de coordenação motora e tempo de reação

#### Banco de Dados

**PostgreSQL (Dados Estruturados):**
- Terapeutas e credenciais de autenticação
- Pacientes e informações clínicas
- Agendamentos e sessões
- Programações de exercícios
- Configurações do sistema


#### API REST Endpoints

| Módulo | Endpoint | Método | Descrição |
|--------|----------|--------|-----------|
| Auth | `/auth/login` | POST | Autenticação de terapeuta |
| Auth | `/auth/register` | POST | Registro de novo terapeuta |
| Pacientes | `/patients` | GET | Listar todos os pacientes |
| Pacientes | `/patients/:id` | GET | Detalhes de um paciente |
| Pacientes | `/patients` | POST | Criar novo paciente |
| Agenda | `/appointments` | GET | Listar agendamentos |
| Agenda | `/appointments` | POST | Criar agendamento |
| Sessões | `/sessions` | GET | Listar sessões executadas |
| Sessões | `/sessions/:id` | GET | Detalhes de uma sessão |
| Programação | `/programs` | GET | Listar programações |
| Programação | `/programs` | POST | Criar programação de exercícios |
| Agent | `/agent/generate` | POST | Gerar código TOYA via IA |
| Agent | `/agent/fix` | POST | Corrigir código TOYA via IA |
| Minigames | `/minigames/scores` | POST | Registrar pontuação de jogo |

---

### 3.3 Compilador TOYA - Pipeline de Análise

**Tecnologias:**
- **Python 3.12**: Linguagem de implementação
- **FastAPI**: Framework web assíncrono para API REST
- **Uvicorn**: Servidor ASGI de alta performance
- **Pydantic**: Validação de dados e serialização

**Arquitetura do Compilador:**

O compilador TOYA implementa um **pipeline completo de 4 fases** (Léxica → Sintática → Semântica → Geração de Código). Cada fase valida e transforma o código TOYA até gerar JavaScript executável pela IDE.

#### Pipeline de Compilação

**Fase 1: Análise Léxica** - Converte código-fonte em tokens (palavras-chave, identificadores, literais)
**Fase 2: Análise Sintática** - Valida estrutura gramatical e constrói a AST (Árvore Sintática Abstrata)
**Fase 3: Análise Semântica** - Valida tipos, escopos e coerência lógica (tabela de símbolos)
**Fase 4: Geração de Código** - Transpila AST para JavaScript usando técnicas como TAC (Código de Três Endereços) e IIFE (funções assíncronas auto-invocadas)

**📖 Documentação Detalhada:**
- **[Documentação do Compilador](./documentacao-compilador.md)** - Pipeline completo, casos de teste e exemplos
- **[Documentação da Linguagem TOYA](./documentacao-linguagem.md)** - Gramática BNF, tokens, tipos, funções nativas e 91 exemplos
- **[Analisador Léxico](./analisador-lexico.md)** - Especificação detalhada da tokenização
- **[Analisador Léxico-Sintático](./analisador-lexico-sintatico.md)** - Integração entre as fases

#### API do Compilador (FastAPI)

**Endpoint Principal:** `POST /compile`

**Request:**
```json
{
  "code": "INICIA_SESSAO \"Teste\" {\n  numero x = 10\n} FINALIZA_SESSAO"
}
```

**Response (Sucesso):**
```json
{
  "success": true,
  "tokens": [...],
  "ast": {...},
  "symbolTable": {"x": {"name": "x", "type": "numero", "value": 10}},
  "generatedCode": "(async function() { ... })();"
}
```

**Response (Erro):**
```json
{
  "success": false,
  "error": {
    "type": "LexicalException | SyntaxException | SemanticException",
    "message": "Descrição do erro",
    "line": 3
  }
}
```

---

## (4) Fluxo de Integração do Sistema Completo

### 4.1 Visão Geral do Fluxo de Dados

O sistema RehabSense integra hardware sensorial, firmware embarcado, aplicação desktop, backend de negócios e compilador de linguagem em um fluxo unificado:

<br>
<div align="center">
    <sub>Figura 1 - Arquitetura do Sistema</sub>
    <br>
    <img src="../assets/arquitetura-sistema/seq.png" width="65%" hight="65%" alt="Arquitetura do Sistema">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>


### 4.2 Descrição Detalhada do Fluxo

#### **[1] Camada de Hardware - Luva Sensorizada**

O fluxo inicia-se na interação física do paciente com a luva equipada com **5 sensores FSR402**. Durante exercícios terapêuticos que simulam AVDs (escrever, pegar objetos, etc.), os sensores convertem pressão em sinais analógicos transmitidos via fios condutivos até o módulo no pulso.

#### **[2] Camada de Sistema Embarcado - ESP32-C3**

O **ESP32-C3 Super Mini Plus** realiza:
1. **Aquisição e Calibração**: Leitura simultânea dos ADCs e conversão para unidades de pressão (mN)

#### **[3] Camada de Frontend - IDE Desktop**

A IDE estabelece conexão BLE via **Web Bluetooth API** e opera em dois modos:

**A) Execução de Sessão:**
- Conexão BLE com ESP32
- Recepção de stream dos 5 sensores em tempo real
- Cálculo de métricas (força média/máxima, tempo de preensão)
- Feedback visual/sonoro ao paciente
- Execução de código TOYA transpilado

**B) Programação de Exercícios:**
- **Modo Blocos**: Criação visual drag-and-drop, geração automática de código TOYA
- **Modo Código/IA**: Escrita manual ou geração via prompt (integração com OpenAI GPT-4)
- **Validação em Tempo Real**: Envio para compilador FastAPI a cada alteração

#### **[4] Camada de Compilador TOYA**

Pipeline de 4 fases: Léxica (tokenização) → Sintática (AST) → Semântica (tabela de símbolos, validação de tipos) → Geração de Código (transpilação para JavaScript com TAC e IIFE).

**Retorno:** `{ success, tokens, ast, symbolTable, generatedCode }` ou erro tipado (Lexical/Syntax/Semantic).

**Detalhes:** Ver [Documentação do Compilador](./documentacao-compilador.md)

#### **[5] Camada de Backend NestJS**

**Orquestrador de negócio e persistência:**

- **Criação de Programação**: Validação JWT → Salvamento no PostgreSQL (Prisma ORM)
- **Execução de Sessão**: Salvamento de métricas (PostgreSQL), cálculo de evolução
- **Fluxo de IA**: Montagem de system prompt com gramática TOYA → OpenAI GPT-4 → Validação automática no compilador

#### **[6] Camada de Persistência de Dados**

**PostgreSQL (Estruturado):** Terapeutas, Pacientes, Agendamentos, Programações, Sessões (métricas agregadas)


### 4.3 Exemplo de Fluxo Completo (Ponta a Ponta)

**Cenário**: Terapeuta Sofia cria e executa um exercício de pinça palmar para o paciente Marco

#### **Passo 1 - Criação do Exercício (IDE → IA → Compilador → Backend)**

1. Sofia descreve o exercício: "Pinça palmar com 3000 mN, 5 segundos, 4 repetições"
2. IDE envia prompt para backend (`POST /agent/generate`)
3. Backend consulta OpenAI GPT-4 com gramática TOYA
4. IA gera código TOYA (conexão, calibração, criação de exercício, execução)
5. Backend valida código no compilador (`POST /compile`)
6. IDE recebe código validado e Sofia salva a programação
7. Backend persiste no PostgreSQL

#### **Passo 2 - Execução da Sessão (Luva → ESP32 → IDE → Backend)**

1. Sofia inicia sessão → IDE conecta ao ESP32 via BLE
2. Marco veste a luva e aperta polegar + indicador
3. ESP32 lê sensores (ex: `sensor0: 2900 mN, sensor1: 3100 mN`)
4. IDE calcula força média (3000 mN) e exibe feedback visual/sonoro
5. Após 4 repetições, IDE envia dados para backend:
   - Métricas agregadas → PostgreSQL
6. Backend calcula evolução (ex: "15% de melhora") e retorna relatório
7. Sofia visualiza o relatório e encerra a sessão