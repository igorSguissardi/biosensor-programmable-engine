# Arquitetura do Sistema

## a) Diagrama de Blocos do Hardware

<br>
<div align="center">
    <sub>Figura 1 - Arquiteura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## b) Descrição Textual do Sistema

### 1. Dispositivos Computacionais

<br>
<div align="center">
    <sub>Figura 2 - Arquiteura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>


#### 1.1 ESP32-C3-MINI (Sistema Embarcado - Módulo tipo Relógio)
**Funções principais:**
- Aquisição de dados dos sensores de pressão através de pinos ADC (Conversor Analógico-Digital)
- Processamento inicial dos sinais analógicos (filtragem, normalização)
- Gerenciamento do consumo de energia para maximizar vida útil da bateria
- Transmissão dos dados capturados via Bluetooth Low Energy
- Coordenação temporal das leituras dos 6 sensores FSR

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

#### 1.2 Dispositivo Computacional Externo (Smartphone/Tablet/Computador)

<br>
<div align="center">
    <sub>Figura 3 - Arquiteura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

**Funções principais:**
- Recepção dos dados via Bluetooth Low Energy
- Processamento avançado dos padrões de pressão capturados
- Apresentação da interface de usuário
- Armazenamento e sincronização de dados de leitura
- Interpretação dos padrões de toque para funcionalidades do Paperbite

**Componentes de software:**
- **Aplicação Paperbite** (desenvolvida pelo grupo):
  - Cliente BLE para conexão com as luvas
  - Motor de processamento de gestos/padrões
  - Interface de usuário (UI/UX)
  - Sistema de armazenamento local e sincronização cloud

**Funcionalidades dos componentes:**
- **Cliente BLE**: Estabelece conexão com o ESP32, recebe stream de dados dos sensores e gerencia reconexões automáticas
- **Motor de processamento**: Analisa padrões temporais e espaciais de pressão para identificar gestos de leitura, toques e interações
- **Interface de usuário**: Apresenta feedback visual/tátil das interações capturadas e configurações do sistema
- **Sistema de armazenamento**: Persiste dados de sessões de uso, sincroniza com backend para análises e machine learning

### 2. Dispositivos de Entrada (Sensores)

#### 2.1 Sensores FSR 400 (6 unidades)
**Funções principais:**
- Captura da força/pressão aplicada em pontos específicos das mãos durante interação
- Detecção de toques nas pontas dos dedos (5 sensores por luva)
- Medição da pressão na região infradigital/palmar (1 sensor por luva)
- Fornecimento de dados analógicos proporcionais à força aplicada

**Localização:**
- **Luva Direita**: 5 FSR nas pontas dos dedos + 1 FSR infradigital
- **Luva Esquerda**: 5 FSR nas pontas dos dedos + 1 FSR infradigital

**Princípio de operação:**
Os sensores FSR 400 são resistores sensíveis à força que diminuem sua resistência quando pressionados. Conectados em circuitos divisores de tensão, geram sinais analógicos lidos pelos pinos ADC do ESP32-C3-MINI.

### 3. Interfaces de Comunicação

#### 3.1 Interface Sensores ↔ ESP32 (Analógica)
- **Tipo**: Conexões analógicas via divisores de tensão
- **Protocolo**: Leitura ADC (10-12 bits de resolução)
- **Conexão física**: Fios têxteis condutivos integrados nas luvas de lã 4 fios, saindo pela parte traseira e conectando ao módulo tipo relógio
- **Características**: 12 canais analógicos independentes, um para cada sensor FSR

#### 3.2 Interface ESP32 ↔ Dispositivo Externo (Sem fio)
- **Tipo**: Bluetooth Low Energy (BLE 5.0)
- **Protocolo**: GATT/ATT (Generic Attribute Profile)
- **Alcance**: Aproximadamente 10 metros
- **Taxa de transmissão**: Configurável (otimizada para baixo consumo)
- **Características**: Conexão sem fio de baixo consumo energético, ideal para dispositivos alimentados por bateria

### 4. Sistema de Alimentação

#### 4.1 Bateria CR2032
- **Tensão nominal**: 3V
- **Capacidade**: ~220mAh
- **Função**: Alimentação do módulo ESP32-C3-MINI e sensores
- **Autonomia estimada**: Várias horas de uso contínuo, otimizada através de modos de baixo consumo do ESP32